import { Form, Head, Link } from '@inertiajs/react';

export default function AcceptInvitation({ token, email }: { token: string; email: string }) {
    return (
        <main className="auth-page">
            <Head title="Accepter l’invitation — Hawse" />
            <div className="auth-panel">
                <Link className="auth-brand" href="/">
                    hawse.
                </Link>
                <h1>Bienvenue sur Hawse</h1>
                <p>Créez votre compte pour {email}.</p>
                <Form action={`/invitations/${token}`} method="post">
                    {({ errors, processing }) => (
                        <>
                            <label htmlFor="name">Nom</label>
                            <input id="name" name="name" autoComplete="name" required />
                            {errors.name && <p>{errors.name}</p>}
                            <label htmlFor="password">Mot de passe</label>
                            <input id="password" name="password" type="password" autoComplete="new-password" required />
                            {errors.password && <p>{errors.password}</p>}
                            <label htmlFor="password_confirmation">Confirmer le mot de passe</label>
                            <input
                                id="password_confirmation"
                                name="password_confirmation"
                                type="password"
                                autoComplete="new-password"
                                required
                            />
                            <button type="submit" disabled={processing}>
                                Créer mon compte
                            </button>
                        </>
                    )}
                </Form>
            </div>
        </main>
    );
}
