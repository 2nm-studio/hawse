import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { Box, Grid2X2, List, Search } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardGroup, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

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
        <AppShell active="explore" title="Catalogue" eyebrow="EXPLORATION" description="Parcourez les dépôts, images et modèles disponibles sur votre registre.">
            <Head title="Catalogue — Hawse" />
            {!configured ? (
                <Card className="catalog-empty hawse-outlined-card"><CardContent><Badge color="gray">Registre à configurer</Badge><Box size={22} /><h2>Le catalogue n’est pas encore disponible</h2><p>Configurez la connexion à Distribution et au service de jetons pour explorer les dépôts.</p><Button variant="secondary" render={<Link href="/account" />}>Retour à la vue d’ensemble</Button></CardContent></Card>
            ) : (
                <>
                    <div className="catalog-toolbar"><div><p className="catalog-count"><strong>{repositories.length}</strong> dépôts accessibles</p><p className="catalog-hint">Chaque dépôt listé peut être téléchargé avec votre compte (droit pull).</p></div><div className="catalog-controls"><label className="catalog-search"><Search size={16} aria-hidden="true" /><Input id="repository-search" className="catalog-search-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un dépôt" aria-label="Rechercher un dépôt" /></label><div className="view-toggle" aria-label="Présentation du catalogue"><Button type="button" variant={view === 'cards' ? 'secondary' : 'ghost'} size="icon-compact" aria-pressed={view === 'cards'} onClick={() => chooseView('cards')} aria-label="Afficher en cartes"><Grid2X2 aria-hidden="true" /></Button><Button type="button" variant={view === 'table' ? 'secondary' : 'ghost'} size="icon-compact" aria-pressed={view === 'table'} onClick={() => chooseView('table')} aria-label="Afficher en liste"><List aria-hidden="true" /></Button></div></div></div>
                    {visible.length === 0 ? (
                        <Card className="catalog-empty hawse-outlined-card"><CardContent><Search size={21} /><h2>Aucun dépôt ne correspond</h2><p>Essayez un autre nom ou effacez la recherche.</p><Button type="button" variant="secondary" onClick={() => setSearch('')}>Effacer la recherche</Button></CardContent></Card>
                    ) : view === 'cards' ? (
                        <CardGroup className="catalog-grid" columns={3} separated border="outlined" fluidHover>{visible.map((name) => <RepositoryCard key={name} name={name} />)}</CardGroup>
                    ) : (
                        <Card className="catalog-table-wrap hawse-outlined-card"><Table aria-label="Dépôts accessibles"><TableHeader><TableRow keepRule><TableHead>Nom du dépôt</TableHead><TableHead>Type</TableHead><TableHead>Téléchargement</TableHead><TableHead /></TableRow></TableHeader><TableBody>{visible.map((name, index) => { const href = '/repositories/' + name.split('/').map(encodeURIComponent).join('/'); return <TableRow key={name} index={index}><TableCell><Button variant="ghost" size="compact" render={<Link href={href} />} leadingIcon={Box}><code>{name}</code></Button></TableCell><TableCell><Badge color="gray">Image OCI</Badge></TableCell><TableCell><Badge color="green">Autorisé</Badge></TableCell><TableCell><Button variant="ghost" size="compact" render={<Link href={href} />} leadingIcon={Search}>Ouvrir</Button></TableCell></TableRow>; })}</TableBody></Table></Card>
                    )}
                    <div className="catalog-footnote"><Badge color="green" size="compact">Connecté</Badge> Distribution <span>·</span> Les artefacts IA apparaissent selon leur format OCI.</div>
                </>
            )}
        </AppShell>
    );
}

function RepositoryCard({ name }: { name: string }) {
    const href = '/repositories/' + name.split('/').map(encodeURIComponent).join('/');
    return <Card href={href} label={'Ouvrir le dépôt ' + name} className="repo-card"><CardContent><div className="repo-card-top"><span className="repo-icon"><Box size={17} /></span><Badge color="gray" size="compact">OCI</Badge></div><CardTitle className="repo-name"><code>{name}</code></CardTitle><span className="repo-card-foot">Téléchargement autorisé <span aria-hidden="true">↗</span></span></CardContent></Card>;
}
