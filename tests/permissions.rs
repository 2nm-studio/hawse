use app::models::{User, UserPolicy};
use laravel::testing::prelude::*;
use spatie_permission::{HasRoles, PermissionRegistrar};

#[laravel::test]
async fn roles_grant_permissions_without_granting_other_actions(_app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let role = registrar.create_role("operator", "web", None).await?;
    let read = registrar.create_permission("read.repositories", "web").await?;
    registrar.create_permission("delete.repositories", "web").await?;
    role.give_permission_to(&read).await?;
    user.assign_role(&role).await?;

    assert!(user.has_permission_to("read.repositories").await?);
    assert!(!user.has_permission_to("delete.repositories").await?);
    Ok(())
}

#[laravel::test]
async fn super_admin_passes_permission_checks(_app: Application) -> laravel::Result<()> {
    use laravel::auth::Authorizable;
    use spatie_permission::permission_to;

    let admin = User::factory().create().await?;
    let other = User::factory().create().await?;
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let role = registrar.create_role("super-admin", "web", None).await?;
    registrar.create_permission("invite.users", "web").await?;
    admin.assign_role(&role).await?;

    assert!(admin.can(permission_to("invite.users"), ()).await?);
    assert!(!other.can(permission_to("invite.users"), ()).await?);
    assert!(admin.can(UserPolicy::invite, ()).await?);
    assert!(!other.can(UserPolicy::invite, ()).await?);
    other.give_permission_to("invite.users").await?;
    assert!(other.can(UserPolicy::invite, ()).await?);
    Ok(())
}
