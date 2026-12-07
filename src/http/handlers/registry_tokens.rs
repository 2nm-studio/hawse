use base64::{Engine, engine::general_purpose::STANDARD};
use laravel::config::Section;
use laravel::prelude::*;

use crate::config::services::RegistryTokens;
use crate::registry::{self, Access};

pub async fn show(config: Section<RegistryTokens>, request: Request) -> laravel::Result<Response> {
    let unauthorized = || {
        Response::new("Unauthorized")
            .with_status(401)
            .with_header("WWW-Authenticate", "Basic realm=\"Hawse registry\"")
    };
    let Some(encoded) = request
        .header("authorization")
        .and_then(|value| value.strip_prefix("Basic "))
    else {
        return Ok(unauthorized());
    };
    let Ok(decoded) = STANDARD.decode(encoded) else {
        return Ok(unauthorized());
    };
    let Ok(credentials) = std::str::from_utf8(&decoded) else {
        return Ok(unauthorized());
    };
    let Some((email, password)) = credentials.split_once(':') else {
        return Ok(unauthorized());
    };
    let Some(user) = registry::authenticate(email, password).await? else {
        return Ok(unauthorized());
    };

    let pairs: Vec<_> = form_urlencoded::parse(request.uri().query().unwrap_or("").as_bytes()).collect();
    let service = pairs
        .iter()
        .find(|(key, _)| key == "service")
        .map(|(_, value)| value.as_ref());
    let (Some(expected_service), Some(issuer), Some(key_id), Some(key_path)) = (
        &config.service,
        &config.issuer,
        &config.key_id,
        &config.private_key_path,
    ) else {
        return Ok(Response::new("Registry token service is not configured").with_status(503));
    };
    if service != Some(expected_service.as_str()) {
        return Ok(Response::new("Invalid service").with_status(400));
    }
    let mut access = Vec::new();
    for (_, scope) in pairs.iter().filter(|(key, _)| key == "scope") {
        let Some(requested) = Access::parse(scope) else {
            return Ok(Response::new("Invalid scope").with_status(400));
        };
        access.push(registry::authorized_access(user.id, &requested).await?);
    }
    let key = tokio::fs::read(key_path).await?;
    let token = registry::sign_token(issuer, &user.email, expected_service, key_id, &key, &access)?;
    Ok(Json(serde_json::json!({ "token": token, "expires_in": 300 }))
        .into_response()
        .with_header("Cache-Control", "no-store"))
}
