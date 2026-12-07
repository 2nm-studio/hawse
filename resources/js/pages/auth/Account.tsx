import { Form, Head, Link } from '@inertiajs/react';

export default function Account({
    name,
    can_manage_registry,
    can_invite,
}: {
    name: string;
    can_manage_registry: boolean;
    can_invite: boolean;
}) {
    return (
        <main className="auth-page">
            <Head title="Mon compte — Hawse" />
            <div className="auth-panel">
                <Link className="auth-brand" href="/">
                    hawse.
                </Link>
                <h1>Bonjour, {name}.</h1>
                <p>Votre compte est connecté.</p>
                <p>
                    <Link href="/repositories">Explorer les dépôts</Link>
                </p>
                {can_invite && (
                    <p>
                        <Link href="/invitations">Inviter des utilisateurs</Link>
                    </p>
                )}
                {can_manage_registry && (
                    <p>
                        <Link href="/registry/rules">Gérer les accès au registre</Link>
                    </p>
                )}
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
