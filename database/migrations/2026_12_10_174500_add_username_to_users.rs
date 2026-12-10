use std::collections::HashSet;

use laravel::db::{self, AnyTransaction};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.string("username").nullable();
        })
        .await?;

    let rows = db::query!(tx, "SELECT id, email FROM users ORDER BY id")
        .select()
        .await?;
    let mut usernames = HashSet::new();

    for row in rows {
        let id: i64 = row.try_get("id")?;
        let email: String = row.try_get("email")?;
        let local_part = email.split_once('@').map_or("", |(local, _)| local).to_lowercase();
        let base = if local_part.is_empty() {
            format!("user-{id}")
        } else {
            local_part
        };
        let mut username = base.chars().take(64).collect::<String>();
        let mut suffix = 2;

        while !usernames.insert(username.clone()) {
            let suffix_text = format!("-{suffix}");
            let prefix = base
                .chars()
                .take(64usize.saturating_sub(suffix_text.chars().count()))
                .collect::<String>();
            username = format!("{prefix}{suffix_text}");
            suffix += 1;
        }

        db::query!(tx, "UPDATE users SET username = {username} WHERE id = {id}")
            .statement()
            .await?;
    }

    tx.schema()
        .alter("users", |table| {
            table.string("username").length(64).change();
            table.unique(["username"]);
        })
        .await
}
