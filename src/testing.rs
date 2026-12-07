use laravel::Application;
use laravel::foundation::ApplicationBuilder;

/// Create a fresh application for tests, reading `.env.testing` or `.env` with the overrides below.
pub fn create() -> Application {
    configure().create()
}

pub fn configure() -> ApplicationBuilder {
    assert_eq!(
        std::env::var("HAWSE_TEST_SERVER").as_deref(),
        Ok("127.0.0.1:55432"),
        "Run tests with `bun run test` to start the isolated test database"
    );
    let mailer = if std::env::var("HAWSE_TEST_MAILDEV").as_deref() == Ok("1") {
        "maildev"
    } else {
        "log"
    };
    crate::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .replace_env([("APP_BASE_PATH", env!("CARGO_MANIFEST_DIR"))].into_iter().collect())
        .with_envs([
            ("APP_ENV", "testing"),
            ("APP_KEY", "base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="),
            ("DB_CONNECTION", "postgres"),
            (
                "DATABASE_URL",
                "postgres://postgres@127.0.0.1:55432/hawse_test?statement-cache-capacity=0",
            ),
            ("REVERB_PORT", "8080"),
            ("SESSION_LIFETIME", "120"),
            ("SESSION_ENCRYPT", "false"),
            ("AWS_USE_PATH_STYLE_ENDPOINT", "false"),
            ("LOG_CHANNEL", "stderr"),
            ("APP_DEBUG", "true"),
            ("BCRYPT_ROUNDS", "4"),
            ("BROADCAST_CONNECTION", "discard"),
            ("CACHE_STORE", "memory"),
            ("FEATURE_STORE", "memory"),
            ("INERTIA_SSR", "false"),
            ("MAIL_MAILER", mailer),
            ("OTEL_SDK_DISABLED", "true"),
            ("QUEUE_CONNECTION", "sync"),
            ("SEARCH_ENGINE", "database"),
            ("SESSION_DRIVER", "memory"),
            ("SMS_SENDER", "log"),
            ("WORKFLOW_STORE", "memory"),
        ])
        .refresh_database()
}
