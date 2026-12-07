use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn an_empty_installation_redirects_to_setup(app: Application) {
    app.get("/").await.assert_redirect_to("/setup");
    app.get("/login").await.assert_redirect_to("/setup");
    app.get("/setup").await.assert_ok();
}

#[laravel::test]
async fn an_initialized_installation_shows_the_welcome_page(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.get("/")
        .await
        .assert_inertia()
        .component("Welcome")
        .equals("authenticated", false);
    app.get("/")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Welcome")
        .equals("authenticated", true);
    Ok(())
}
