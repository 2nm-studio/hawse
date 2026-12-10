use laravel::auth::Auth;
use laravel::db;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use spatie_permission::HasRoles;

use crate::models::{Invitation, User};

#[laravel::input]
#[validate(anyone)]
pub struct Acceptance {
    #[validate(required, max_length(255))]
    name: String,
    #[validate(required, password, confirmed)]
    password: Password,
}

pub async fn create(Params(token): Params<String>) -> laravel::Result<Page> {
    let invitation = Invitation::first_where(Invitation::token_hash.eq(Invitation::hash_token(&token))).await?;
    let Some(invitation) = invitation else {
        laravel::abort!(404)
    };
    if invitation.accepted_at.is_some()
        || invitation.revoked_at.is_some()
        || invitation.expires_at <= laravel::now().timestamp()
    {
        laravel::abort!(404);
    }
    Ok(inertia::render(
        "auth/AcceptInvitation",
        props! { token, email => &invitation.email },
    ))
}

pub async fn store(
    auth: Auth<User>,
    Params(token): Params<String>,
    Valid(input): Valid<Acceptance>,
) -> laravel::Result<Redirect> {
    let hash = Invitation::hash_token(&token);
    let user = db::transaction(async |_| {
        let invitation = Invitation::query()
            .filter(Invitation::token_hash.eq(&hash))
            .lock_for_update()
            .first()
            .await?;
        let Some(mut invitation) = invitation else {
            laravel::abort!(404)
        };
        if invitation.accepted_at.is_some()
            || invitation.revoked_at.is_some()
            || invitation.expires_at <= laravel::now().timestamp()
        {
            laravel::abort!(404);
        }
        let permissions: Vec<String> = serde_json::from_str(&invitation.permissions)?;
        let username = User::username_for_email(&invitation.email).await?;
        let user = create!(User {
            name: &input.name,
            username: &username,
            email: &invitation.email,
            password: &input.password,
            email_verified_at: laravel::now().timestamp(),
        })
        .await?;
        for permission in permissions {
            user.give_permission_to(permission.as_str()).await?;
        }
        update!(invitation {
            accepted_at: laravel::now().timestamp()
        })
        .await?;
        Ok(user)
    })
    .await?;
    auth.login(&user).await?;
    Ok(Redirect::to("/account"))
}
