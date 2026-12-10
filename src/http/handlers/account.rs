use crate::models::{RegistryAccessRulePolicy, User, UserPolicy};
use laravel::auth::{Authenticated, Authorizable};
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

#[laravel::auth::page(home)]
pub async fn show(user: Authenticated<User>) -> laravel::Result<Page> {
    let can_manage_registry = user.can(RegistryAccessRulePolicy::manage, ()).await?;
    let can_invite = user.can(UserPolicy::invite, ()).await?;
    Ok(inertia::render(
        "auth/Account",
        props! { name => &user.name, username => &user.username, can_manage_registry, can_invite },
    ))
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateUsername {
    #[transform(lowercase)]
    #[validate(required, max_length(64), unique(User::username, ignore = user))]
    username: String,
}

pub async fn update_username(
    user: Authenticated<User>,
    Valid(input): Valid<UpdateUsername>,
) -> laravel::Result<Redirect> {
    let id = user.id as i64;
    let username = input.username;
    db::query!("UPDATE users SET username = {username} WHERE id = {id}")
        .statement()
        .await?;
    Ok(Redirect::to("/account"))
}
