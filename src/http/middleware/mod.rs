mod handle_inertia_requests;

use laravel::http::{Next, middleware};
use laravel::prelude::*;

pub use handle_inertia_requests::HandleInertiaRequests;

#[middleware]
pub async fn example_middleware(request: Request, next: Next) -> Response {
    next.run(request).await
}

#[middleware]
pub async fn require_installation(request: Request, next: Next) -> laravel::Result<Response> {
    if crate::http::handlers::registrations::needed().await? {
        return Ok(Redirect::to("/setup").into_response());
    }
    Ok(next.run(request).await)
}
