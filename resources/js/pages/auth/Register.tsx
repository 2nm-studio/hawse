import { Form, Head, Link } from '@inertiajs/react';

export default function Register() {
    return (
        <main className="auth-page">
            <Head title="Créer un compte — Hawse" />
            <div className="auth-panel">
                <Link className="auth-brand" href="/">
                    hawse.
                </Link>
                <h1>Bienvenue.</h1>
                <p>Créez votre compte pour commencer.</p>
                <Form action="/register" method="post">
                    {({ errors, processing }) => (
                        <>
                            <label>
                                Nom
                                <input name="name" autoComplete="name" required />
                            </label>
                            {errors.name && (
                                <span className="auth-error" role="alert">
                                    {errors.name}
                                </span>
                            )}
                            <label>
                                Adresse e-mail
                                <input name="email" type="email" autoComplete="email" required />
                            </label>
                            {errors.email && (
                                <span className="auth-error" role="alert">
                                    {errors.email}
                                </span>
                            )}
                            <label>
                                Mot de passe
                                <input name="password" type="password" autoComplete="new-password" required />
                            </label>
                            {errors.password && (
                                <span className="auth-error" role="alert">
                                    {errors.password}
                                </span>
                            )}
                            <label>
                                Confirmer le mot de passe
                                <input
                                    name="password_confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                />
                            </label>
                            <button disabled={processing} type="submit">
                                {processing ? 'Création…' : 'Créer mon compte'}
                            </button>
                        </>
                    )}
                </Form>
                <p className="auth-switch">
                    Vous avez déjà un compte ? <Link href="/login">Se connecter</Link>
                </p>
            </div>
        </main>
    );
}
