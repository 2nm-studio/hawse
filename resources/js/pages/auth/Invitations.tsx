import { Form, Head, Link } from '@inertiajs/react';

type Invitation = { id: number; email: string; accepted_at: string | null; expires_at: string };

export default function Invitations({ invitations }: { invitations: Invitation[] }) {
    return (
        <main className="auth-page">
            <Head title="Invitations — Hawse" />
            <div className="auth-panel">
                <Link className="auth-brand" href="/account">
                    hawse.
                </Link>
                <h1>Inviter un utilisateur</h1>
                <p>Un lien personnel valable sept jours sera envoyé à cette adresse.</p>
                <Form action="/invitations" method="post">
                    {({ errors, processing }) => (
                        <>
                            <label htmlFor="email">Adresse e-mail</label>
                            <input id="email" name="email" type="email" required />
                            {errors.email && <p>{errors.email}</p>}
                            <label htmlFor="permissions">Permission d’administration</label>
                            <select id="permissions" name="permissions" defaultValue="">
                                <option value="">Aucune</option>
                                <option value="manage.registry_rules">Gérer les accès au registre</option>
                                <option value="invite.users">Inviter des utilisateurs</option>
                            </select>
                            <button type="submit" disabled={processing}>
                                Envoyer l’invitation
                            </button>
                        </>
                    )}
                </Form>
                <h2>Invitations</h2>
                {invitations.length === 0 && <p>Aucune invitation.</p>}
                {invitations.map((invitation) => (
                    <div key={invitation.id}>
                        <p>
                            {invitation.email} · {invitation.accepted_at ? 'Acceptée' : 'En attente'}
                        </p>
                        {!invitation.accepted_at && (
                            <Form action={`/invitation-revocations/${invitation.id}`} method="delete">
                                {({ processing }) => (
                                    <button type="submit" disabled={processing}>
                                        Révoquer
                                    </button>
                                )}
                            </Form>
                        )}
                    </div>
                ))}
            </div>
        </main>
    );
}
