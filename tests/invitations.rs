use app::models::User;
use laravel::mail::{self, Message};
use laravel::testing::prelude::*;
use spatie_permission::{HasRoles, PermissionRegistrar};

#[laravel::test]
async fn administrator_invites_a_user_once(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let role = registrar.create_role("super-admin", "web", None).await?;
    admin.assign_role(&role).await?;
    let mail = mail::fake();
    app.post("/invitations")
        .acting_as(&admin)
        .form([
            ("email", "invitee@example.test"),
            ("permissions", "manage.registry_rules"),
        ])
        .await
        .assert_redirect_to("/invitations");
    let sent = mail.sent::<Message>();
    assert_eq!(sent.len(), 1);
    assert!(sent[0].has_to("invitee@example.test"));
    let link = sent[0].text().unwrap().split_whitespace().last().unwrap();
    app.get(link).await.assert_ok();
    app.post(link)
        .form([
            ("name", "Invitee"),
            ("password", "password123"),
            ("password_confirmation", "password123"),
        ])
        .await
        .assert_redirect_to("/account");
    let user = User::first_where(User::email.eq("invitee@example.test"))
        .await?
        .unwrap();
    assert!(user.has_permission_to("manage.registry_rules").await?);
    assert!(!user.has_role("super-admin").await?);
    app.get(link).await.assert_not_found();
    Ok(())
}

#[laravel::test]
async fn only_authorized_users_can_invite_and_revoked_links_fail(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let other = User::factory().create().await?;
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let role = registrar.create_role("super-admin", "web", None).await?;
    admin.assign_role(&role).await?;
    let mail = mail::fake();
    app.post("/invitations")
        .acting_as(&other)
        .form([("email", "new@example.test")])
        .await
        .assert_forbidden();
    registrar.find_or_create_permission("invite.users", "web").await?;
    other.give_permission_to("invite.users").await?;
    app.post("/invitations")
        .acting_as(&other)
        .form([("email", "new@example.test"), ("permissions", "manage.registry_rules")])
        .await
        .assert_forbidden();
    app.post("/invitations")
        .acting_as(&admin)
        .form([("email", "new@example.test")])
        .await
        .assert_redirect();
    let sent = mail.sent::<Message>();
    let link = sent[0].text().unwrap().split_whitespace().last().unwrap();
    let invitation = app::models::Invitation::query().first().await?.unwrap();
    app.delete(&format!("/invitation-revocations/{}", invitation.id))
        .acting_as(&admin)
        .await
        .assert_redirect();
    app.get(link).await.assert_not_found();
    app.post("/invitations")
        .acting_as(&admin)
        .form([("email", "new@example.test")])
        .await
        .assert_redirect();
    let sent = mail.sent::<Message>();
    let expired_link = sent[1].text().unwrap().split_whitespace().last().unwrap();
    app.travel(8.days());
    app.get(expired_link).await.assert_not_found();
    Ok(())
}
