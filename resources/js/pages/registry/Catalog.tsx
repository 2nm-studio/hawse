import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function Catalog({ configured, repositories }: { configured: boolean; repositories: string[] }) {
    const [search, setSearch] = useState('');
    const [view, setView] = useState<'cards' | 'table'>(() =>
        typeof window !== 'undefined' && localStorage.getItem('hawse.catalog.view') === 'table' ? 'table' : 'cards',
    );
    const visible = repositories.filter((name) => name.toLowerCase().includes(search.toLowerCase()));
    function chooseView(next: 'cards' | 'table') {
        setView(next);
        localStorage.setItem('hawse.catalog.view', next);
    }
    return (
        <main className="auth-page">
            <Head title="Dépôts — Hawse" />
            <div className="auth-panel">
                <Link className="auth-brand" href="/account">
                    hawse.
                </Link>
                <h1>Dépôts</h1>
                {!configured ? (
                    <p>Configurez l’adresse du registre et le service de jetons pour afficher les dépôts.</p>
                ) : (
                    <>
                        <p>{repositories.length} dépôts accessibles</p>
                        <label htmlFor="repository-search">Rechercher</label>
                        <input
                            id="repository-search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Nom du dépôt"
                        />
                        <div>
                            <button type="button" aria-pressed={view === 'cards'} onClick={() => chooseView('cards')}>
                                Cartes
                            </button>
                            <button type="button" aria-pressed={view === 'table'} onClick={() => chooseView('table')}>
                                Tableau
                            </button>
                        </div>
                        {visible.length === 0 ? (
                            <p>Aucun dépôt trouvé.</p>
                        ) : view === 'cards' ? (
                            <div>
                                {visible.map((name) => (
                                    <article key={name}>
                                        <h2>
                                            <Link
                                                href={`/repositories/${name.split('/').map(encodeURIComponent).join('/')}`}
                                            >
                                                {name}
                                            </Link>
                                        </h2>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nom du dépôt</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visible.map((name) => (
                                        <tr key={name}>
                                            <td>
                                                <Link
                                                    href={`/repositories/${name.split('/').map(encodeURIComponent).join('/')}`}
                                                >
                                                    {name}
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}
