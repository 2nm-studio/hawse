import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowUpRight, Box, Copy, Layers3 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function Repository({ name, tags }: { name: string; tags: string[] }) {
    return (
        <AppShell active="explore" title={name} eyebrow="DÉPÔT OCI" description="Tags et artefacts publiés dans ce dépôt.">
            <Head title={name + ' — Hawse'} />
            <Button variant="ghost" size="compact" render={<Link href="/repositories" />} leadingIcon={ArrowLeft}>Retour au catalogue</Button>
            <Card className="repository-hero"><CardContent><span className="repo-hero-icon"><Box size={25} /></span><div className="repository-heading"><Badge color="gray" size="compact">Dépôt OCI</Badge><h2><code>{name}</code></h2><p>Les références du dépôt donnent accès aux manifestes et plateformes qu’il contient.</p></div><Button variant="secondary" size="compact" leadingIcon={Copy} onClick={() => navigator.clipboard?.writeText(name)}>Copier le nom</Button></CardContent></Card>
            <Card className="repository-tags"><CardContent><div className="repository-section-head"><div><p className="section-kicker">RÉFÉRENCES</p><h2>Tags disponibles</h2></div><Badge color="gray">{tags.length} tag{tags.length === 1 ? '' : 's'}</Badge></div>
                {tags.length === 0 ? <div className="rules-empty"><Layers3 size={23} /><h3>Aucun tag publié</h3><p>Les versions apparaîtront ici dès qu’un client aura publié une image ou un artefact.</p></div> : <Table aria-label={'Tags du dépôt ' + name}><TableHeader><TableRow keepRule><TableHead>Tag</TableHead><TableHead>Contenu</TableHead><TableHead>Type</TableHead><TableHead /></TableRow></TableHeader><TableBody>{tags.map((tag, index) => <TableRow className="tag-row" key={tag} index={index}><TableCell><strong>{tag}</strong></TableCell><TableCell><small>Manifest OCI · détails disponibles dans le registre</small></TableCell><TableCell><Badge color="cyan" size="compact">Référence</Badge></TableCell><TableCell><Button variant="ghost" size="icon-compact" render={<Link href="#manifest-preview" />} aria-label={'Détails du manifeste ' + tag} leadingIcon={ArrowUpRight} /></TableCell></TableRow>)}</TableBody></Table>}
            </CardContent></Card>
            <Card className="manifest-preview" id="manifest-preview"><CardContent><div><Badge color="gray" size="compact">Format OCI</Badge><h2>Un registre pour plusieurs artefacts</h2><p>Les mêmes chemins de dépôt peuvent contenir des images de conteneur, des modèles et d’autres artefacts compatibles OCI.</p><div className="manifest-types"><Badge color="gray"><Box size={17} /> Images</Badge><Badge color="gray"><Layers3 size={17} /> Modèles IA</Badge><Badge color="gray"><Layers3 size={17} /> Referrers</Badge></div></div></CardContent></Card>
        </AppShell>
    );
}
