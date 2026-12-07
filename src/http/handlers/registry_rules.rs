use laravel::auth::{Authenticated, Authorizable};
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{RegistryAccessRule, RegistryAccessRulePolicy, User};

#[laravel::input]
#[validate(authenticated)]
pub struct RuleInput {
    #[validate(required, exists(User::id))]
    user_id: u64,
    #[validate(required, max_length(255))]
    name_pattern: String,
    #[validate(required, max_length(255))]
    actions: String,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(RegistryAccessRulePolicy::manage, ()).await?;
    let rules = RegistryAccessRule::query().get().await?;
    let users = User::query().get().await?;
    Ok(inertia::render("registry/Rules", props! { rules, users }))
}

pub async fn store(user: Authenticated<User>, Valid(input): Valid<RuleInput>) -> laravel::Result<Redirect> {
    user.authorize(RegistryAccessRulePolicy::manage, ()).await?;
    if glob::Pattern::new(&input.name_pattern).is_err()
        || input
            .actions
            .split(',')
            .any(|action| !matches!(action.trim(), "pull" | "push" | "delete"))
    {
        laravel::abort!(400);
    }
    create!(RegistryAccessRule {
        user_id: input.user_id,
        resource_type: "repository",
        name_pattern: &input.name_pattern,
        actions: &input.actions,
    })
    .await?;
    Ok(Redirect::to("/registry/rules"))
}

pub async fn destroy(user: Authenticated<User>, Params(id): Params<u64>) -> laravel::Result<Redirect> {
    user.authorize(RegistryAccessRulePolicy::manage, ()).await?;
    RegistryAccessRule::query()
        .filter(RegistryAccessRule::id.eq(id))
        .delete()
        .await?;
    Ok(Redirect::to("/registry/rules"))
}
