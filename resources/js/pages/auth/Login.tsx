import { Form, Head, Link } from '@inertiajs/react';

export default function Login() {
    return (
        <main className="auth-page">
            <Head title="Connexion — Hawse" />
            <div className="auth-panel">
                <Link className="auth-brand" href="/">
                    hawse.
                </Link>
                <h1>Bon retour.</h1>
                <p>Connectez-vous à votre espace Hawse.</p>
                <Form action="/login" method="post">
                    {({ errors, processing }) => (
                        <>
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
                                <input name="password" type="password" autoComplete="current-password" required />
                            </label>
                            {errors.password && (
                                <span className="auth-error" role="alert">
                                    {errors.password}
                                </span>
                            )}
                            <label className="auth-remember">
                                <input type="checkbox" name="remember" value="true" /> Se souvenir de moi
                            </label>
                            <button disabled={processing} type="submit">
                                {processing ? 'Connexion…' : 'Se connecter'}
                            </button>
                        </>
                    )}
                </Form>
                <p className="auth-switch">
                    Pas encore de compte ? <Link href="/register">Créer un compte</Link>
                </p>
            </div>
        </main>
    );
}
