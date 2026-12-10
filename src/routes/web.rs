use laravel::auth::{Authenticate, RedirectIfAuthenticated, RequireVerifiedEmail};
use laravel::http::middleware::PreventRequestForgery;
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::{
    account, invitation_acceptances, invitations, registrations, registry_rules, registry_tokens, repositories,
    sessions, verifications, welcome,
};
use crate::http::middleware::require_installation;

pub fn routes(route: &mut Router) {
    route
        .get("/v1/auth/", registry_tokens::show)
        .middleware(Throttle::per_minute(60));
    route.get("/setup/status", registrations::status);
    route.get("/setup", registrations::create);
    route.post("/setup", registrations::store);
    route.get("/invitations/{token}", invitation_acceptances::create);
    route
        .post("/invitations/{token}", invitation_acceptances::store)
        .middleware(Throttle::per_minute(6));

    route.middleware(require_installation).group(|route| {
        route.get("/", welcome::show);
        route.middleware(RedirectIfAuthenticated).group(|route| {
            route.get("/login", sessions::create);
            route
                .post("/login", sessions::store)
                .middleware(Throttle::per_minute(5).bucket("login"));
            route.get("/login/code/{token}", sessions::code);
            route
                .post("/login/code/{token}", sessions::verify_code)
                .middleware(Throttle::per_minute(20).bucket("login-code"));
        });
        route.middleware(Authenticate).group(|route| {
            route.get("/verify-email", verifications::notice);
            route
                .post("/verify-email", verifications::store)
                .middleware(Throttle::per_minute(6).bucket("verification-resend"));
            route
                .get("/verify-email/{id}/{hash}", verifications::update)
                .middleware(Throttle::per_minute(6).bucket("verification-verify"));
            route.get("/account", account::show).middleware(RequireVerifiedEmail);
            route
                .put("/account/username", account::update_username)
                .middleware(RequireVerifiedEmail);
            route
                .get("/repositories", repositories::index)
                .middleware(RequireVerifiedEmail);
            route
                .get("/repositories/{*name}", repositories::show)
                .middleware(RequireVerifiedEmail);
            route
                .get("/invitations", invitations::index)
                .middleware(RequireVerifiedEmail);
            route
                .post("/invitations", invitations::store)
                .middleware(RequireVerifiedEmail);
            route
                .delete("/invitation-revocations/{id}", invitations::destroy)
                .middleware(RequireVerifiedEmail);
            route
                .get("/registry/rules", registry_rules::index)
                .middleware(RequireVerifiedEmail);
            route
                .post("/registry/rules", registry_rules::store)
                .middleware(RequireVerifiedEmail);
            route
                .put("/registry/rules/{id}", registry_rules::update)
                .middleware(RequireVerifiedEmail);
            route
                .delete("/registry/rules/{id}", registry_rules::destroy)
                .middleware(RequireVerifiedEmail);
            route.post("/logout", sessions::destroy);
        });
    });
    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
