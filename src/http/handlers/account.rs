use crate::models::{RegistryAccessRulePolicy, User};
use laravel::auth::{Authenticated, Authorizable};
use laravel::inertia::{self, Page, props};

#[laravel::auth::page(home)]
pub async fn show(user: Authenticated<User>) -> laravel::Result<Page> {
    let can_manage_registry = user.can(RegistryAccessRulePolicy::manage, ()).await?;
    Ok(inertia::render(
        "auth/Account",
        props! { name => &user.name, can_manage_registry },
    ))
}
