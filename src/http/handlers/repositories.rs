use laravel::auth::{Authenticated, Authorizable};
use laravel::config::Section;
use laravel::http::client;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Deserialize;
use serde::Serialize;

use crate::config::services::RegistryTokens;
use crate::models::{RegistryAccessRule, RegistryAccessRulePolicy, User};
use crate::registry::{self, Access};

#[derive(Deserialize)]
struct Catalog {
    repositories: Option<Vec<String>>,
}

#[derive(Deserialize)]
struct Tags {
    tags: Option<Vec<String>>,
}

#[laravel::query]
pub struct RepositoryFilters {
    tag: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ImageManifest {
    media_type: Option<String>,
    #[serde(default)]
    layers: Vec<ImageLayer>,
}

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
struct ImageLayer {
    media_type: String,
    size: u64,
    digest: String,
}

#[derive(Serialize)]
struct UserAccess {
    id: u64,
    name: String,
    email: String,
    actions: Vec<String>,
    direct_rule_id: Option<u64>,
    direct_actions: Vec<String>,
}

#[derive(Serialize)]
struct MemberSummary {
    id: u64,
    name: String,
    email: String,
}

pub async fn show(
    user: Authenticated<User>,
    config: Section<RegistryTokens>,
    Params(name): Params<String>,
    Query(filters): Query<RepositoryFilters>,
) -> laravel::Result<Page> {
    if name.is_empty()
        || name
            .split('/')
            .any(|part| part.is_empty() || part == "." || part == "..")
        || !name
            .bytes()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || matches!(c, b'/' | b'.' | b'_' | b'-'))
    {
        laravel::abort!(404);
    }
    let requested_access = Access {
        resource_type: "repository".into(),
        name: name.clone(),
        actions: vec!["pull".into(), "push".into(), "delete".into()],
    };
    let can_manage_access = user.can(RegistryAccessRulePolicy::manage, ()).await?;
    let own_actions = registry::authorized_access(user.id, &requested_access).await?.actions;
    if !can_manage_access && own_actions.is_empty() {
        laravel::abort!(404);
    }
    let can_view_tags = can_manage_access || own_actions.iter().any(|action| action == "pull");
    if let Some(tag) = filters.tag {
        if !can_view_tags
            || tag.is_empty()
            || tag.len() > 128
            || !tag.bytes().enumerate().all(|(index, byte)| {
                byte.is_ascii_alphanumeric()
                    || matches!(byte, b'_' | b'.' | b'-') && index > 0
            })
        {
            laravel::abort!(404);
        }
        let (Some(base), Some(service), Some(issuer), Some(key_id), Some(key_path)) = (
            &config.registry_url,
            &config.service,
            &config.issuer,
            &config.key_id,
            &config.private_key_path,
        ) else {
            laravel::abort!(503)
        };
        let key = tokio::fs::read(key_path).await?;
        let tag_access = Access {
            resource_type: "repository".into(),
            name: name.clone(),
            actions: vec!["pull".into()],
        };
        let token = registry::sign_token(issuer, &user.email, service, key_id, &key, &[tag_access])?;
        let url = format!("{}/v2/{name}/manifests/{tag}", base.trim_end_matches('/'));
        let response = client::get(&url)
            .token(&token)
            .accept("application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json")
            .await?;
        let manifest = if response.successful() {
            response.json::<ImageManifest>().ok()
        } else {
            None
        };
        let media_type = response
            .header("content-type")
            .map(|value| value.split(';').next().unwrap_or(value).trim().to_owned())
            .or_else(|| manifest.as_ref().and_then(|manifest| manifest.media_type.clone()));
        let supported = media_type.as_deref().is_some_and(|media_type| {
            matches!(
                media_type,
                "application/vnd.oci.image.manifest.v1+json"
                    | "application/vnd.docker.distribution.manifest.v2+json"
            )
        });
        let manifest_available = supported && manifest.is_some();
        let layers = manifest
            .filter(|_| manifest_available)
            .map(|manifest| manifest.layers)
            .unwrap_or_default();
        return Ok(inertia::render(
            "registry/Tag",
            props! { name, tag, media_type, layers, manifest_available },
        ));
    }
    let mut tags = Vec::new();
    if can_view_tags {
        let (Some(base), Some(service), Some(issuer), Some(key_id), Some(key_path)) = (
            &config.registry_url,
            &config.service,
            &config.issuer,
            &config.key_id,
            &config.private_key_path,
        ) else {
            laravel::abort!(503)
        };
        let key = tokio::fs::read(key_path).await?;
        let tag_access = Access {
            resource_type: "repository".into(),
            name: name.clone(),
            actions: vec!["pull".into()],
        };
        let token = registry::sign_token(issuer, &user.email, service, key_id, &key, &[tag_access])?;
        let url = format!("{}/v2/{name}/tags/list", base.trim_end_matches('/'));
        let mut cursor = String::new();
        loop {
            let response = client::get(&url)
                .token(&token)
                .query([("n", "100"), ("last", cursor.as_str())])
                .ensure_successful()
                .await?;
            let more = response.header("link").is_some();
            let page: Tags = response.json()?;
            let entries = page.tags.unwrap_or_default();
            let next = entries.last().cloned();
            tags.extend(entries);
            if !more {
                break;
            }
            let Some(next) = next.filter(|next| next != &cursor) else {
                laravel::abort!(502)
            };
            cursor = next;
        }
    }
    let (members, users_with_access) = if can_manage_access {
        let rules = RegistryAccessRule::query().get().await?;
        let users = User::query().order_by(User::name).get().await?;
        let members = users
            .iter()
            .map(|member| MemberSummary {
                id: member.id,
                name: member.name.clone(),
                email: member.email.clone(),
            })
            .collect::<Vec<_>>();
        let users_with_access = users
            .into_iter()
            .filter_map(|member| {
                let actions = granted_actions(member.id, &name, &rules);
                let direct_rules = rules
                    .iter()
                    .filter(|rule| {
                        rule.user_id == member.id
                            && rule.resource_type == "repository"
                            && rule.name_pattern == name
                    })
                    .collect::<Vec<_>>();
                let direct_actions = ["pull", "push", "delete"]
                    .into_iter()
                    .filter(|action| {
                        direct_rules.iter().any(|rule| {
                            rule.actions.split(',').any(|granted| granted.trim() == *action)
                        })
                    })
                    .map(str::to_owned)
                    .collect();
                (!actions.is_empty()).then_some(UserAccess {
                    id: member.id,
                    name: member.name,
                    email: member.email,
                    actions,
                    direct_rule_id: direct_rules.first().map(|rule| rule.id),
                    direct_actions,
                })
            })
            .collect::<Vec<_>>();
        (members, users_with_access)
    } else {
        (Vec::new(), Vec::new())
    };
    Ok(inertia::render(
        "registry/Repository",
        props! { name, tags, can_manage_access, can_view_tags, own_actions, members, users_with_access },
    ))
}

