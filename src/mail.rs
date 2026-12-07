use laravel::mail::{Email, SentMessage, Transport};
use lettre::address::Envelope;
use lettre::{AsyncSmtpTransport, AsyncTransport, Tokio1Executor};

pub struct MaildevTransport;

impl Transport for MaildevTransport {
    async fn send(&self, email: &Email) -> laravel::Result<SentMessage> {
        let sender = email.from().email().parse()?;
        let recipients = email
            .to()
            .iter()
            .chain(email.cc())
            .chain(email.bcc())
            .map(|address| address.email().parse())
            .collect::<Result<Vec<_>, _>>()?;
        let envelope = Envelope::new(Some(sender), recipients)?;
        let message = email.to_mime().await?;
        let transport = AsyncSmtpTransport::<Tokio1Executor>::builder_dangerous("127.0.0.1")
            .port(1025)
            .build();
        transport.send_raw(&envelope, &message).await?;
        Ok(SentMessage::new(email.id()))
    }
}
