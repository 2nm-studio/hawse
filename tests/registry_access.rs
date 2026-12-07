use app::models::{RegistryAccessRule, User};
use app::registry::{Access, authenticate, authorized_access};
use laravel::model::create;
use laravel::testing::prelude::*;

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
    let outside = Access::parse("repository:other/app:pull").unwrap();
    assert!(authorized_access(user.id, &outside).await?.actions.is_empty());
    Ok(())
}
