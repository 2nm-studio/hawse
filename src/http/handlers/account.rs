use crate::models::User;
use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

#[laravel::auth::page(home)]
pub async fn show(user: Authenticated<User>) -> Page {
    inertia::render("auth/Account", props! { name => &user.name })
}
