use laravel::auth::{Authenticated, Authorizable};
use laravel::inertia::{self, Page, props};
use laravel::mail::{self, Message};
use laravel::model::create;
use laravel::prelude::*;
use spatie_permission::{PermissionRegistrar, permission_to};

use super::invitation_acceptances;
use crate::models::{Invitation, User, UserPolicy};

#[laravel::input]
#[validate(authenticated)]
pub struct NewInvitation {
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    email: String,
    permissions: Option<String>,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let can_invite = user.can(UserPolicy::invite, ()).await?;
    let invitations = if can_invite {
        Invitation::query().get().await?
    } else {
        Vec::new()
    };
    let members = User::query().order_by(User::name).get().await?;
    Ok(inertia::render("auth/Invitations", props! { invitations, members, can_invite }))
}

pub async fn store(user: Authenticated<User>, Valid(input): Valid<NewInvitation>) -> laravel::Result<Redirect> {
    user.authorize(UserPolicy::invite, ()).await?;
    let permissions: Vec<&str> = input
        .permissions
        .as_deref()
        .unwrap_or("")
        .split(',')
        .map(str::trim)
        .filter(|permission| !permission.is_empty())
        .collect();
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    for permission in &permissions {
        if !matches!(*permission, "invite.users" | "manage.registry_rules") {
            laravel::abort!(400);
        }
        registrar.find_or_create_permission(permission, "web").await?;
        if !user.can(permission_to(*permission), ()).await? {
            laravel::abort!(403);
        }
    }
    let token = laravel::str::random(64);
    let token_hash = Invitation::hash_token(&token);
    let permissions = serde_json::to_string(&permissions)?;
    create!(Invitation {
        invited_by: user.id,
        email: &input.email,
        token_hash: &token_hash,
        permissions: &permissions,
        expires_at: laravel::now().plus(7.days()).timestamp(),
    })
    .await?;
    let link = route!(invitation_acceptances::create, &token)?;
    mail::to(input.email.as_str())
        .send(Message::new().subject("Invitation à Hawse").text(format!(
            "Vous avez été invité à rejoindre Hawse. Ce lien expire dans 7 jours : {link}"
        )))
        .await?;
    Ok(Redirect::to("/invitations").with("status", "Invitation envoyée."))
}

pub async fn destroy(user: Authenticated<User>, Params(id): Params<u64>) -> laravel::Result<Redirect> {
    user.authorize(UserPolicy::invite, ()).await?;
    Invitation::query().filter(Invitation::id.eq(id)).delete().await?;
    Ok(Redirect::to("/invitations"))
}
