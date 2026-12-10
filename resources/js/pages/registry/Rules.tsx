import { Form, Link } from '@inertiajs/react';
import { ArrowUpRight, Plus, ShieldCheck } from 'lucide-react';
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
import { RegistryRightsBadges } from '@/lib/registry-rights';

type User = { id: number; name: string; email: string };
type Rule = { id: number; user_id: number; name_pattern: string; actions: string };

export default function Rules({ rules, users }: { rules: Rule[]; users: User[] }) {
    const [createOpen, setCreateOpen] = useState(false);

    return (
        <AppShell active="access-rules" title="Règles d’accès" eyebrow="ACCÈS AU REGISTRE" description="Définissez les opérations accordées aux utilisateurs sur les dépôts OCI.">
            <div className="rules-page min-w-0 w-full">
                <Card className="rules-list-card hawse-outlined-card">
                    <CardContent className="rules-list-body">
                        <div className="rules-list-heading flex-col items-stretch sm:flex-row sm:items-center">
                            <div>
                                <p className="section-kicker">POLITIQUE DU REGISTRE</p>
                                <h2>Règles actives</h2>
                            </div>
                            <div className="rules-list-toolbar">
                                <Badge color="gray">{rules.length} règle{rules.length === 1 ? '' : 's'}</Badge>
                                <Button type="button" leadingIcon={Plus} onClick={() => setCreateOpen(true)}>Nouvelle règle</Button>
                            </div>
                        </div>
                        {rules.length === 0 ? (
                            <div className="rules-empty">
                                <ShieldCheck size={23} />
                                <h3>Aucune règle d’accès</h3>
                                <p>Ajoutez une règle pour autoriser des utilisateurs auprès des clients Docker et CI.</p>
                                <Button type="button" variant="secondary" leadingIcon={Plus} onClick={() => setCreateOpen(true)}>Nouvelle règle</Button>
                            </div>
                        ) : (
                            <div className="min-w-0 w-full overflow-x-auto">
                                <Table aria-label="Règles actives" className="min-w-[40rem]">
                                    <TableHeader>
                                        <TableRow keepRule>
                                            <TableHead>Utilisateur</TableHead>
                                            <TableHead className="text-center">Dépôt / motif</TableHead>
                                            <TableHead className="text-center">Droits sur le registre</TableHead>
                                            <TableHead className="text-right">Gestion</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {rules.map((rule, index) => {
                                            const user = users.find((u) => u.id === rule.user_id);
                                            const isRepository = !/[?*\[\]{}]/.test(rule.name_pattern);
                                            const repositoryHref = isRepository
                                                ? '/repositories/' + rule.name_pattern.split('/').map(encodeURIComponent).join('/')
                                                : undefined;
                                            return (
                                                <TableRow key={rule.id} index={index}>
                                                    <TableCell>
                                                        <div className="flex min-w-0 items-center gap-2.5">
                                                            <span className="rule-avatar" aria-hidden><ShieldCheck size={16} /></span>
                                                            <div className="rule-user min-w-0">
                                                                <strong className="block truncate">{user?.name ?? `Utilisateur ${rule.user_id}`}</strong>
                                                                <small className="block truncate text-muted-foreground">{user?.email ?? 'Utilisateur'}</small>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <code className="rule-pattern-value inline-block max-w-[14rem] truncate" title={rule.name_pattern}>{repositoryHref ? <Link href={repositoryHref} aria-label={'Ouvrir le dépôt ' + rule.name_pattern} className="underline decoration-dotted underline-offset-2">{rule.name_pattern}</Link> : rule.name_pattern}</code>
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <RegistryRightsBadges actions={rule.actions} />
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Form action={`/registry/rules/${rule.id}`} method="delete">
                                                            {({ processing }) => (
                                                                <Button variant="ghost" size="compact" disabled={processing} type="submit">Supprimer</Button>
                                                            )}
                                                        </Form>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                        <Link href="/account#policy-preview" className="hawse-action-row rules-explainer-row">
                            <span className="hawse-action-row-icon" aria-hidden><ShieldCheck size={18} /></span>
                            <span className="hawse-action-row-copy">
                                <strong>Comment ces règles sont-elles utilisées&nbsp;?</strong>
                                <small>Hawse présente au registre une autorisation pour chaque demande de jeton.</small>
                            </span>
                            <ArrowUpRight size={16} className="hawse-action-row-chevron" aria-hidden />
                        </Link>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="rules-create-dialog">
                    <DialogHeader>
                        <DialogTitle>Nouvelle règle</DialogTitle>
                        <DialogDescription>Associez une identité aux dépôts et aux droits dont elle a besoin sur le registre.</DialogDescription>
                    </DialogHeader>
                    <Form action="/registry/rules" method="post" onSuccess={() => setCreateOpen(false)}>
                        {({ processing, errors }) => (
                            <>
                                <FieldGroup className="rules-form-grid">
                                    <Field className="rules-form-field">
                                        <FieldLabel htmlFor="user_id">Utilisateur</FieldLabel>
                                        <Select name="user_id" required defaultValue="">
                                            <SelectTrigger id="user_id" className="rules-field-select" placeholder="Choisir un utilisateur" />
                                            <SelectContent>
                                                {users.map((user, userIndex) => (
                                                    <SelectItem key={user.id} index={userIndex} value={user.id.toString()}>
                                                        {`${user.name} — ${user.email}`}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.user_id && <FieldError>{errors.user_id}</FieldError>}
                                    </Field>
                                    <Field className="rules-form-field">
                                        <FieldLabel htmlFor="name_pattern">Dépôt ou motif</FieldLabel>
                                        <Input id="name_pattern" className="rules-field-input" name="name_pattern" placeholder="equipe/*" required />
                                        <FieldDescription>Utilisez * pour couvrir plusieurs dépôts d’un même espace.</FieldDescription>
                                        {errors.name_pattern && <FieldError>{errors.name_pattern}</FieldError>}
                                    </Field>
                                    <Field className="rules-form-field">
                                        <FieldLabel htmlFor="actions">Droits sur le registre</FieldLabel>
                                        <Select name="actions" required defaultValue="pull">
                                            <SelectTrigger id="actions" className="rules-field-select" placeholder="Choisir les droits" />
                                            <SelectContent>
                                                <SelectItem index={0} value="pull">Lire (pull)</SelectItem>
                                                <SelectItem index={1} value="pull,push">Lire et publier</SelectItem>
                                                <SelectItem index={2} value="pull,push,delete">Lire, publier et supprimer</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                </FieldGroup>
                                <DialogFooter>
                                    <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>Annuler</Button>
                                    <Button type="submit" disabled={processing} leadingIcon={Plus}>{processing ? 'Ajout…' : 'Ajouter cette règle'}</Button>
                                </DialogFooter>
                            </>
                        )}
                    </Form>
                </DialogContent>
            </Dialog>
        </AppShell>
    );
}
