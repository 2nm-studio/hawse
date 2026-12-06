use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{account, registrations, sessions, welcome};
use crate::http::middleware::require_installation;

pub fn routes(route: &mut Router) {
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
            route.get("/account", account::show);
            route.post("/logout", sessions::destroy);
        });
    });
    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
