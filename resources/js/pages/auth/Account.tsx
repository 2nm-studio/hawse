import { Link } from '@inertiajs/react';
import { ArrowDownToLine, ArrowUpRight, ArrowUpToLine, Box, Clock3, Fingerprint, GitBranch, Layers3, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardGroup, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type PreviewEvent = { id: string; actor: string; action: string; subject: string; time: string };
const previewEvents: PreviewEvent[] = [
    { id: 'evt-1', actor: 'build-api', action: 'a publié', subject: 'platform/api:2.4.1', time: 'Il y a 8 min' },
    { id: 'evt-2', actor: 'Nadia K.', action: 'a récupéré', subject: 'platform/web:stable', time: 'Il y a 24 min' },
    { id: 'evt-3', actor: 'pipeline-release', action: 'a consulté', subject: 'ml/embeddings:v7', time: 'Il y a 1 h' },
];

export default function Account({ name, can_manage_registry, can_invite }: { name: string; can_manage_registry: boolean; can_invite: boolean }) {
    return (
        <AppShell active="overview" title="Vue d’ensemble" eyebrow="ESPACE DE TRAVAIL" description="Les accès de vos clients au registre, puis les artefacts qu’ils utilisent." name={name}>
            <Card className="overview-priority" aria-label="Priorités du produit"><CardContent>
                <div className="priority-copy"><Badge color="cyan" size="compact">01 · PRIORITÉ PRODUIT</Badge><div><h2>Autoriser les clients du registre</h2><p>Les identités Docker et CI obtiennent un jeton selon les droits définis ici.</p></div></div>
                <Button render={<Link href="/registry/rules" />} trailingIcon={ArrowUpRight}>Gérer les accès</Button>
                <div className="priority-rail"><Badge color="cyan" size="compact"><ShieldCheck size={15} /> Autorisations</Badge><span className="rail-line" /><Badge color="gray" size="compact"><Layers3 size={15} /> Exploration ensuite</Badge></div>
            </CardContent></Card>

            <div className="overview-grid">
                <Card className="overview-section access-overview"><CardContent>
                    <div className="section-title-row"><div><p className="section-kicker">ACCÈS AU REGISTRE</p><h2>Qui peut faire quoi&nbsp;?</h2></div><Button variant="ghost" size="compact" render={<Link href="/registry/rules" />} trailingIcon={ArrowUpRight}>Toutes les règles</Button></div>
                    <CardGroup className="metric-row" columns={2} separated fluidHover>
                        <Card href="/registry/rules" label="Gérer les règles d’accès" className="metric-card"><CardContent><ShieldCheck size={17} /><strong>{can_manage_registry ? 'À définir' : 'Lecture'}</strong><span>Votre niveau d’accès</span></CardContent></Card>
                        <Card href="/invitations" label="Gérer les membres et invitations" className="metric-card"><CardContent><Users size={17} /><strong>{can_invite ? 'Invitations' : 'Membres'}</strong><span>Gérer les personnes</span></CardContent></Card>
                    </CardGroup>
                    <div className="access-shortcuts">
                        <Button variant="secondary" render={<Link href="/registry/rules" />} leadingIcon={ShieldCheck} trailingIcon={ArrowUpRight}><span className="shortcut-label"><strong>Règles d’accès</strong><small>Définir les actions par dépôt</small></span></Button>
                        <Button variant="secondary" render={<Link href="/invitations" />} leadingIcon={Users} trailingIcon={ArrowUpRight}><span className="shortcut-label"><strong>Membres & invitations</strong><small>Inviter et attribuer des droits</small></span></Button>
                    </div>
                </CardContent></Card>
                <Card className="overview-section explore-overview"><CardContent>
                    <div className="section-title-row"><div><p className="section-kicker">EXPLORATION</p><h2>Vos artefacts OCI</h2></div><Button variant="ghost" size="compact" render={<Link href="/repositories" />} trailingIcon={ArrowUpRight}>Ouvrir le catalogue</Button></div>
                    <Card href="/repositories" label="Explorer le registre" className="explore-card"><CardContent><span className="explore-graphic"><Box size={28} strokeWidth={1.4} /><span className="graphic-orbit orbit-one" /><span className="graphic-orbit orbit-two" /></span><span className="explore-copy"><strong>Images, modèles et artefacts</strong><small>Distribution V3 · dépôts accessibles</small><span className="explore-inline">Explorer le registre <ArrowUpRight size={14} /></span></span></CardContent></Card>
                    <div className="artifact-types"><Badge color="gray"><Box size={14} /> Images</Badge><Badge color="gray"><Layers3 size={14} /> Modèles</Badge><Badge color="gray"><GitBranch size={14} /> Referrers OCI</Badge></div>
                </CardContent></Card>
            </div>

            <Card className="overview-section preview-section" id="activity"><CardContent>
                <div className="section-title-row"><div><p className="section-kicker">GOUVERNANCE · APERÇU</p><h2>Activité récente</h2></div><Badge color="cyan">Données de démonstration</Badge></div>
                <p className="section-description">Exemples illustratifs du journal d’activité prévu. Ils ne proviennent pas de votre registre.</p>
                <Table aria-label="Exemples d’activité du registre"><TableHeader><TableRow keepRule><TableHead>Acteur</TableHead><TableHead>Action</TableHead><TableHead>Artefact</TableHead><TableHead>Moment</TableHead></TableRow></TableHeader><TableBody>{previewEvents.map((event, index) => <TableRow key={event.id} index={index}><TableCell><strong>{event.actor}</strong></TableCell><TableCell>{event.action.includes('publié') ? <ArrowUpToLine size={15} /> : <ArrowDownToLine size={15} />} {event.action}</TableCell><TableCell><code>{event.subject}</code></TableCell><TableCell>{event.time}</TableCell></TableRow>)}</TableBody></Table>
            </CardContent></Card>

            <div className="governance-grid">
                <Card className="governance-card" id="machine-access"><CardContent><Fingerprint size={19} /><Badge color="cyan" size="compact">Aperçu</Badge><h3>Accès CI & identités machine</h3><p>Préparer des identités pour les pipelines, avec des droits limités au registre.</p><Badge color="gray">Aucun jeton actif</Badge></CardContent></Card>
                <Card className="governance-card" id="policy-preview"><CardContent><ShieldCheck size={19} /><Badge color="cyan" size="compact">Aperçu</Badge><h3>Tester une règle</h3><p>Vérifier si un client peut lire, publier ou supprimer un artefact.</p><div className="rule-example"><code>build-api</code><span>→</span><code>platform/api</code><Badge color="gray">pull · push</Badge></div></CardContent></Card>
                <Card className="governance-card copilot-preview"><CardContent><Sparkles size={19} /><Badge color="cyan" size="compact">Aperçu</Badge><h3>Copilote & MCP</h3><p>Une interface pour retrouver et comprendre les artefacts du registre.</p><Badge color="gray">Ouvrir depuis la navigation</Badge></CardContent></Card>
            </div>
            <div className="overview-footnote"><Clock3 size={14} /><span>Les éléments portant la mention « Aperçu » sont des exemples de l’expérience prévue.</span></div>
        </AppShell>
    );
}
