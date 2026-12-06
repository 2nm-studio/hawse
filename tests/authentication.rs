use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;
use spatie_permission::HasRoles;

#[laravel::test]
async fn users_can_register_and_log_out(app: Application) -> laravel::Result<()> {
    let response = app
        .post("/setup")
        .form([
            ("name", "Alex"),
            ("email", "alex@example.com"),
            ("password", "password123"),
            ("password_confirmation", "password123"),
        ])
        .await;
    response.assert_redirect_to("/account").assert_authenticated();
    let user = User::first_where(User::email.eq("alex@example.com"))
        .await?
        .expect("first user");
    assert!(user.has_role("super-admin").await?);
    app.get("/setup").await.assert_not_found();
    app.post("/register").await.assert_not_found();
    app.get("/account").with_cookies_from(&response).await.assert_ok();
    let logout = app.post("/logout").with_cookies_from(&response).await;
    logout.assert_redirect_to("/").assert_guest();
    app.get("/account")
        .with_cookies_from(&logout)
        .await
        .assert_redirect_to("/login");
    Ok(())
}

#[laravel::test]
async fn users_can_log_in_and_wrong_password_is_rejected(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { password: "password123" }).await?;
    app.post("/login")
        .from("/login")
        .form([("email", user.email.as_str()), ("password", "wrong-password")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();
    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password123")])
        .await
        .assert_redirect_to("/account")
        .assert_authenticated_as(&user);
    Ok(())
}

#[laravel::test]
async fn setup_is_only_available_before_the_first_user(app: Application) -> laravel::Result<()> {
    app.get("/setup/status").await.assert_json_path("setup_required", true);
    User::factory().create().await?;
    app.get("/setup/status").await.assert_json_path("setup_required", false);
    app.get("/setup").await.assert_not_found();
    app.post("/setup")
        .form([
            ("name", "Second"),
            ("email", "second@example.com"),
            ("password", "password123"),
            ("password_confirmation", "password123"),
        ])
        .await
        .assert_forbidden();
    app.assert_database_count("users", 1).await;
    Ok(())
}
