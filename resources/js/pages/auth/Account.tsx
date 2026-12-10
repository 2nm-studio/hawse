import { Form, Link } from '@inertiajs/react';
import { ArrowDownToLine, ArrowUpRight, ArrowUpToLine, Box, Clock3, Fingerprint, GitBranch, Layers3, ShieldCheck, Sparkles, Users, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardGroup } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type PreviewEvent = { id: string; actor: string; action: string; subject: string; time: string };
const previewEvents: PreviewEvent[] = [
    { id: 'evt-1', actor: 'build-api', action: 'a publié', subject: 'platform/api:2.4.1', time: 'Il y a 8 min' },
    { id: 'evt-2', actor: 'Nadia K.', action: 'a récupéré', subject: 'platform/web:stable', time: 'Il y a 24 min' },
    { id: 'evt-3', actor: 'pipeline-release', action: 'a consulté', subject: 'ml/embeddings:v7', time: 'Il y a 1 h' },
];

export default function Account({ name, username, can_manage_registry, can_invite }: { name: string; username: string; can_manage_registry: boolean; can_invite: boolean }) {
    return (
        <AppShell active="overview" title="Compte" eyebrow="ESPACE DE TRAVAIL" description="Les accès de vos clients au registre, puis les artefacts qu’ils utilisent." name={name}>
            <div className="@container/overview overview-page min-w-0 w-full">
                <Card className="overview-section hawse-outlined-card" aria-label="Identifiant de connexion">
                    <CardContent>
                        <div className="section-title-row">
                            <div>
                                <p className="section-kicker">Votre compte</p>
                                <h2>Identifiant de connexion</h2>
                            </div>
                            <Badge color="cyan" size="compact">Nom d’utilisateur</Badge>
                        </div>
                        <p className="section-description">Connectez-vous avec ce nom et votre mot de passe. Votre adresse e-mail reste inchangée.</p>
                        <Form action="/account/username" method="put">
                            {({ errors, processing }) => (
                                <FieldGroup>
                                    <Field>
                                        <FieldLabel htmlFor="username">Nom d’utilisateur</FieldLabel>
                                        <Input id="username" name="username" autoComplete="username" defaultValue={username} maxLength={64} required />
                                        {errors.username && <FieldError>{errors.username}</FieldError>}
                                    </Field>
                                    <Button disabled={processing} type="submit">{processing ? 'Enregistrement…' : 'Enregistrer le nom'}</Button>
                                </FieldGroup>
                            )}
                        </Form>
                    </CardContent>
                </Card>

                <Card className="overview-priority hawse-outlined-card" aria-label="Priorités du produit">
                    <CardContent className="overview-priority-body">
                        <div className="overview-priority-hero">
                            <span className="overview-priority-mark" aria-hidden><ShieldCheck size={22} strokeWidth={1.5} /></span>
                            <div className="overview-priority-copy">
                                <Badge color="cyan" size="compact">01 · Priorité produit</Badge>
                                <h2>Autoriser les clients du registre</h2>
                                <p>Les identités Docker et CI obtiennent un jeton selon les droits définis ici.</p>
                            </div>
                            <Button className="overview-priority-cta" render={<Link href="/registry/rules" />} trailingIcon={ArrowUpRight}>
                                Gérer les accès
                            </Button>
                        </div>
                        <div className="overview-priority-pathway" role="note" aria-label="Parcours produit Hawse">
                            <span className="priority-step"><ShieldCheck size={14} aria-hidden /> Autorisations</span>
                            <span className="priority-step-sep" aria-hidden>→</span>
                            <span className="priority-step priority-step-muted"><Layers3 size={14} aria-hidden /> Exploration ensuite</span>
                        </div>
                    </CardContent>
                </Card>

                <div className="overview-grid grid grid-cols-1 gap-6 @min-[40rem]/overview:grid-cols-2">
                    <Card className="overview-section hawse-outlined-card">
                        <CardContent>
                            <div className="section-title-row">
                                <div>
                                    <p className="section-kicker">Accès au registre</p>
                                    <h2>Qui peut faire quoi&nbsp;?</h2>
                                </div>
                                <Button variant="ghost" size="compact" render={<Link href="/registry/rules" />} trailingIcon={ArrowUpRight}>Toutes les règles</Button>
                            </div>
                            <CardGroup className="metric-row overview-metric-row" columns={2} separated border="outlined" fluidHover>
                                <Card href="/registry/rules" label="Gérer les règles d’accès" className="metric-card">
                                    <CardContent>
                                        <span className="metric-card-icon"><ShieldCheck size={18} /></span>
                                        <div className="metric-card-text">
                                            <strong>{can_manage_registry ? 'À définir' : 'Lecture'}</strong>
                                            <span>Votre niveau d’accès</span>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card href="/invitations" label="Gérer les membres" className="metric-card">
                                    <CardContent>
                                        <span className="metric-card-icon"><Users size={18} /></span>
                                        <div className="metric-card-text">
                                            <strong>{can_invite ? 'Invitations' : 'Membres'}</strong>
                                            <span>Gérer les personnes</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            </CardGroup>
                            <div className="access-shortcuts">
                                <ActionRow href="/registry/rules" icon={ShieldCheck} title="Règles d’accès" detail="Définir les actions par dépôt" />
                                <ActionRow href="/invitations" icon={Users} title="Membres" detail="Inviter et attribuer des droits" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="overview-section hawse-outlined-card">
                        <CardContent>
                            <div className="section-title-row">
                                <div>
                                    <p className="section-kicker">Exploration</p>
                                    <h2>Vos artefacts OCI</h2>
                                </div>
                                <Button variant="ghost" size="compact" render={<Link href="/repositories" />} trailingIcon={ArrowUpRight}>Ouvrir le catalogue</Button>
                            </div>
                            <Card href="/repositories" label="Explorer le registre" className="explore-card hawse-outlined-card">
                                <CardContent>
                                    <span className="explore-graphic">
                                        <Box size={28} strokeWidth={1.4} />
                                        <span className="graphic-orbit orbit-one" />
                                        <span className="graphic-orbit orbit-two" />
                                    </span>
                                    <div className="explore-copy">
                                        <strong>Images, modèles et artefacts</strong>
                                        <small>Distribution V3 · dépôts accessibles</small>
                                        <span className="explore-inline">Explorer le registre <ArrowUpRight size={14} /></span>
                                    </div>
                                </CardContent>
                            </Card>
                            <div className="artifact-types" role="list">
                                <span className="artifact-type-chip" role="listitem"><Box size={14} aria-hidden /><span>Images</span></span>
                                <span className="artifact-type-chip" role="listitem"><Layers3 size={14} aria-hidden /><span>Modèles</span></span>
                                <span className="artifact-type-chip" role="listitem"><GitBranch size={14} aria-hidden /><span>Referrers OCI</span></span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card className="overview-section hawse-outlined-card" id="activity">
                    <CardContent>
                        <div className="section-title-row">
                            <div>
                                <p className="section-kicker">Gouvernance · Aperçu</p>
                                <h2>Activité récente</h2>
                            </div>
                            <Badge color="cyan">Données de démonstration</Badge>
                        </div>
                        <p className="section-description">Exemples illustratifs du journal d’activité prévu. Ils ne proviennent pas de votre registre.</p>
                        <div className="min-w-0 w-full overflow-x-auto">
                            <Table aria-label="Exemples d’activité du registre" className="min-w-[36rem]">
                                <TableHeader>
                                    <TableRow keepRule>
                                        <TableHead>Acteur</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Artefact</TableHead>
                                        <TableHead>Moment</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {previewEvents.map((event, index) => (
                                        <TableRow key={event.id} index={index}>
                                            <TableCell><strong>{event.actor}</strong></TableCell>
                                            <TableCell>
                                                <span className="hawse-inline-with-icon">
                                                    {event.action.includes('publié') ? <ArrowUpToLine size={15} aria-hidden /> : <ArrowDownToLine size={15} aria-hidden />}
                                                    <span>{event.action}</span>
                                                </span>
                                            </TableCell>
                                            <TableCell><code>{event.subject}</code></TableCell>
                                            <TableCell>{event.time}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                <div className="governance-grid grid grid-cols-1 gap-4 @min-[28rem]/overview:grid-cols-2 @min-[52rem]/overview:grid-cols-3">
                    <GovernancePreviewCard id="machine-access" icon={Fingerprint} title="Accès CI & identités machine" description="Préparer des identités pour les pipelines, avec des droits limités au registre." footer={<Badge color="gray">Aucun jeton actif</Badge>} />
                    <GovernancePreviewCard id="policy-preview" icon={ShieldCheck} title="Tester une règle" description="Vérifier si un client peut lire, publier ou supprimer un artefact." footer={<div className="rule-example"><code>build-api</code><span>→</span><code>platform/api</code><Badge color="gray">pull · push</Badge></div>} />
                    <GovernancePreviewCard id="copilot-preview" icon={Sparkles} title="Copilote & MCP" description="Une interface pour retrouver et comprendre les artefacts du registre." footer={<Badge color="gray">Ouvrir depuis la navigation</Badge>} />
                </div>

                <p className="overview-footnote"><Clock3 size={14} /><span>Les éléments portant la mention « Aperçu » sont des exemples de l’expérience prévue.</span></p>
            </div>
        </AppShell>
    );
}

function ActionRow({ href, icon: Icon, title, detail }: { href: string; icon: LucideIcon; title: string; detail: string }) {
    return (
        <Link href={href} className="hawse-action-row">
            <span className="hawse-action-row-icon" aria-hidden><Icon size={18} /></span>
            <span className="hawse-action-row-copy">
                <strong>{title}</strong>
                <small>{detail}</small>
            </span>
            <ArrowUpRight size={16} className="hawse-action-row-chevron" aria-hidden />
        </Link>
    );
}

function GovernancePreviewCard({ id, icon: Icon, title, description, footer }: {
    id: string; icon: LucideIcon; title: string; description: string; footer: ReactNode;
}) {
    return (
        <Card className="governance-card hawse-outlined-card" id={id}>
            <CardContent>
                <div className="governance-card-head">
                    <span className="governance-card-icon"><Icon size={20} /></span>
                    <Badge color="cyan" size="compact">Aperçu</Badge>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                {footer}
            </CardContent>
        </Card>
    );
}
