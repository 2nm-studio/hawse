use laravel::mail::{self, Message};
use laravel::testing::prelude::*;

#[laravel::test]
#[ignore = "requires local MailDev on 127.0.0.1:1025"]
async fn local_maildev_accepts_a_message(_app: Application) -> laravel::Result<()> {
    mail::mailer("maildev")
        .to("test@example.test")
        .send(Message::new().subject("Hawse MailDev test").text("Local SMTP check."))
        .await?;
    Ok(())
}

#[laravel::test]
#[ignore = "requires HAWSE_TEST_MAILDEV=1 and local MailDev"]
async fn setup_sends_a_verification_link_to_maildev(app: Application) -> laravel::Result<()> {
    assert_eq!(std::env::var("HAWSE_TEST_MAILDEV").as_deref(), Ok("1"));
    app.post("/setup")
        .form([
            ("name", "Local Test"),
            ("email", "verify-setup@example.test"),
            ("password", "password123"),
            ("password_confirmation", "password123"),
        ])
        .await
        .assert_redirect_to("/verify-email");
    Ok(())
}
