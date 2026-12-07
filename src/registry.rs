//! Distribution registry access scopes.

use serde::Serialize;

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Access {
    #[serde(rename = "type")]
    pub resource_type: String,
    pub name: String,
    pub actions: Vec<String>,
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
