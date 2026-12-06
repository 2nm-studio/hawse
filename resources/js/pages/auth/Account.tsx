import { Form, Head, Link } from '@inertiajs/react';

export default function Account({ name }: { name: string }) {
    return (
        <main className="auth-page">
            <Head title="Mon compte — Hawse" />
            <div className="auth-panel">
                <Link className="auth-brand" href="/">
                    hawse.
                </Link>
                <h1>Bonjour, {name}.</h1>
                <p>Votre compte est connecté. Le contrôle des accès au registre est en cours de construction.</p>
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
