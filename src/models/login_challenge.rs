use laravel::hash::PasswordHash;
use laravel::model::model;
use laravel::time::Timestamp;
use sha2::{Digest, Sha256};

#[model]
pub struct LoginChallenge {
    pub id: u64,
    pub user_id: u64,
    #[serde(skip)]
    pub token_hash: String,
    #[serde(skip)]
    pub code_hash: PasswordHash,
    pub expires_at: Timestamp,
    pub consumed_at: Option<Timestamp>,
    pub attempts: i32,
    pub remember: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl LoginChallenge {
    pub fn hash_token(token: &str) -> String {
        format!("{:x}", Sha256::digest(token.as_bytes()))
    }
}
