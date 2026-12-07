use laravel::auth::{Authenticated, EmailVerification, MustVerifyEmail};
use laravel::db;
use laravel::inertia::{self, props};
use laravel::prelude::*;
use spatie_permission::{HasRoles, PermissionRegistrar};

use crate::models::User;

#[laravel::auth::page(verification_notice)]
pub async fn notice(user: Authenticated<User>) -> Response {
    if user.has_verified_email() {
        return Redirect::to("/account").into_response();
    }
    inertia::render("auth/VerifyEmail", props! { email => &user.email }).into_response()
}

pub async fn store(user: Authenticated<User>, verification: EmailVerification<User>) -> laravel::Result<Redirect> {
    if !user.has_verified_email() {
        verification.send_link(&user).await?;
    }
    Ok(Redirect::to("/verify-email").with("status", "Un nouveau lien a été envoyé."))
}

#[laravel::auth::page(verify_email)]
pub async fn update(verification: EmailVerification<User>) -> laravel::Result<Redirect> {
    db::transaction(async |_| {
        let user = verification.verify().await?;
        if db::table("users").count().await? == 1 {
            let registrar = laravel::resolve::<PermissionRegistrar>().await?;
            let role = registrar.find_or_create_role("super-admin", "web", None).await?;
            user.assign_role(&role).await?;
        }
        Ok(())
    })
    .await?;
    Ok(Redirect::to("/account"))
}
