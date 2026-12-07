use laravel::model::model;
use laravel::time::Timestamp;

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
