import { Form, Head, Link } from '@inertiajs/react';

type User = { id: number; name: string; email: string };
type Rule = { id: number; user_id: number; name_pattern: string; actions: string };

export default function Rules({ rules, users }: { rules: Rule[]; users: User[] }) {
    return (
        <main className="auth-page">
            <Head title="Accès au registre — Hawse" />
            <div className="auth-panel">
                <Link className="auth-brand" href="/account">
                    hawse.
                </Link>
                <h1>Accès au registre</h1>
                <p>Définissez les opérations autorisées pour chaque utilisateur et dépôt.</p>
                <Form action="/registry/rules" method="post">
                    {({ processing, errors }) => (
                        <>
                            <label htmlFor="user_id">Utilisateur</label>
                            <select id="user_id" name="user_id" required>
                                {users.map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.name} — {user.email}
                                    </option>
                                ))}
                            </select>
                            {errors.user_id && <p>{errors.user_id}</p>}
                            <label htmlFor="name_pattern">Motif de dépôt</label>
                            <input id="name_pattern" name="name_pattern" placeholder="equipe/*" required />
                            {errors.name_pattern && <p>{errors.name_pattern}</p>}
                            <label htmlFor="actions">Actions</label>
                            <select id="actions" name="actions" defaultValue="pull">
                                <option value="pull">Lire</option>
                                <option value="pull,push">Lire et publier</option>
                                <option value="pull,push,delete">Lire, publier et supprimer</option>
                            </select>
                            <button type="submit" disabled={processing}>
                                Ajouter la règle
                            </button>
                        </>
                    )}
                </Form>
                <h2>Règles existantes</h2>
                {rules.length === 0 && <p>Aucune règle pour le moment.</p>}
                {rules.map((rule) => (
                    <div key={rule.id}>
                        <p>
                            {users.find((user) => user.id === rule.user_id)?.email ?? rule.user_id} ·{' '}
                            {rule.name_pattern} · {rule.actions}
                        </p>
                        <Form action={`/registry/rules/${rule.id}`} method="delete">
                            {({ processing }) => (
                                <button disabled={processing} type="submit">
                                    Supprimer
                                </button>
                            )}
                        </Form>
                    </div>
                ))}
            </div>
        </main>
    );
}
