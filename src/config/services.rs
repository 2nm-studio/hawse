use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Clone, Section)]
pub struct RegistryTokens {
    #[env("REGISTRY_URL")]
    pub registry_url: Option<String>,
    #[env("REGISTRY_TOKEN_SERVICE")]
    pub service: Option<String>,
    #[env("REGISTRY_TOKEN_ISSUER")]
    pub issuer: Option<String>,
    #[env("REGISTRY_TOKEN_KEY_ID")]
    pub key_id: Option<String>,
    #[env("REGISTRY_TOKEN_PRIVATE_KEY_PATH")]
    pub private_key_path: Option<String>,
}
