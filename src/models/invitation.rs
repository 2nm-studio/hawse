use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Invitation {
    pub id: u64,
    pub invited_by: u64,
    pub email: String,
    #[serde(skip)]
    pub token_hash: String,
    pub permissions: String,
    pub expires_at: Timestamp,
    pub accepted_at: Option<Timestamp>,
    pub revoked_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
