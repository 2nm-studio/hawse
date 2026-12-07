use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("invitations", |table| {
            table.id();
            table.foreign_id("invited_by").references("users").cascade_on_delete();
            table.string("email");
            table.string("token_hash").unique();
            table.text("permissions");
            table.timestamp("expires_at");
            table.timestamp("accepted_at").nullable();
            table.timestamp("revoked_at").nullable();
            table.timestamps();
        })
        .await
}
