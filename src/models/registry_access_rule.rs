use laravel::auth::{Authorizable, policy};
use laravel::model::model;
use laravel::time::Timestamp;
use spatie_permission::permission_to;

use super::User;

#[model]
pub struct RegistryAccessRule {
    pub id: u64,
    pub user_id: u64,
    pub resource_type: String,
    pub name_pattern: String,
    pub actions: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

pub struct RegistryAccessRulePolicy;

#[policy]
impl RegistryAccessRulePolicy {
    pub async fn manage(user: &User) -> laravel::Result<bool> {
        user.can(permission_to("manage.registry_rules"), ()).await
    }
}
