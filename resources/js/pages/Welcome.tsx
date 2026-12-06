import { Head } from '@inertiajs/react';

const underway = [
    {
        title: 'Distribution v2 et v3',
        text: 'Le protocole visé. La version 1 est hors du périmètre.',
    },
    {
        title: 'Un seul processus',
        text: 'Hawse sert les pages et l’API. Le registre n’est pas dans son image.',
    },
    {
        title: 'Le registre à côté',
        text: 'registry:2 ou registry:3 reste un conteneur voisin. Rien ne l’appelle encore.',
    },
];

export default function Welcome() {
    return (
        <>
            <Head title="Hawse" />
            <main className="min-h-screen bg-background text-foreground">
                <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-10 sm:px-10">
                    <header className="flex items-baseline justify-between gap-6">
                        <p className="text-sm font-medium tracking-wide">Hawse</p>
                        <p className="text-sm text-muted-foreground">En construction</p>
                    </header>

                    <section className="flex flex-1 flex-col justify-center py-16">
                        <h1 className="max-w-xl text-4xl font-medium tracking-tight text-balance sm:text-5xl">
                            L’interface d’un registre d’images.
                        </h1>
                        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
                            Hawse est le processus HTTP devant un registre CNCF Distribution. Cette page annonce le
                            chantier. L’explorateur, l’authentification et les règles d’accès ne sont pas construits.
                        </p>

                        <ul className="mt-12 grid gap-8 border-t border-border pt-8 sm:grid-cols-3">
                            {underway.map((item) => (
                                <li key={item.title}>
                                    <h2 className="text-sm font-medium">{item.title}</h2>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <footer className="text-sm text-muted-foreground">
                        La suite commence par le choix du modèle d’accès, avant toute table de registre.
                    </footer>
                </div>
            </main>
        </>
    );
}
