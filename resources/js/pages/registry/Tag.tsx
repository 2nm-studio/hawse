import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Archive, Box, Cpu, Layers3 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type Descriptor = {
    mediaType: string | null;
    digest: string | null;
    size: number | null;
    artifactType: string | null;
    platform: Record<string, unknown> | null;
    annotations: Record<string, unknown> | null;
    raw: Record<string, unknown>;
};

type Manifest = {
    available: boolean;
    errorKind: string | null;
    errorMessage: string | null;
    reference: string;
    mediaType: string | null;
    schemaVersion: number | null;
    format: string;
    artifactType: string | null;
    config: Descriptor | null;
    imageConfig: Record<string, unknown> | null;
    legacyArchitecture: string | null;
    subject: Descriptor | null;
    layers: Descriptor[];
    manifests: Descriptor[];
    history: unknown[];
    annotations: Record<string, unknown> | null;
    raw: Record<string, unknown> | null;
    layersReversed: boolean;
};

function formatSize(bytes: number | null) {
    if (bytes === null) return 'Taille non fournie';
    if (bytes < 1024) return `${bytes} o`;
    const units = ['Ko', 'Mo', 'Go', 'To'];
    let size = bytes;
    let unit = -1;
    do {
        size /= 1024;
        unit += 1;
    } while (size >= 1024 && unit < units.length - 1);
    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(size)} ${units[unit]}`;
}

function JsonDetails({ title, value }: { title: string; value: unknown }) {
    return <details className="rounded-md border border-border bg-muted/30 px-3 py-2">
        <summary className="cursor-pointer text-xs font-medium text-muted-foreground">{title}</summary>
        <pre className="mt-3 max-h-[32rem] overflow-auto whitespace-pre-wrap break-all text-xs"><code>{JSON.stringify(value, null, 2)}</code></pre>
    </details>;
}

function DescriptorList({ title, items, repositoryUrl, tag, openable = false }: {
    title: string;
    items: Descriptor[];
    repositoryUrl: string;
    tag: string;
    openable?: boolean;
}) {
    return <section className="space-y-2">
        <div className="flex items-center justify-between gap-3"><h3 className="m-0 text-sm font-semibold">{title}</h3><Badge color="gray">{items.length}</Badge></div>
        {items.length ? <ol className="m-0 list-none divide-y divide-border rounded-lg border border-border p-0">
            {items.map((item, index) => <li key={item.digest ?? `${title}-${index}`} className="flex min-w-0 flex-wrap items-start gap-3 p-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"><Layers3 size={16} /></span>
                <div className="min-w-0 flex-1 space-y-1">
                    <p className="m-0 text-sm font-medium">{item.platform ? `${String(item.platform.os ?? 'Plateforme')} / ${String(item.platform.architecture ?? 'architecture inconnue')}${item.platform.variant ? ` / ${String(item.platform.variant)}` : ''}` : `${title} ${index + 1}`}</p>
                    {item.mediaType && <p className="m-0 break-all font-mono text-xs text-muted-foreground">{item.mediaType}</p>}
                    {item.digest && (openable ? <Link className="block break-all font-mono text-xs text-primary underline-offset-4 hover:underline" href={`${repositoryUrl}?tag=${encodeURIComponent(tag)}&manifest=${encodeURIComponent(item.digest)}`}>{item.digest}</Link> : <code className="block break-all text-xs text-muted-foreground">{item.digest}</code>)}
                    {item.artifactType && <p className="m-0 break-all text-xs text-muted-foreground">Artifact : {item.artifactType}</p>}
                    {item.annotations && <p className="m-0 break-all text-xs text-muted-foreground">{Object.entries(item.annotations).map(([key, value]) => `${key}: ${String(value)}`).join(' · ')}</p>}
                    {item.platform && <p className="m-0 break-all text-xs text-muted-foreground">{Object.entries(item.platform).filter(([key]) => !['os', 'architecture', 'variant'].includes(key)).map(([key, value]) => `${key}: ${String(value)}`).join(' · ')}</p>}
                </div>
                <Badge color="gray">{formatSize(item.size)}</Badge>
                <div className="w-full"><JsonDetails title="Tous les champs du descripteur" value={item.raw} /></div>
            </li>)}
        </ol> : <p className="m-0 rounded-md border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">Aucun descripteur dans cette section.</p>}
    </section>;
}

export default function Tag({ name, tag, manifest }: { name: string; tag: string; manifest: Manifest }) {
    const repositoryUrl = '/repositories/' + name.split('/').map(encodeURIComponent).join('/');
    const descriptorCount = manifest.layers.length + manifest.manifests.length + (manifest.config ? 1 : 0);
    const artifactType = manifest.artifactType ?? manifest.config?.mediaType;

    return (
        <AppShell active="explore" title={tag} eyebrow="MANIFESTE DE REGISTRE" description={name}>
            <Head title={`${tag} — ${name} — Hawse`} />
            <div className="space-y-4">
                <Button variant="ghost" size="compact" render={<Link href={repositoryUrl} />} leadingIcon={ArrowLeft}>Retour aux tags</Button>

                <Card className="repository-hero hawse-outlined-card">
                    <CardContent className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
                        <span className="repo-hero-icon"><Box size={22} /></span>
                        <div className="min-w-0 flex-1">
                            <p className="section-kicker">DÉPÔT</p>
                            <h2 className="m-0 break-all font-mono text-base font-semibold">{name}</h2>
                            <p className="m-0 mt-1 break-all text-sm text-muted-foreground">Tag <code>{tag}</code>{manifest.reference !== tag && <> · manifeste <code>{manifest.reference}</code></>}</p>
                        </div>
                        <Badge color={manifest.available ? 'green' : 'gray'}>{manifest.available ? manifest.format : 'Indisponible'}</Badge>
                    </CardContent>
                </Card>

                {!manifest.available ? (
                    <Card className="hawse-outlined-card"><CardContent className="grid justify-items-center gap-2 px-4 py-10 text-center">
                        <Archive size={24} className="text-muted-foreground" />
                        <h2 className="m-0 text-base font-semibold">{manifest.errorKind === 'not_found' ? 'Tag ou manifeste introuvable' : manifest.errorKind === 'access_denied' ? 'Accès refusé par le registre' : manifest.errorKind === 'malformed_manifest' ? 'Réponse du registre invalide' : manifest.errorKind === 'negotiation_failed' ? 'Format non fourni par le registre' : 'Registre indisponible'}</h2>
                        <p className="m-0 max-w-lg text-sm text-muted-foreground">{manifest.errorMessage}</p>
                    </CardContent></Card>
                ) : (
                    <Card className="repository-tags hawse-outlined-card min-w-0">
                        <CardContent className="space-y-5 p-4 sm:p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div><p className="section-kicker">INSPECTEUR DE MANIFESTE</p><h2 className="m-0 text-base font-semibold">Contenu déclaré</h2><p className="m-0 text-sm text-muted-foreground">Les descripteurs et leurs types sont lus tels que fournis par le registre.</p></div>
                                <Badge color="gray">{descriptorCount} descripteur{descriptorCount === 1 ? '' : 's'}</Badge>
                            </div>

                            <p className="m-0 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">La version du schéma et le type MIME décrivent ce manifeste. Ils ne définissent pas la version de l’API du registre; cette page lit les manifestes via l’API HTTP du registre.</p>

                            <dl className="grid gap-3 rounded-lg border border-border p-3 text-sm sm:grid-cols-2">
                                <div><dt className="text-xs text-muted-foreground">Format reconnu</dt><dd className="m-0">{manifest.format}</dd></div>
                                <div><dt className="text-xs text-muted-foreground">Type MIME</dt><dd className="m-0 break-all font-mono text-xs">{manifest.mediaType ?? 'Non déclaré'}</dd></div>
                                <div><dt className="text-xs text-muted-foreground">Version du schéma du manifeste</dt><dd className="m-0">{manifest.schemaVersion ?? 'Non déclarée'}</dd></div>
                                {artifactType && <div><dt className="text-xs text-muted-foreground">Type d’artifact / configuration</dt><dd className="m-0 break-all font-mono text-xs">{artifactType}</dd></div>}
                                {(manifest.imageConfig || manifest.legacyArchitecture) && <div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Système et architecture</dt><dd className="m-0 flex flex-wrap items-center gap-1.5">{manifest.imageConfig?.os != null && <Badge color="gray">{String(manifest.imageConfig.os)}</Badge>}{(manifest.imageConfig?.architecture != null || manifest.legacyArchitecture != null) && <Badge color="gray"><span className="inline-flex items-center gap-1"><Cpu size={13} />{String(manifest.imageConfig?.architecture ?? manifest.legacyArchitecture)}</span></Badge>}{manifest.imageConfig?.variant != null && <Badge color="gray">{String(manifest.imageConfig.variant)}</Badge>}</dd></div>}
                            </dl>

                            {manifest.layersReversed && <p className="m-0 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">Le format Docker schema 1 stocke les couches de la plus récente vers la base. Elles sont présentées ici de la base vers la plus récente.</p>}

                            {manifest.config && <DescriptorList title="Configuration" items={[manifest.config]} repositoryUrl={repositoryUrl} tag={tag} />}
                            {manifest.manifests.length > 0 && <div className="flex items-center gap-2 text-xs text-muted-foreground"><Cpu size={15} /> Chaque ligne peut référencer une plateforme ou un sous-manifeste. Ouvrez son digest pour continuer l’exploration.</div>}
                            {manifest.manifests.length > 0 && <DescriptorList title="Manifestes liés et plateformes" items={manifest.manifests} repositoryUrl={repositoryUrl} tag={tag} openable />}
                            {manifest.layers.length > 0 && <DescriptorList title={manifest.artifactType ? 'Fichiers / contenus de l’artifact' : 'Couches et contenus'} items={manifest.layers} repositoryUrl={repositoryUrl} tag={tag} />}

                            {manifest.subject && <DescriptorList title="Objet associé (subject)" items={[manifest.subject]} repositoryUrl={repositoryUrl} tag={tag} openable />}
                            {manifest.annotations && <section className="space-y-2"><h3 className="m-0 text-sm font-semibold">Annotations</h3><dl className="grid gap-2 rounded-lg border border-border p-3 sm:grid-cols-2">{Object.entries(manifest.annotations).map(([key, value]) => <div key={key} className="min-w-0"><dt className="break-all font-mono text-xs text-muted-foreground">{key}</dt><dd className="m-0 break-all text-sm">{String(value)}</dd></div>)}</dl></section>}
                            {manifest.history.length > 0 && <section className="space-y-2"><div className="flex items-center gap-2"><Layers3 size={16} /><h3 className="m-0 text-sm font-semibold">Historique Docker schema 1</h3></div><ol className="m-0 list-none divide-y divide-border rounded-lg border border-border p-0">{manifest.history.map((entry, index) => <li key={index} className="p-3"><JsonDetails title={`Historique ${index + 1}`} value={entry} /></li>)}</ol></section>}

                            {manifest.layers.length === 0 && manifest.manifests.length === 0 && <p className="m-0 rounded-md border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">Ce manifeste valide ne déclare pas de couches ni de manifestes liés dans les champs connus. Son document complet reste consultable ci-dessous.</p>}
                            {manifest.raw && <JsonDetails title="Manifeste JSON complet" value={manifest.raw} />}
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppShell>
    );
}
