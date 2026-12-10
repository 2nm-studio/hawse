use app::models::{RegistryAccessRule, User};
use app::registry::{Access, authenticate, authorized_access};
use base64::{Engine, engine::general_purpose::STANDARD};
use laravel::http::client;
use laravel::model::create;
use laravel::testing::prelude::*;
use spatie_permission::{HasRoles, PermissionRegistrar};

#[laravel::test]
async fn catalogue_reports_when_registry_is_not_configured(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.get("/repositories")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("registry/Catalog")
        .equals("configured", false);
    Ok(())
}

fn token_test_app() -> Application {
    let path = std::env::temp_dir().join(format!("hawse-test-rsa-{}.pem", std::process::id()));
    let status = std::process::Command::new("openssl")
        .args([
            "genpkey",
            "-algorithm",
            "RSA",
            "-pkeyopt",
            "rsa_keygen_bits:2048",
            "-out",
        ])
        .arg(&path)
        .stderr(std::process::Stdio::null())
        .status()
        .expect("openssl must be available");
    assert!(status.success());
    app::testing::configure()
        .with_env("REGISTRY_URL", "https://registry.test")
        .with_env("REGISTRY_TOKEN_SERVICE", "registry.test")
        .with_env("REGISTRY_TOKEN_ISSUER", "hawse.test")
        .with_env("REGISTRY_TOKEN_KEY_ID", "test-key")
        .with_env("REGISTRY_TOKEN_PRIVATE_KEY_PATH", path.to_str().unwrap())
        .create()
}

#[laravel::test(app = token_test_app)]
async fn catalogue_only_shows_repositories_the_user_can_pull(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(RegistryAccessRule {
        user_id: user.id,
        resource_type: "repository",
        name_pattern: "team/*",
        actions: "pull",
    })
    .await?;
    let _http = laravel::http::client::fake().with(
        "registry.test/v2/_catalog*",
        serde_json::json!({"repositories": ["team/app", "other/private"]}),
    );
    app.get("/repositories")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("registry/Catalog")
        .equals("repositories", serde_json::json!(["team/app"]));
    let path = std::env::temp_dir().join(format!("hawse-test-rsa-{}.pem", std::process::id()));
    std::fs::remove_file(path)?;
    Ok(())
}

