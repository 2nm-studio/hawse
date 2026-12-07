import { Head, Link } from '@inertiajs/react';

export default function Repository({ name, tags }: { name: string; tags: string[] }) {
    return (
        <main className="auth-page">
            <Head title={`${name} — Hawse`} />
            <div className="auth-panel">
                <Link className="auth-brand" href="/repositories">
                    ← Dépôts
                </Link>
                <h1>{name}</h1>
                <h2>Tags</h2>
                {tags.length === 0 ? (
                    <p>Aucun tag disponible.</p>
                ) : (
                    <ul>
                        {tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                        ))}
                    </ul>
                )}
            </div>
        </main>
    );
}
