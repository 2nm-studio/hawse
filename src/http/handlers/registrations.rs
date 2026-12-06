use laravel::auth::Auth;
use laravel::db;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use spatie_permission::{HasRoles, PermissionRegistrar};

use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct Registration {
    #[validate(required, max_length(255))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    email: String,
    #[validate(required, password, confirmed)]
    password: Password,
}

pub async fn needed() -> laravel::Result<bool> {
    Ok(db::table("users").count().await? == 0)
}

pub async fn status() -> laravel::Result<Json<serde_json::Value>> {
    Ok(Json(serde_json::json!({"setup_required": needed().await?})))
}

pub async fn create() -> laravel::Result<Page> {
    if !needed().await? {
        laravel::abort!(404);
    }
    Ok(inertia::render("auth/Register", props! {}))
}

pub async fn store(auth: Auth<User>, Valid(form): Valid<Registration>) -> laravel::Result<Redirect> {
    let user = db::transaction(async |_| {
        db::query!("LOCK TABLE users IN EXCLUSIVE MODE").statement().await?;
        if !needed().await? {
            laravel::abort!(403);
        }
        let user = create!(User {
            name: &form.name,
            email: &form.email,
            password: &form.password
        })
        .await?;
        let registrar = laravel::resolve::<PermissionRegistrar>().await?;
        let role = registrar.find_or_create_role("super-admin", "web", None).await?;
        user.assign_role(&role).await?;
        Ok(user)
    })
    .await?;
    auth.login(&user).await?;
    Ok(Redirect::to("/account"))
}