#[laravel::test(app = token_test_app)]
async fn repository_tags_require_pull_access(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.get("/repositories/team/app")
        .acting_as(&user)
        .await
        .assert_not_found();
    create!(RegistryAccessRule {
        user_id: user.id,
        resource_type: "repository",
        name_pattern: "team/*",
        actions: "pull",
    })
    .await?;
    let http = laravel::http::client::fake()
        .with(
            "registry.test/v2/team/app/tags/list*",
            serde_json::json!({"name":"team/app", "tags":["latest", "8.3-cli"]}),
        )
        .with(
            "registry.test/v2/team/app/manifests/8.3-cli",
            client::response()
                .header("content-type", "application/vnd.oci.image.manifest.v1+json")
                .body(r#"{"schemaVersion":2,"mediaType":"application/vnd.oci.image.manifest.v1+json","layers":[{"mediaType":"application/vnd.oci.image.layer.v1.tar+gzip","size":2048,"digest":"sha256:abc"}]}"#),
        )
        .with(
            "registry.test/v2/team/app/manifests/index-tag",
            client::response()
                .header("content-type", "application/vnd.oci.image.index.v1+json")
                .body(r#"{"schemaVersion":2,"mediaType":"application/vnd.oci.image.index.v1+json","manifests":[]}"#),
        )
        .with("registry.test/v2/team/app/manifests/missing", 404);
    app.get("/repositories/team/app")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("registry/Repository")
        .equals("tags", serde_json::json!(["latest", "8.3-cli"]));
    app.get("/repositories/team/app?tag=8.3-cli")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("registry/Tag")
        .equals("tag", serde_json::json!("8.3-cli"))
        .equals("manifest_available", serde_json::json!(true))
        .equals(
            "layers",
            serde_json::json!([{
                "mediaType": "application/vnd.oci.image.layer.v1.tar+gzip",
                "size": 2048,
                "digest": "sha256:abc"
            }]),
        );
    app.get("/repositories/team/app?tag=index-tag")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("registry/Tag")
        .equals("manifest_available", serde_json::json!(false));
    app.get("/repositories/team/app?tag=missing")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("registry/Tag")
        .equals("manifest_available", serde_json::json!(false));
    http.assert_sent(|request| {
        request.url().ends_with("/v2/team/app/manifests/8.3-cli")
            && request.has_header("accept", "application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json")
    });
    let path = std::env::temp_dir().join(format!("hawse-test-rsa-{}.pem", std::process::id()));
    std::fs::remove_file(path)?;
    Ok(())
}

#[laravel::test]
async fn push_only_users_can_check_their_rights_without_reading_tags(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(RegistryAccessRule {
        user_id: user.id,
        resource_type: "repository",
        name_pattern: "team/app",
        actions: "push",
    })
    .await?;
    app.get("/repositories/team/app")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("registry/Repository")
        .equals("can_manage_access", false)
        .equals("can_view_tags", false)
        .equals("own_actions", serde_json::json!(["push"]))
        .equals("tags", serde_json::json!([]))
        .equals("users_with_access", serde_json::json!([]));
    Ok(())
}

#[laravel::test(app = token_test_app)]
async fn registry_managers_can_review_repository_access_without_personal_pull(app: Application) -> laravel::Result<()> {
    let manager = User::factory().create().await?;
    let member = User::factory().create().await?;
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let role = registrar.create_role("super-admin", "web", None).await?;
    manager.assign_role(&role).await?;
    create!(RegistryAccessRule {
        user_id: member.id,
        resource_type: "repository",
        name_pattern: "team/*",
        actions: "pull,push",
    })
    .await?;
    let _http = client::fake().with(
        "registry.test/v2/team/app/tags/list*",
        serde_json::json!({ "tags": ["latest", "v1"] }),
    );
    app.get("/repositories/team/app")
        .acting_as(&manager)
        .await
        .assert_inertia()
        .component("registry/Repository")
        .equals("can_manage_access", true)
        .equals("can_view_tags", true)
        .equals("own_actions", serde_json::json!([]))
        .equals("tags", serde_json::json!(["latest", "v1"]))
        .satisfies("users_with_access", |accesses: Vec<serde_json::Value>| {
            accesses.iter().any(|access| {
                access["id"] == serde_json::json!(member.id)
                    && access["actions"] == serde_json::json!(["pull", "push"])
            })
        });
    let path = std::env::temp_dir().join(format!("hawse-test-rsa-{}.pem", std::process::id()));
    std::fs::remove_file(path)?;
    Ok(())
}

#[laravel::test(app = token_test_app)]
async fn token_endpoint_signs_only_the_granted_access(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(RegistryAccessRule {
        user_id: user.id,
        resource_type: "repository",
        name_pattern: "team/*",
        actions: "pull",
    })
    .await?;
    let credentials = STANDARD.encode(format!("{}:password", user.email));
    let response = app
        .get("/v1/auth/?service=registry.test&scope=repository%3Ateam%2Fapp%3Apull%2Cpush%2Cdelete")
        .header("authorization", &format!("Basic {credentials}"))
        .await;
    response.assert_ok();
    let token = response.json()["token"].as_str().unwrap().to_owned();
    let path = std::env::temp_dir().join(format!("hawse-test-rsa-{}.pem", std::process::id()));
    let output = std::process::Command::new("openssl")
        .args(["pkey", "-pubout", "-in"])
        .arg(&path)
        .output()?;
    std::fs::remove_file(path)?;
    assert!(output.status.success());
    let mut validation = jsonwebtoken::Validation::new(jsonwebtoken::Algorithm::RS256);
    validation.set_issuer(&["hawse.test"]);
    validation.set_audience(&["registry.test"]);
    let claims = jsonwebtoken::decode::<serde_json::Value>(
        &token,
        &jsonwebtoken::DecodingKey::from_rsa_pem(&output.stdout)?,
        &validation,
    )?
    .claims;
    assert_eq!(claims["sub"], user.email);
    assert_eq!(claims["access"][0]["actions"], serde_json::json!(["pull"]));
    Ok(())
}

#[laravel::test]
async fn administrators_manage_repository_rules(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let other = User::factory().create().await?;
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let role = registrar.create_role("super-admin", "web", None).await?;
    admin.assign_role(&role).await?;
    app.get("/registry/rules").acting_as(&other).await.assert_forbidden();
    app.post("/registry/rules")
        .acting_as(&other)
        .form([
            ("user_id", other.id.to_string().as_str()),
            ("name_pattern", "team/*"),
            ("actions", "pull"),
        ])
        .await
        .assert_forbidden();
    app.post("/registry/rules")
        .acting_as(&admin)
        .form([
            ("user_id", other.id.to_string().as_str()),
            ("name_pattern", "team/*"),
            ("actions", "pull,push"),
        ])
        .await
        .assert_redirect_to("/registry/rules");
    let rule = RegistryAccessRule::query().first().await?.expect("rule created");
    app.get("/registry/rules")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("registry/Rules")
        .has_count("rules", 1)
        .has_count("users", 2);
    let requested = Access::parse("repository:team/app:pull,push").unwrap();
    assert_eq!(
        authorized_access(other.id, &requested).await?.actions,
        vec!["pull", "push"]
    );
    app.delete(&format!("/registry/rules/{}", rule.id))
        .acting_as(&other)
        .await
        .assert_forbidden();
    assert_eq!(RegistryAccessRule::query().first().await?.unwrap().id, rule.id);
    app.delete(&format!("/registry/rules/{}", rule.id))
        .acting_as(&admin)
        .await
        .assert_redirect();
    assert!(authorized_access(other.id, &requested).await?.actions.is_empty());
    Ok(())
}

#[laravel::test]
async fn token_endpoint_requires_credentials(app: Application) {
    app.get("/v1/auth/?service=registry.example.test")
        .await
        .assert_unauthorized();
}

#[laravel::test]
async fn registry_credentials_require_a_verified_account(_app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let pending = User::factory().unverified().create().await?;
    assert!(authenticate(&user.email, "password").await?.is_some());
    assert!(authenticate(&user.username, "password").await?.is_some());
    assert!(authenticate(&user.email, "wrong").await?.is_none());
    assert!(authenticate(&pending.email, "password").await?.is_none());
    assert!(authenticate("missing@example.test", "password").await?.is_none());
    Ok(())
}

#[laravel::test]
async fn registry_access_is_limited_to_matching_user_and_repository(_app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;
    create!(RegistryAccessRule {
        user_id: user.id,
        resource_type: "repository",
        name_pattern: "team/*",
        actions: "pull",
    })
    .await?;
    create!(RegistryAccessRule {
        user_id: other.id,
        resource_type: "repository",
        name_pattern: "team/*",
        actions: "push",
    })
    .await?;
    let requested = Access::parse("repository:team/app:pull,push").unwrap();
    assert_eq!(authorized_access(user.id, &requested).await?.actions, vec!["pull"]);
    let all_actions = Access::parse("repository:team/app:pull,push,delete").unwrap();
    assert_eq!(authorized_access(user.id, &all_actions).await?.actions, vec!["pull"]);
    assert_eq!(authorized_access(other.id, &all_actions).await?.actions, vec!["push"]);
    let outside = Access::parse("repository:other/app:pull").unwrap();
    assert!(authorized_access(user.id, &outside).await?.actions.is_empty());
    assert!(authorized_access(other.id, &outside).await?.actions.is_empty());
    Ok(())
}