fn granted_actions(user_id: u64, repository: &str, rules: &[RegistryAccessRule]) -> Vec<String> {
    ["pull", "push", "delete"]
        .into_iter()
        .filter(|action| {
            rules.iter().any(|rule| {
                rule.user_id == user_id
                    && rule.resource_type == "repository"
                    && glob::Pattern::new(&rule.name_pattern)
                        .is_ok_and(|pattern| pattern.matches(repository))
                    && rule.actions.split(',').any(|granted| granted.trim() == *action)
            })
        })
        .map(str::to_owned)
        .collect()
}

pub async fn index(user: Authenticated<User>, config: Section<RegistryTokens>) -> laravel::Result<Page> {
    let (Some(base), Some(service), Some(issuer), Some(key_id), Some(key_path)) = (
        &config.registry_url,
        &config.service,
        &config.issuer,
        &config.key_id,
        &config.private_key_path,
    ) else {
        return Ok(inertia::render(
            "registry/Catalog",
            props! { configured => false, repositories => Vec::<String>::new() },
        ));
    };
    let key = tokio::fs::read(key_path).await?;
    let catalog_access = Access {
        resource_type: "registry".into(),
        name: "catalog".into(),
        actions: vec!["*".into()],
    };
    let token = registry::sign_token(issuer, &user.email, service, key_id, &key, &[catalog_access])?;
    let url = format!("{}/v2/_catalog", base.trim_end_matches('/'));
    let mut repositories = Vec::new();
    let mut cursor = String::new();
    loop {
        let response = client::get(&url)
            .token(&token)
            .query([("n", "100"), ("last", cursor.as_str())])
            .ensure_successful()
            .await?;
        let more = response.header("link").is_some();
        let page: Catalog = response.json()?;
        let names = page.repositories.unwrap_or_default();
        let next = names.last().cloned();
        for name in names {
            let requested = Access {
                resource_type: "repository".into(),
                name: name.clone(),
                actions: vec!["pull".into()],
            };
            if !registry::authorized_access(user.id, &requested)
                .await?
                .actions
                .is_empty()
            {
                repositories.push(name);
            }
        }
        if !more {
            break;
        }
        let Some(next) = next.filter(|next| next != &cursor) else {
            laravel::abort!(502)
        };
        cursor = next;
    }
    Ok(inertia::render(
        "registry/Catalog",
        props! { configured => true, repositories },
    ))
}
