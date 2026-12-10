use laravel::auth::{Authenticated, Authorizable};
use laravel::config::Section;
use laravel::http::client;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Deserialize;
use serde::Serialize;
use serde_json::Value;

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
    manifest: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ManifestDescriptor {
    media_type: Option<String>,
    digest: Option<String>,
    size: Option<u64>,
    artifact_type: Option<String>,
    platform: Option<Value>,
    annotations: Option<Value>,
    raw: Value,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ManifestView {
    available: bool,
    error_kind: Option<String>,
    error_message: Option<String>,
    reference: String,
    media_type: Option<String>,
    schema_version: Option<u64>,
    format: String,
    artifact_type: Option<String>,
    config: Option<ManifestDescriptor>,
    image_config: Option<Value>,
    legacy_architecture: Option<String>,
    subject: Option<ManifestDescriptor>,
    layers: Vec<ManifestDescriptor>,
    manifests: Vec<ManifestDescriptor>,
    history: Vec<Value>,
    annotations: Option<Value>,
    raw: Option<Value>,
    layers_reversed: bool,
}

fn descriptor(value: &Value) -> ManifestDescriptor {
    ManifestDescriptor {
        media_type: value.get("mediaType").and_then(Value::as_str).map(str::to_owned),
        digest: value
            .get("digest")
            .or_else(|| value.get("blobSum"))
            .and_then(Value::as_str)
            .map(str::to_owned),
        size: value.get("size").and_then(Value::as_u64),
        artifact_type: value.get("artifactType").and_then(Value::as_str).map(str::to_owned),
        platform: value.get("platform").cloned(),
        annotations: value.get("annotations").cloned(),
        raw: value.clone(),
    }
}

fn descriptor_list(value: Option<&Value>) -> Vec<ManifestDescriptor> {
    value
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .map(descriptor)
        .collect()
}

fn manifest_view(reference: String, media_type: Option<String>, raw: Value) -> ManifestView {
    let schema_version = raw.get("schemaVersion").and_then(Value::as_u64);
    let is_schema1 = schema_version == Some(1) || raw.get("fsLayers").is_some();
    let layers_reversed = is_schema1;
    let mut layers = if is_schema1 {
        descriptor_list(raw.get("fsLayers"))
    } else {
        descriptor_list(raw.get("layers"))
    };
    if layers_reversed {
        layers.reverse();
    }
    let history = raw
        .get("history")
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .map(|entry| {
            entry
                .get("v1Compatibility")
                .and_then(Value::as_str)
                .and_then(|value| serde_json::from_str(value).ok())
                .unwrap_or_else(|| entry.clone())
        })
        .collect();
    let artifact_type = raw.get("artifactType").and_then(Value::as_str).map(str::to_owned);
    let config_media_type = raw
        .get("config")
        .and_then(|config| config.get("mediaType"))
        .and_then(Value::as_str);
    let has_artifact_config = config_media_type.is_some_and(|media_type| {
        !matches!(
            media_type,
            "application/vnd.oci.image.config.v1+json" | "application/vnd.docker.container.image.v1+json"
        )
    });
    let format = if is_schema1 {
        "Docker image manifest (schema 1)"
    } else if matches!(
        media_type.as_deref(),
        Some("application/vnd.oci.image.index.v1+json" | "application/vnd.docker.distribution.manifest.list.v2+json")
    ) || raw.get("manifests").is_some()
    {
        "Image index / manifest list"
    } else if artifact_type.is_some() || raw.get("subject").is_some() || has_artifact_config {
        "OCI artifact manifest"
    } else if raw.get("config").is_some() && raw.get("layers").is_some() {
        "Container image manifest"
    } else {
        "Manifest with unrecognized structure"
    }
    .to_owned();

    ManifestView {
        available: true,
        error_kind: None,
        error_message: None,
        reference,
        media_type,
        schema_version,
        format,
        artifact_type,
        config: raw.get("config").map(descriptor),
        image_config: None,
        legacy_architecture: raw.get("architecture").and_then(Value::as_str).map(str::to_owned),
        subject: raw.get("subject").map(descriptor),
        layers,
        manifests: descriptor_list(raw.get("manifests")),
        history,
        annotations: raw.get("annotations").cloned(),
        raw: Some(raw),
        layers_reversed,
    }
}

fn unavailable_manifest(reference: String, error_kind: &str, error_message: &str) -> ManifestView {
    ManifestView {
        available: false,
        error_kind: Some(error_kind.to_owned()),
        error_message: Some(error_message.to_owned()),
        reference,
        media_type: None,
        schema_version: None,
        format: "Manifest indisponible".to_owned(),
        artifact_type: None,
        config: None,
        image_config: None,
        legacy_architecture: None,
        subject: None,
        layers: Vec::new(),
        manifests: Vec::new(),
        history: Vec::new(),
        annotations: None,
        raw: None,
        layers_reversed: false,
    }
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
            || !tag
                .bytes()
                .enumerate()
                .all(|(index, byte)| byte.is_ascii_alphanumeric() || matches!(byte, b'_' | b'.' | b'-') && index > 0)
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
        let reference = filters.manifest.clone().unwrap_or_else(|| tag.clone());
        if filters.manifest.as_ref().is_some_and(|manifest| {
            manifest.is_empty()
                || manifest.len() > 160
                || !manifest
                    .bytes()
                    .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b':' | b'_' | b'-' | b'.'))
        }) {
            laravel::abort!(404);
        }
        let url = format!("{}/v2/{name}/manifests/{reference}", base.trim_end_matches('/'));
        let response = client::get(&url)
            .token(&token)
            .accept("application/vnd.oci.image.manifest.v1+json, application/vnd.oci.image.index.v1+json, application/vnd.docker.distribution.manifest.v2+json, application/vnd.docker.distribution.manifest.list.v2+json, application/vnd.docker.distribution.manifest.v1+json, application/vnd.docker.distribution.manifest.v1+prettyjws, application/json, */*")
            .await;
        let manifest = match response {
            Ok(response) if response.successful() => {
                let media_type = response
                    .header("content-type")
                    .map(|value| value.split(';').next().unwrap_or(value).trim().to_owned());
                let content_encoding = response.header("content-encoding").map(str::to_ascii_lowercase);
                match response.json::<Value>() {
                    Ok(raw) if raw.is_object() => {
                        let media_type =
                            media_type.or_else(|| raw.get("mediaType").and_then(Value::as_str).map(str::to_owned));
                        let mut manifest = manifest_view(reference, media_type, raw);
                        let known_image_config = manifest.config.as_ref().is_some_and(|config| {
                            matches!(
                                config.media_type.as_deref(),
                                Some(
                                    "application/vnd.oci.image.config.v1+json"
                                        | "application/vnd.docker.container.image.v1+json"
                                )
                            )
                        });
                        let config_digest = manifest
                            .config
                            .as_ref()
                            .filter(|_| known_image_config)
                            .and_then(|config| config.digest.as_deref())
                            .filter(|digest| {
                                digest.split_once(':').is_some_and(|(algorithm, encoded)| {
                                    !algorithm.is_empty()
                                        && !encoded.is_empty()
                                        && digest.bytes().all(|byte| byte.is_ascii_alphanumeric() || byte == b':')
                                })
                            })
                            .map(str::to_owned);
                        if let Some(digest) = config_digest {
                            let config_url = format!("{}/v2/{name}/blobs/{digest}", base.trim_end_matches('/'));
                            if let Ok(response) = client::get(&config_url).token(&token).await {
                                if response.successful() {
                                    manifest.image_config = response.json::<Value>().ok().filter(Value::is_object);
                                }
                            }
                        }
                        manifest
                    }
                    _ if content_encoding
                        .as_deref()
                        .is_some_and(|encoding| encoding != "identity") =>
                    {
                        unavailable_manifest(
                            reference,
                            "unsupported_encoding",
                            "Le manifeste utilise un encodage de contenu que le lecteur n’a pas pu décoder.",
                        )
                    }
                    _ => unavailable_manifest(
                        reference,
                        "malformed_manifest",
                        "Le registre a renvoyé un manifeste qui n’est pas un objet JSON valide.",
                    ),
                }
            }
            Ok(response) => match response.status().as_u16() {
                401 | 403 => unavailable_manifest(
                    reference,
                    "access_denied",
                    "Le registre a refusé l’accès à ce manifeste.",
                ),
                404 => unavailable_manifest(
                    reference,
                    "not_found",
                    "Ce tag ou ce manifeste n’existe pas dans le registre.",
                ),
                406 => unavailable_manifest(
                    reference,
                    "negotiation_failed",
                    "Le registre ne fournit aucun des formats de manifeste demandés.",
                ),
                _ => unavailable_manifest(
                    reference,
                    "registry_error",
                    "Le registre n’a pas pu fournir ce manifeste.",
                ),
            },
            Err(_) => unavailable_manifest(
                reference,
                "registry_error",
                "Impossible de joindre le registre pour lire ce manifeste.",
            ),
        };
        return Ok(inertia::render("registry/Tag", props! { name, tag, manifest }));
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
                        rule.user_id == member.id && rule.resource_type == "repository" && rule.name_pattern == name
                    })
                    .collect::<Vec<_>>();
                let direct_actions = ["pull", "push", "delete"]
                    .into_iter()
                    .filter(|action| {
                        direct_rules
                            .iter()
                            .any(|rule| rule.actions.split(',').any(|granted| granted.trim() == *action))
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
                    && glob::Pattern::new(&rule.name_pattern).is_ok_and(|pattern| pattern.matches(repository))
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
