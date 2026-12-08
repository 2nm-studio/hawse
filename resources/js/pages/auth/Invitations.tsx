import { Form, Link } from '@inertiajs/react';
import { ArrowUpRight, MailPlus, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';

type Invitation = { id: number; email: string; accepted_at: string | null; expires_at: string };

export default function Invitations({ invitations }: { invitations: Invitation[] }) {
    const pending = invitations.filter((invitation) => !invitation.accepted_at).length;
    return (
        <AppShell active="access-members" title="Membres & invitations" eyebrow="ACCÈS AU REGISTRE" description="Invitez les personnes qui administrent ou utilisent le registre avec vous.">
            <Card className="invitation-summary"><CardContent><span className="invitation-summary-icon"><Users size={19} /></span><div><strong>{invitations.length} invitation{invitations.length === 1 ? '' : 's'} envoyée{invitations.length === 1 ? '' : 's'}</strong><small>{pending} en attente de réponse · Un lien reste valide sept jours.</small></div><Badge color={pending ? 'amber' : 'gray'}>{pending} en attente</Badge></CardContent></Card>
            <div className="invitation-layout">
                <Card className="invite-form-card"><CardContent>
                    <div className="rules-card-heading"><span className="rules-heading-icon"><MailPlus size={17} /></span><div><h2>Inviter une personne</h2><p>Elle recevra un lien pour créer son compte Hawse.</p></div></div>
                    <Form action="/invitations" method="post">{({ errors, processing }) => (
                        <FieldGroup className="invite-form-grid">
                            <Field><FieldLabel htmlFor="email">Adresse e-mail</FieldLabel><Input id="email" name="email" type="email" autoComplete="email" placeholder="nom@exemple.com" required />
                                {errors.email && <FieldError>{errors.email}</FieldError>}
                            </Field>
                            <Field><FieldLabel htmlFor="permissions">Droit initial</FieldLabel>
                                <Select name="permissions" defaultValue="">
                                    <SelectTrigger id="permissions" placeholder="Accès standard" />
                                    <SelectContent><SelectItem index={0} value="manage.registry_rules">Gérer les règles d’accès</SelectItem><SelectItem index={1} value="invite.users">Inviter des personnes</SelectItem></SelectContent>
                                </Select>
                                <FieldDescription>Les droits peuvent être limités à une action utile.</FieldDescription>
                            </Field>
                            <Button type="submit" disabled={processing} leadingIcon={MailPlus}>{processing ? 'Envoi…' : 'Envoyer l’invitation'}</Button>
                        </FieldGroup>
                    )}</Form>
                    <p className="invite-security-note"><span /> Les comptes invités doivent vérifier leur adresse e-mail avant la première connexion.</p>
                </CardContent></Card>
                <Card className="invitation-list-card"><CardContent>
                    <div className="rules-list-heading"><div><p className="section-kicker">ACCÈS DES PERSONNES</p><h2>Invitations récentes</h2></div></div>
                    {invitations.length === 0 ? <div className="rules-empty"><Users size={23} /><h3>Vous êtes le seul membre pour l’instant</h3><p>Invitez une personne pour déléguer des droits d’accès au registre.</p></div> : <div className="invitation-list">{invitations.map((invitation) => <Card key={invitation.id} className="invitation-row"><CardContent><span className="invitation-avatar">{invitation.email.charAt(0).toUpperCase()}</span><div className="invitation-details"><strong>{invitation.email}</strong><small>{invitation.accepted_at ? 'Le compte a été créé' : `Expire le ${new Date(invitation.expires_at).toLocaleDateString('fr-FR')}`}</small></div><Badge color={invitation.accepted_at ? 'green' : 'amber'} size="compact">{invitation.accepted_at ? 'Acceptée' : 'En attente'}</Badge>{!invitation.accepted_at && <Form action={`/invitation-revocations/${invitation.id}`} method="delete">{({ processing }) => <Button type="submit" size="compact" variant="ghost" disabled={processing}>Révoquer</Button>}</Form>}</CardContent></Card>)}</div>}
                    <Button variant="secondary" className="rules-explainer" render={<Link href="/registry/rules" />} trailingIcon={ArrowUpRight}>
                        <span><strong>Les rôles regroupent des permissions</strong><small>Les accès sont vérifiés par action sur chaque ressource.</small></span>
                    </Button>
                </CardContent></Card>
            </div>
        </AppShell>
    );
}
