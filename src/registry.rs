//! Distribution registry access scopes.

use serde::Serialize;

use crate::models::{RegistryAccessRule, User};

/// Authenticate registry credentials without creating a browser session.
pub async fn authenticate(email: &str, password: &str) -> laravel::Result<Option<User>> {
    let user = User::first_where(User::email.eq(email.to_lowercase())).await?;
    let Some(user) = user else {
        let _ = laravel::hash::make(password).await;
        return Ok(None);
    };
    let valid = laravel::hash::check(password, &user.password).await;
    Ok((valid && user.email_verified_at.is_some()).then_some(user))
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Access {
    #[serde(rename = "type")]
    pub resource_type: String,
    pub name: String,
    pub actions: Vec<String>,
}

/// Return only the requested actions granted by this user's matching repository rules.
pub async fn authorized_access(user_id: u64, requested: &Access) -> laravel::Result<Access> {
    let rules = RegistryAccessRule::query()
        .filter(RegistryAccessRule::user_id.eq(user_id))
        .filter(RegistryAccessRule::resource_type.eq(&requested.resource_type))
        .get()
        .await?;
    let mut granted = Vec::new();
    for rule in rules {
        let Ok(pattern) = glob::Pattern::new(&rule.name_pattern) else {
            continue;
        };
        if pattern.matches(&requested.name) {
            granted.extend(
                rule.actions
                    .split(',')
                    .map(str::trim)
                    .filter(|action| matches!(*action, "pull" | "push" | "delete"))
                    .map(str::to_owned),
            );
        }
    }
    Ok(requested.intersect(&granted))
}

impl Access {
    /// Parse one Distribution resource scope, such as `repository:team/app:pull,push`.
    pub fn parse(scope: &str) -> Option<Self> {
        let (resource_type, remainder) = scope.split_once(':')?;
        let (name, actions) = remainder.rsplit_once(':')?;
        if resource_type.is_empty() || name.is_empty() || actions.is_empty() {
            return None;
        }
        let actions: Vec<String> = actions.split(',').map(str::to_owned).collect();
        if actions.iter().any(|action| action.is_empty()) {
            return None;
        }
        Some(Self {
            resource_type: resource_type.to_owned(),
            name: name.to_owned(),
            actions,
        })
    }

    /// Restrict requested actions to those granted by the applicable rules.
    pub fn intersect(&self, granted: &[String]) -> Self {
        let actions = self
            .actions
            .iter()
            .filter(|action| granted.contains(action))
            .cloned()
            .collect();
        Self {
            resource_type: self.resource_type.clone(),
            name: self.name.clone(),
            actions,
        }
    }
}
