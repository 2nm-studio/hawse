use laravel::auth::Auth;
use laravel::db;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::mail::{self, Message};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};

use crate::models::{LoginChallenge, User};

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, max_length(255))]
    username: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

#[laravel::auth::page(login)]
pub async fn create() -> Page {
    inertia::render("auth/Login", props! {})
}

pub async fn code(Params(token): Params<String>) -> laravel::Result<Page> {
    let token_hash = LoginChallenge::hash_token(&token);
    let challenge = LoginChallenge::first_where(LoginChallenge::token_hash.eq(&token_hash))
        .await?
        .or_abort(404)?;
    if challenge.consumed_at.is_some() || challenge.expires_at <= laravel::now().timestamp() || challenge.attempts >= 5
    {
        laravel::abort!(404);
    }
    let user = User::find_or_fail(challenge.user_id).await?;
    Ok(inertia::render(
        "auth/LoginCode",
        props! { token, email => &user.email },
    ))
}

pub async fn store(auth: Auth<User>, login: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("login:{}|{}", login.username, login.request().ip());
    rate_limit::check(&key, limit).await??;
    let username = if login.username.contains('@') {
        User::first_where(User::email.eq(login.username.as_str()))
            .await?
            .map_or_else(|| login.username.clone(), |user| user.username)
    } else {
        login.username.clone()
    };
    let Some(user) = auth.validate(&username, &login.password).await? else {
        rate_limit::hit(&key, limit).await?;
        invalid!(username => "Ces identifiants ne correspondent pas à un compte.");
    };
    rate_limit::clear(&key).await?;

    if user.email_verified_at.is_none() {
        auth.login(&user).remember(login.remember).await?;
        return Ok(Redirect::to("/verify-email"));
    }

    let token = laravel::str::random(64);
    let token_hash = LoginChallenge::hash_token(&token);
    let code = laravel::str::random(8).to_ascii_uppercase();
    let code_hash = laravel::hash::make(&code).await?;
    create!(LoginChallenge {
        user_id: user.id,
        token_hash: &token_hash,
        code_hash: &code_hash,
        expires_at: laravel::now().plus(10.minutes()).timestamp(),
        attempts: 0,
        remember: login.remember,
    })
    .await?;
    mail::to(user.email.as_str())
        .send(Message::new().subject("Code de connexion Hawse").text(format!(
            "Votre code de connexion Hawse est ci-dessous.\n\nCode : {code}\nIl expire dans 10 minutes."
        )))
        .await?;
    Ok(Redirect::to(format!("/login/code/{token}")))
}

#[laravel::input]
#[validate(anyone)]
pub struct VerifyLoginCode {
    #[validate(required, max_length(16))]
    code: String,
}

pub async fn verify_code(
    auth: Auth<User>,
    Params(token): Params<String>,
    input: ValidRequest<VerifyLoginCode>,
) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let token_hash = LoginChallenge::hash_token(&token);
    let key = format!("login-code:{}|{}", token_hash, input.request().ip());
    rate_limit::check(&key, limit).await??;
    let code = input.code.trim().to_ascii_uppercase();

    let verified = db::transaction(async |_| -> laravel::Result<Option<(User, bool)>> {
        let Some(mut challenge) = LoginChallenge::query()
            .filter(LoginChallenge::token_hash.eq(&token_hash))
            .lock_for_update()
            .first()
            .await?
        else {
            laravel::abort!(404);
        };
        if challenge.consumed_at.is_some()
            || challenge.expires_at <= laravel::now().timestamp()
            || challenge.attempts >= 5
        {
            laravel::abort!(404);
        }

        if !laravel::hash::check(&code, &challenge.code_hash).await {
            let attempts = challenge.attempts + 1;
            update!(challenge { attempts }).await?;
            return Ok(None);
        }

        let user = User::find_or_fail(challenge.user_id).await?;
        let remember = challenge.remember;
        update!(challenge {
            consumed_at: laravel::now().timestamp()
        })
        .await?;
        Ok(Some((user, remember)))
    })
    .await?;

    let Some((user, remember)) = verified else {
        rate_limit::hit(&key, limit).await?;
        invalid!(code => "Ce code est incorrect ou a expiré.");
    };

    rate_limit::clear(&key).await?;
    auth.login(&user).remember(remember).await?;
    Ok(Redirect::to("/account"))
}

pub async fn destroy(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();
    Ok(Redirect::to("/"))
}
