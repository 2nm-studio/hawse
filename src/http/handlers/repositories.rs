use laravel::auth::Authenticated;
use laravel::config::Section;
use laravel::http::client;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Deserialize;

use crate::config::services::RegistryTokens;
use crate::models::User;
use crate::registry::{self, Access};

#[derive(Deserialize)]
struct Catalog {
    repositories: Option<Vec<String>>,
}

#[derive(Deserialize)]
struct Tags {
    tags: Option<Vec<String>>,
}

pub async fn show(
    user: Authenticated<User>,
    config: Section<RegistryTokens>,
    Params(name): Params<String>,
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
    let access = Access {
        resource_type: "repository".into(),
        name: name.clone(),
        actions: vec!["pull".into()],
    };
    if registry::authorized_access(user.id, &access).await?.actions.is_empty() {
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
    let token = registry::sign_token(issuer, &user.email, service, key_id, &key, &[access])?;
    let url = format!("{}/v2/{name}/tags/list", base.trim_end_matches('/'));
    let mut tags = Vec::new();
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
    Ok(inertia::render("registry/Repository", props! { name, tags }))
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
