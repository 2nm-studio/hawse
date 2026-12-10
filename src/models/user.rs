use laravel::auth::{Authenticatable, Authorizable, MustVerifyEmail, RememberToken, policy};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;
use spatie_permission::permission_to;

#[model]
#[derive(Authenticatable, MustVerifyEmail)]
pub struct User {
    pub id: u64,
    pub name: String,
    #[auth(username)]
    pub username: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl User {
    pub fn username_base(email: &str) -> String {
        let local_part = email.split_once('@').map_or("", |(local, _)| local).to_lowercase();
        let base = if local_part.is_empty() { "user" } else { &local_part };
        base.chars().take(64).collect()
    }

    pub async fn username_for_email(email: &str) -> laravel::Result<String> {
        let base = Self::username_base(email);
        let mut username = base.clone();
        let mut suffix = 2;

        while Self::first_where(Self::username.eq(username.as_str())).await?.is_some() {
            let suffix_text = format!("-{suffix}");
            let prefix = base
                .chars()
                .take(64usize.saturating_sub(suffix_text.chars().count()))
                .collect::<String>();
            username = format!("{prefix}{suffix_text}");
            suffix += 1;
        }

        Ok(username)
    }
}

impl From<&User> for laravel::mail::Address {
    fn from(user: &User) -> Self {
        Self::new(&user.email).with_name(&user.name)
    }
}

pub struct UserPolicy;

#[policy]
impl UserPolicy {
    pub async fn invite(user: &User) -> laravel::Result<bool> {
        user.can(permission_to("invite.users"), ()).await
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        let email = fake.unique().email();
        create!(User {
            name: fake.name(),
            username: User::username_base(&email),
            email,
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
