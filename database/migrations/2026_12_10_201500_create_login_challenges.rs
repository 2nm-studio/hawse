use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("login_challenges", |table| {
            table.id();
            table.foreign_id("user_id").references("users").cascade_on_delete();
            table.string("token_hash").unique();
            table.string("code_hash");
            table.timestamp("expires_at");
            table.timestamp("consumed_at").nullable();
            table.integer("attempts").default(0);
            table.boolean("remember").default(false);
            table.timestamps();
        })
        .await
}
