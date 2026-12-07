import { Form, Head, Link, usePage } from '@inertiajs/react';

export default function VerifyEmail({ email }: { email: string }) {
    const { status } = usePage<{ status?: string }>().props;
    return (
        <main className="auth-page">
            <Head title="Vérifier votre adresse — Hawse" />
            <div className="auth-panel">
                <Link className="auth-brand" href="/">
                    hawse.
                </Link>
                <h1>Vérifiez votre adresse.</h1>
                <p>
                    Un lien de confirmation a été envoyé à <strong>{email}</strong>. Ouvrez-le pour activer le compte
                    administrateur.
                </p>
                {status && <p role="status">{status}</p>}
                <Form action="/verify-email" method="post">
                    {({ processing }) => (
                        <button disabled={processing} type="submit">
                            {processing ? 'Envoi…' : 'Renvoyer le lien'}
                        </button>
                    )}
                </Form>
                <Form action="/logout" method="post">
                    {({ processing }) => (
                        <button disabled={processing} type="submit">
                            Se déconnecter
                        </button>
                    )}
                </Form>
            </div>
        </main>
    );
}
