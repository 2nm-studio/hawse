import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Archive, Box, Layers3 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type Layer = { mediaType: string; size: number; digest: string };

function formatSize(bytes: number) {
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

export default function Tag({ name, tag, media_type, layers, manifest_available }: {
    name: string;
    tag: string;
    media_type: string | null;
    layers: Layer[];
    manifest_available: boolean;
}) {
    const repositoryUrl = '/repositories/' + name.split('/').map(encodeURIComponent).join('/');
    const totalSize = layers.reduce((total, layer) => total + layer.size, 0);

    return (
        <AppShell active="explore" title={tag} eyebrow="IMAGE OCI" description={name}>
            <Head title={`${tag} — ${name} — Hawse`} />
            <div className="space-y-4">
                <Button variant="ghost" size="compact" render={<Link href={repositoryUrl} />} leadingIcon={ArrowLeft}>Retour aux tags</Button>

                <Card className="repository-hero hawse-outlined-card">
                    <CardContent className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
                        <span className="repo-hero-icon"><Box size={22} /></span>
                        <div className="min-w-0 flex-1">
                            <p className="section-kicker">DÉPÔT OCI</p>
                            <h2 className="m-0 break-all font-mono text-base font-semibold">{name}</h2>
                            <p className="m-0 mt-1 text-sm text-muted-foreground">Tag <code>{tag}</code></p>
                        </div>
                        <Badge color={manifest_available ? 'green' : 'gray'}>{manifest_available ? `${layers.length} couche${layers.length === 1 ? '' : 's'}` : 'Manifeste indisponible'}</Badge>
                    </CardContent>
                </Card>

                {!manifest_available ? (
                    <Card className="hawse-outlined-card"><CardContent className="grid justify-items-center gap-2 px-4 py-10 text-center">
                        <Archive size={24} className="text-muted-foreground" />
                        <h2 className="m-0 text-base font-semibold">Impossible d’explorer ce manifeste</h2>
                        <p className="m-0 max-w-lg text-sm text-muted-foreground">Le tag n’est pas disponible ou son format de manifeste n’est pas pris en charge. Vérifiez le tag ou choisissez une autre image.</p>
                    </CardContent></Card>
                ) : (
                    <Card className="repository-tags hawse-outlined-card min-w-0">
                        <CardContent className="space-y-4 p-4 sm:p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div><p className="section-kicker">CONTENU DE L’IMAGE</p><h2 className="m-0 text-base font-semibold">Couches de l’image</h2><p className="m-0 text-sm text-muted-foreground">Présentées dans l’ordre du manifeste, de la base vers la dernière couche.</p></div>
                                <Badge color="gray">{formatSize(totalSize)} au total</Badge>
                            </div>
                            {media_type && <p className="m-0 break-all font-mono text-xs text-muted-foreground">{media_type}</p>}
                            {layers.length ? <ol className="m-0 list-none divide-y divide-border p-0" aria-label={`Couches de ${name}:${tag}`}>
                                {layers.map((layer, index) => <li key={layer.digest} className="flex min-w-0 flex-wrap items-center gap-3 py-3 first:pt-1 last:pb-1">
                                    <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"><Layers3 size={17} /></span>
                                    <div className="min-w-0 flex-1"><p className="m-0 text-sm font-semibold">Couche {index + 1}</p><code className="block break-all text-xs text-muted-foreground">{layer.digest}</code><p className="m-0 mt-1 break-all font-mono text-xs text-muted-foreground">{layer.mediaType}</p></div>
                                    <Badge color="gray">{formatSize(layer.size)}</Badge>
                                </li>)}
                            </ol> : <div className="grid justify-items-center gap-2 rounded-lg border border-dashed border-border px-4 py-8 text-center"><Layers3 size={21} className="text-muted-foreground" /><h3 className="m-0 text-sm font-semibold">Aucune couche dans ce manifeste</h3><p className="m-0 max-w-md text-sm text-muted-foreground">Ce manifeste pris en charge ne contient pas de couches à afficher.</p></div>}
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppShell>
    );
}
