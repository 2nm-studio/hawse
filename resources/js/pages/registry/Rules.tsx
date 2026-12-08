import { Form, Link } from '@inertiajs/react';
import { ArrowUpRight, Plus, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';

type User = { id: number; name: string; email: string };
type Rule = { id: number; user_id: number; name_pattern: string; actions: string };

export default function Rules({ rules, users }: { rules: Rule[]; users: User[] }) {
    return (
        <AppShell active="access-rules" title="Règles d’accès" eyebrow="ACCÈS AU REGISTRE" description="Définissez les opérations accordées aux utilisateurs sur les dépôts OCI.">
            <div className="rules-layout">
                <Card className="rules-form-card"><CardContent>
                    <div className="rules-card-heading"><span className="rules-heading-icon"><Plus size={17} /></span><div><h2>Nouvelle règle</h2><p>Associez une identité aux dépôts et actions dont elle a besoin.</p></div></div>
                    <Form action="/registry/rules" method="post">
                        {({ processing, errors }) => (
                            <FieldGroup className="rules-form-grid">
                                <Field><FieldLabel htmlFor="user_id">Utilisateur</FieldLabel>
                                    <Select name="user_id" required defaultValue={users[0]?.id.toString() ?? ''}>
                                        <SelectTrigger id="user_id" placeholder="Choisir un utilisateur" />
                                        <SelectContent>{users.map((user, index) => <SelectItem key={user.id} index={index} value={user.id.toString()}>{user.name} — {user.email}</SelectItem>)}</SelectContent>
                                    </Select>
                                    {errors.user_id && <FieldError>{errors.user_id}</FieldError>}
                                </Field>
                                <Field><FieldLabel htmlFor="name_pattern">Dépôt ou motif</FieldLabel><Input id="name_pattern" name="name_pattern" placeholder="equipe/*" required />
                                    <FieldDescription>Utilisez * pour couvrir plusieurs dépôts d’un même espace.</FieldDescription>
                                    {errors.name_pattern && <FieldError>{errors.name_pattern}</FieldError>}
                                </Field>
                                <Field><FieldLabel htmlFor="actions">Actions accordées</FieldLabel>
                                    <Select name="actions" required defaultValue="pull">
                                        <SelectTrigger id="actions" placeholder="Choisir les actions" />
                                        <SelectContent>
                                            <SelectItem index={0} value="pull">Lire (pull)</SelectItem>
                                            <SelectItem index={1} value="pull,push">Lire et publier</SelectItem>
                                            <SelectItem index={2} value="pull,push,delete">Lire, publier et supprimer</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                                <Button type="submit" disabled={processing} leadingIcon={Plus}>{processing ? 'Ajout…' : 'Ajouter cette règle'}</Button>
                            </FieldGroup>
                        )}
                    </Form>
                </CardContent></Card>
                <Card className="rules-list-card"><CardContent>
                    <div className="rules-list-heading"><div><p className="section-kicker">POLITIQUE DU REGISTRE</p><h2>Règles actives</h2></div><Badge color="gray">{rules.length} règle{rules.length === 1 ? '' : 's'}</Badge></div>
                    {rules.length === 0 ? <div className="rules-empty"><ShieldCheck size={23} /><h3>Aucune règle d’accès</h3><p>Ajoutez une règle pour autoriser des utilisateurs auprès des clients Docker et CI.</p></div> : <div className="rules-list">{rules.map((rule) => <Card className="rule-row" key={rule.id}><CardContent><span className="rule-avatar"><ShieldCheck size={16} /></span><div className="rule-details"><strong>{users.find((user) => user.id === rule.user_id)?.name ?? `Utilisateur ${rule.user_id}`}</strong><small>{users.find((user) => user.id === rule.user_id)?.email ?? 'Utilisateur'}</small><code>{rule.name_pattern}</code></div><div className="rule-actions"><Badge color="cyan" size="compact">{rule.actions}</Badge><Form action={`/registry/rules/${rule.id}`} method="delete">{({ processing }) => <Button variant="ghost" size="compact" disabled={processing} type="submit">Supprimer</Button>}</Form></div></CardContent></Card>)}</div>}
                    <Button variant="secondary" className="rules-explainer" render={<Link href="/account#policy-preview" />} trailingIcon={ArrowUpRight}>
                        <span><strong>Comment ces règles sont-elles utilisées&nbsp;?</strong><small>Hawse présente au registre une autorisation pour chaque demande de jeton.</small></span>
                    </Button>
                </CardContent></Card>
            </div>
        </AppShell>
    );
}
