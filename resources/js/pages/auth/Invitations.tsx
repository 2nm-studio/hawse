import { Form, Link } from '@inertiajs/react';
import { ArrowUpRight, MailPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Member = { id: number; name: string; email: string; email_verified_at: string | null };
type Invitation = { id: number; email: string; accepted_at: string | null; expires_at: string };

export default function Invitations({ members, invitations, can_invite }: { members: Member[]; invitations: Invitation[]; can_invite: boolean }) {
    const [inviteOpen, setInviteOpen] = useState(false);
    const pending = invitations.filter((invitation) => !invitation.accepted_at).length;

    return (
        <AppShell active="access-members" title="Membres" eyebrow="ACCÈS AU REGISTRE" description="Les personnes qui administrent ou utilisent le registre avec vous.">
            <div className="members-page min-w-0 w-full">
                <Card className="members-list-card hawse-outlined-card">
                    <CardContent className="rules-list-body">
                        <div className="rules-list-heading flex-col items-stretch sm:flex-row sm:items-center">
                            <div>
                                <p className="section-kicker">ÉQUIPE</p>
                                <h2>Membres actifs</h2>
                            </div>
                            <div className="rules-list-toolbar">
                                <Badge color="gray">{members.length} membre{members.length === 1 ? '' : 's'}</Badge>
                                {can_invite && <Button type="button" leadingIcon={MailPlus} onClick={() => setInviteOpen(true)}>Inviter une personne</Button>}
                            </div>
                        </div>
                        {members.length === 0 ? (
                            <div className="rules-empty">
                                <Users size={23} />
                                <h3>Aucun membre enregistré</h3>
                                <p>Invitez une personne pour constituer votre équipe sur Hawse.</p>
                            </div>
                        ) : (
                            <div className="min-w-0 w-full overflow-x-auto">
                                <Table aria-label="Membres actifs" className="min-w-[32rem]">
                                    <TableHeader>
                                        <TableRow keepRule>
                                            <TableHead>Nom</TableHead>
                                            <TableHead>E-mail</TableHead>
                                            <TableHead>Statut</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {members.map((member, index) => (
                                            <TableRow key={member.id} index={index}>
                                                <TableCell>
                                                    <div className="flex min-w-0 items-center gap-2.5">
                                                        <span className="invitation-avatar" aria-hidden>{member.name.charAt(0).toUpperCase()}</span>
                                                        <strong className="truncate">{member.name}</strong>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="max-w-[14rem] truncate">{member.email}</TableCell>
                                                <TableCell>
                                                    <Badge color={member.email_verified_at ? 'green' : 'amber'} size="compact">
                                                        {member.email_verified_at ? 'Compte vérifié' : 'Vérification en attente'}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {can_invite && <Card className="members-list-card hawse-outlined-card">
                    <CardContent className="rules-list-body">
                        <div className="rules-list-heading flex-col items-stretch sm:flex-row sm:items-center">
                            <div>
                                <p className="section-kicker">ACCÈS EN COURS</p>
                                <h2>Invitations</h2>
                            </div>
                            <Badge color={pending ? 'amber' : 'gray'}>{pending} en attente</Badge>
                        </div>
                        {invitations.length === 0 ? (
                            <div className="rules-empty">
                                <MailPlus size={23} />
                                <h3>Aucune invitation envoyée</h3>
                                <p>Les liens d’invitation restent valides sept jours.</p>
                                <Button type="button" variant="secondary" leadingIcon={MailPlus} onClick={() => setInviteOpen(true)}>Inviter une personne</Button>
                            </div>
                        ) : (
                            <div className="min-w-0 w-full overflow-x-auto">
                                <Table aria-label="Invitations" className="min-w-[36rem]">
                                    <TableHeader>
                                        <TableRow keepRule>
                                            <TableHead>Destinataire</TableHead>
                                            <TableHead>Échéance</TableHead>
                                            <TableHead>Statut</TableHead>
                                            <TableHead className="text-right">Gestion</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {invitations.map((invitation, index) => (
                                            <TableRow key={invitation.id} index={index}>
                                                <TableCell>
                                                    <div className="flex min-w-0 items-center gap-2.5">
                                                        <span className="invitation-avatar" aria-hidden>{invitation.email.charAt(0).toUpperCase()}</span>
                                                        <div className="rule-user min-w-0">
                                                            <strong className="block truncate">{invitation.email}</strong>
                                                            <small className="block truncate text-muted-foreground">
                                                                {invitation.accepted_at ? 'Compte créé' : 'Invitation envoyée'}
                                                            </small>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>{invitation.accepted_at ? '—' : new Date(invitation.expires_at).toLocaleDateString('fr-FR')}</TableCell>
                                                <TableCell>
                                                    <Badge color={invitation.accepted_at ? 'green' : 'amber'} size="compact">
                                                        {invitation.accepted_at ? 'Acceptée' : 'En attente'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {!invitation.accepted_at ? (
                                                        <Form action={`/invitation-revocations/${invitation.id}`} method="delete">
                                                            {({ processing }) => (
                                                                <Button type="submit" size="compact" variant="ghost" disabled={processing}>Révoquer</Button>
                                                            )}
                                                        </Form>
                                                    ) : (
                                                        <span className="text-muted-foreground">—</span>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                        <Link href="/registry/rules" className="hawse-action-row rules-explainer-row">
                            <span className="hawse-action-row-icon" aria-hidden><Users size={18} /></span>
                            <span className="hawse-action-row-copy">
                                <strong>Les rôles regroupent des permissions</strong>
                                <small>Les accès sont vérifiés par action sur chaque ressource.</small>
                            </span>
                            <ArrowUpRight size={16} className="hawse-action-row-chevron" aria-hidden />
                        </Link>
                    </CardContent>
                </Card>}
            </div>

            <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
                <DialogContent className="rules-create-dialog">
                    <DialogHeader>
                        <DialogTitle>Inviter une personne</DialogTitle>
                        <DialogDescription>Elle recevra un lien pour créer son compte Hawse.</DialogDescription>
                    </DialogHeader>
                    <Form action="/invitations" method="post" onSuccess={() => setInviteOpen(false)}>
                        {({ errors, processing }) => (
                            <>
                                <FieldGroup className="rules-form-grid">
                                    <Field className="rules-form-field">
                                        <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
                                        <Input id="email" className="rules-field-input" name="email" type="email" autoComplete="email" placeholder="nom@exemple.com" required />
                                        {errors.email && <FieldError>{errors.email}</FieldError>}
                                    </Field>
                                    <Field className="rules-form-field">
                                        <FieldLabel htmlFor="permissions">Droit initial</FieldLabel>
                                        <Select name="permissions" defaultValue="">
                                            <SelectTrigger id="permissions" className="rules-field-select" placeholder="Accès standard" />
                                            <SelectContent>
                                                <SelectItem index={0} value="manage.registry_rules">Gérer les règles d’accès</SelectItem>
                                                <SelectItem index={1} value="invite.users">Inviter des personnes</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FieldDescription>Les droits peuvent être limités à une action utile.</FieldDescription>
                                    </Field>
                                </FieldGroup>
                                <p className="invite-security-note"><span /> Les comptes invités doivent vérifier leur adresse e-mail avant la première connexion.</p>
                                <DialogFooter>
                                    <Button type="button" variant="ghost" onClick={() => setInviteOpen(false)}>Annuler</Button>
                                    <Button type="submit" disabled={processing} leadingIcon={MailPlus}>{processing ? 'Envoi…' : 'Envoyer l’invitation'}</Button>
                                </DialogFooter>
                            </>
                        )}
                    </Form>
                </DialogContent>
            </Dialog>
        </AppShell>
    );
}
