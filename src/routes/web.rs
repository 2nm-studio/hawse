use laravel::auth::{Authenticate, RedirectIfAuthenticated, RequireVerifiedEmail};
use laravel::http::middleware::PreventRequestForgery;
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::{account, registrations, registry_tokens, sessions, verifications, welcome};
use crate::http::middleware::require_installation;

pub fn routes(route: &mut Router) {
    route
        .get("/v1/auth/", registry_tokens::show)
        .middleware(Throttle::per_minute(60));
    route.get("/setup/status", registrations::status);
    route.get("/setup", registrations::create);
    route.post("/setup", registrations::store);

    route.middleware(require_installation).group(|route| {
        route.get("/", welcome::show);
        route.middleware(RedirectIfAuthenticated).group(|route| {
            route.get("/login", sessions::create);
            route.post("/login", sessions::store);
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
            route.post("/logout", sessions::destroy);
        });
    });
    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
