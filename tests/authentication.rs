use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::{auth::VerificationEmail, mail};
use spatie_permission::HasRoles;

#[laravel::test]
async fn users_can_register_and_log_out(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let response = app
        .post("/setup")
        .form([
            ("name", "Alex"),
            ("email", "alex@example.com"),
            ("password", "password123"),
            ("password_confirmation", "password123"),
        ])
        .await;
    response.assert_redirect_to("/verify-email").assert_authenticated();
    let user = User::first_where(User::email.eq("alex@example.com"))
        .await?
        .expect("first user");
    assert_eq!(user.username, "alex");
    assert!(!user.has_role("super-admin").await?);
    app.get("/account")
        .with_cookies_from(&response)
        .await
        .assert_redirect_to("/verify-email");
    let messages = mail.queued::<VerificationEmail>();
    assert_eq!(messages.len(), 1);
    let verified = app.get(&messages[0].mailable().url).with_cookies_from(&response).await;
    verified.assert_redirect_to("/account");
    let verified_again = app.get(&messages[0].mailable().url).with_cookies_from(&verified).await;
    verified_again.assert_redirect_to("/account");
    let user = User::first_where(User::email.eq("alex@example.com"))
        .await?
        .expect("first user");
    assert!(user.has_role("super-admin").await?);
    app.assert_database_count("model_has_roles", 1).await;
    app.get("/setup").await.assert_not_found();
    app.post("/register").await.assert_not_found();
    app.get("/account").with_cookies_from(&verified).await.assert_ok();
    let logout = app.post("/logout").with_cookies_from(&verified).await;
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
        .form([("username", user.username.as_str()), ("password", "wrong-password")])
        .await
        .assert_redirect_back_with_errors(&["username"])
        .assert_guest();
    app.post("/login")
        .form([("username", user.username.as_str()), ("password", "password123")])
        .await
        .assert_redirect_to("/account")
        .assert_authenticated_as(&user);
    app.post("/login")
        .form([("username", user.email.as_str()), ("password", "password123")])
        .await
        .assert_redirect_to("/account")
        .assert_authenticated_as(&user);
    Ok(())
}

#[laravel::test]
async fn users_can_change_their_username_but_not_claim_another_users(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;

    app.put("/account/username")
        .acting_as(&user)
        .form([("username", "new-name")])
        .await
        .assert_redirect_to("/account");
    app.assert_database_has("users", json!({"id": user.id, "username": "new-name"}))
        .await;
    app.post("/login")
        .form([("username", "new-name"), ("password", "password")])
        .await
        .assert_redirect_to("/account")
        .assert_authenticated_as(&user);

    app.put("/account/username")
        .acting_as(&user)
        .from("/account")
        .form([("username", other.username.as_str())])
        .await
        .assert_redirect_back_with_errors(&["username"]);

    Ok(())
}

#[laravel::test]
async fn generated_usernames_are_unique_for_the_same_email_local_part(_app: Application) -> laravel::Result<()> {
    create!(User::factory() {
        email: "maria@example.test",
        username: "maria",
    })
    .await?;

    assert_eq!(User::username_for_email("maria@another.test").await?, "maria-2");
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

#[laravel::test]
async fn invalid_and_expired_verification_links_do_not_grant_admin(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let response = app
        .post("/setup")
        .form([
            ("name", "Alex"),
            ("email", "alex@example.com"),
            ("password", "password123"),
            ("password_confirmation", "password123"),
        ])
        .await;
    let messages = mail.queued::<VerificationEmail>();
    let link = &messages[0].mailable().url;
    let tampered = format!("{link}&changed=1");
    app.get(&tampered).with_cookies_from(&response).await.assert_forbidden();
    app.travel(61.minutes());
    app.get(link).with_cookies_from(&response).await.assert_forbidden();
    let user = User::first_where(User::email.eq("alex@example.com"))
        .await?
        .expect("first user");
    assert!(user.email_verified_at.is_none());
    assert!(!user.has_role("super-admin").await?);
    Ok(())
}

#[laravel::test]
async fn verification_resends_are_rate_limited(app: Application) -> laravel::Result<()> {
    let _mail = mail::fake();
    let user = User::factory().unverified().create().await?;
    for _ in 0..6 {
        app.post("/verify-email").acting_as(&user).await.assert_redirect();
    }
    app.post("/verify-email")
        .acting_as(&user)
        .await
        .assert_too_many_requests();
    Ok(())
}
