use laravel::config::mail::MailerConfig;
use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};
use spatie_permission::{PermissionConfig, PermissionRegistrar, Subject};

use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_config(|config, _| {
            config.mail.add_mailer("maildev", MailerConfig::custom("maildev"));
        })
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_providers(|providers| {
            providers.add(spatie_permission::service_provider::<User, spatie_permission::Role>());
        })
        .with_services(|services| {
            services
                .mail()
                .extend("maildev", async |_app, _mailer| Ok(crate::mail::MaildevTransport));
            let registrar = PermissionRegistrar::new(PermissionConfig::default())
                .expect("default permission configuration is valid")
                .before(|subject: Subject| async move {
                    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
                    Ok(registrar.user(subject)?.has_role("super-admin").await?.then_some(true))
                });
            services.instance(registrar);
        })
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
