import { Form, Head, Link, router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Box, Check, Copy, Layers3, Plus, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Tabs, TabsItem, TabsPanel } from '@/components/ui/tabs';
import { spring } from '@/lib/springs';

type Member = { id: number; name: string; email: string };
type MemberAccess = Member & { actions: string[]; direct_rule_id: number | null; direct_actions: string[] };

const rights = [
    { key: 'pull', label: 'Télécharger', description: 'Lire les images et les tags.' },
    { key: 'push', label: 'Publier', description: 'Envoyer des images et de nouvelles versions.' },
    { key: 'delete', label: 'Supprimer', description: 'Effacer des références du registre.' },
] as const;

function Rights({ actions }: { actions: string[] }) {
    return <div className="flex flex-wrap gap-1.5">{rights.filter((right) => actions.includes(right.key)).map((right) => <Badge key={right.key} color="cyan" size="compact">{right.label}</Badge>)}</div>;
}

export default function Repository({
    name,
    tags,
    can_manage_access,
    can_view_tags,
    own_actions,
    members,
    users_with_access,
}: {
    name: string;
    tags: string[];
    can_manage_access: boolean;
    can_view_tags: boolean;
    own_actions: string[];
    members: Member[];
    users_with_access: MemberAccess[];
}) {
    const [copyState, setCopyState] = useState<'success' | 'error' | null>(null);
    const [tagSearch, setTagSearch] = useState('');
    const [selectedTab, setSelectedTab] = useState(0);
    const [assignmentOpen, setAssignmentOpen] = useState(false);
    const [targetUserId, setTargetUserId] = useState('');
    const [editingRuleId, setEditingRuleId] = useState<number | null>(null);
    const [selectedRights, setSelectedRights] = useState<string[]>([]);
    const activeUserIds = new Set(users_with_access.map((member) => member.id));
    const availableMembers = members.filter((member) => member.id.toString() === targetUserId || !activeUserIds.has(member.id));
    const visibleTags = useMemo(() => tags.filter((tag) => tag.toLowerCase().includes(tagSearch.trim().toLowerCase())), [tags, tagSearch]);
    const repositoryUrl = '/repositories/' + name.split('/').map(encodeURIComponent).join('/');

    async function copyRepositoryName() {
        try {
            if (!navigator.clipboard) throw new Error('Clipboard unavailable');
            await navigator.clipboard.writeText(name);
            setCopyState('success');
        } catch {
            setCopyState('error');
        }
        window.setTimeout(() => setCopyState(null), 2400);
    }

    function openAssignment(member?: MemberAccess) {
        setTargetUserId(member?.id.toString() ?? '');
        setEditingRuleId(member?.direct_rule_id ?? null);
        setSelectedRights(member?.direct_actions ?? []);
        setAssignmentOpen(true);
    }

    function toggleRight(right: string, checked: boolean) {
        setSelectedRights((current) => checked ? [...new Set([...current, right])] : current.filter((item) => item !== right));
    }

    return (
        <AppShell active="explore" title={name} eyebrow="DÉPÔT OCI" description="Tags publiés et droits des personnes pour ce dépôt.">
            <Head title={name + ' — Hawse'} />
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button variant="ghost" size="compact" render={<Link href="/repositories" />} leadingIcon={ArrowLeft}>Retour au catalogue</Button>
                    <Button variant="secondary" size="compact" onClick={copyRepositoryName} aria-live="polite">
                        <span className="grid size-4 shrink-0 place-items-center" aria-hidden="true">
                            <AnimatePresence mode="wait" initial={false}>
                                {copyState ? <motion.span key={copyState} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3, transition: spring.fast.exit }} transition={spring.fast}>
                                    {copyState === 'success' ? <Check size={14} className="text-emerald-600" /> : <X size={14} className="text-destructive" />}
                                </motion.span> : <motion.span key="copy" initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3, transition: spring.fast.exit }} transition={spring.fast}><Copy size={14} /></motion.span>}
                            </AnimatePresence>
                        </span>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span key={copyState ?? 'idle'} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3, transition: spring.fast.exit }} transition={spring.fast}>
                                {copyState === 'success' ? 'Nom copié' : copyState === 'error' ? 'Copie impossible' : 'Copier le nom du dépôt'}
                            </motion.span>
                        </AnimatePresence>
                    </Button>
                </div>

                <Card className="repository-hero hawse-outlined-card"><CardContent className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
                    <span className="repo-hero-icon"><Box size={22} /></span>
                    <div className="min-w-0 flex-1"><p className="section-kicker">DÉPÔT OCI</p><h2 className="m-0 break-all font-mono text-base font-semibold">{name}</h2></div>
                    <Badge color="gray">{tags.length} tag{tags.length === 1 ? '' : 's'}</Badge>
                </CardContent></Card>

                <div className="space-y-4">
                <Tabs selectedIndex={selectedTab} onSelect={setSelectedTab} idPrefix="repository-detail" aria-label="Sections du dépôt" variant="underline" className="my-0">
                    <TabsItem index={0} label="Tags" icon={Layers3} />
                    <TabsItem index={1} label="Accès" icon={ShieldCheck} />
                </Tabs>
                <TabsPanel index={0} selectedIndex={selectedTab} idPrefix="repository-detail" className="pt-1">
                    <Card className="repository-tags hawse-outlined-card min-w-0">
                        <CardContent className="space-y-4 p-4 sm:p-5">
                            <div className="flex items-start justify-between gap-3"><div><p className="section-kicker">RÉFÉRENCES</p><h2 className="m-0 text-base font-semibold">Tags disponibles</h2><p className="m-0 text-sm text-muted-foreground">Versions publiées pour cette application.</p></div><Badge color="gray">{tags.length}</Badge></div>
                            {tags.length > 5 && <Input value={tagSearch} onChange={(event) => setTagSearch(event.target.value)} placeholder="Rechercher un tag" aria-label="Rechercher un tag" />}
                            {!can_view_tags ? <div className="grid justify-items-center gap-2 rounded-lg border border-dashed border-border px-4 py-8 text-center"><ShieldCheck size={22} className="text-muted-foreground" /><h3 className="m-0 text-sm font-semibold">Lecture non autorisée</h3><p className="m-0 max-w-sm text-sm text-muted-foreground">Le droit pull n’est pas accordé à votre compte. Les tags restent masqués.</p></div> : visibleTags.length ? <div className="divide-y divide-border" role="list" aria-label={'Tags disponibles dans ' + name}>
                                {visibleTags.map((tag) => <Link key={tag} href={repositoryUrl + '?tag=' + encodeURIComponent(tag)} role="listitem" className="group flex min-w-0 items-center gap-3 py-3 text-foreground no-underline transition-colors hover:text-primary focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary"><Layers3 size={16} /></span><code className="min-w-0 flex-1 break-all text-sm font-medium">{tag}</code><Badge color="cyan" size="compact">Explorer</Badge></Link>)}
                            </div> : <div className="grid justify-items-center gap-2 rounded-lg border border-dashed border-border px-4 py-8 text-center"><Layers3 size={22} className="text-muted-foreground" /><h3 className="m-0 text-sm font-semibold">{tags.length ? 'Aucun tag trouvé' : 'Aucun tag publié'}</h3><p className="m-0 max-w-sm text-sm text-muted-foreground">{tags.length ? 'Essayez un autre nom.' : 'Les versions apparaîtront ici lorsqu’une image sera publiée dans ce dépôt.'}</p></div>}
                        </CardContent>
                    </Card>
                </TabsPanel>
                <TabsPanel index={1} selectedIndex={selectedTab} idPrefix="repository-detail" className="pt-1">
                    <Card className="repository-tags hawse-outlined-card min-w-0">
                        <CardContent className="space-y-4 p-4 sm:p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="section-kicker">AUTORISATIONS</p><h2 className="m-0 text-base font-semibold">{can_manage_access ? 'Personnes avec accès' : 'Vos droits'}</h2><p className="m-0 text-sm text-muted-foreground">{can_manage_access ? 'Droits effectifs sur tous les tags de ce dépôt.' : 'Vos opérations autorisées dans ce dépôt.'}</p></div>{can_manage_access && <Button type="button" size="compact" leadingIcon={Plus} onClick={() => openAssignment()}>Attribuer un accès</Button>}</div>
                            {can_manage_access ? users_with_access.length ? <div className="divide-y divide-border">
                                {users_with_access.map((member) => <div key={member.id} className="flex min-w-0 flex-wrap items-center gap-3 py-3">
                                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold text-foreground/75">{member.name.charAt(0).toUpperCase()}</span>
                                    <div className="min-w-0 flex-1"><p className="m-0 truncate text-sm font-medium">{member.name}</p><p className="m-0 truncate text-xs text-muted-foreground">{member.email}</p></div>
                                    <Rights actions={member.actions} />
                                    <Button type="button" variant="ghost" size="compact" onClick={() => openAssignment(member)}>{member.direct_rule_id ? 'Modifier les droits' : 'Ajouter un droit'}</Button>
                                </div>)}
                            </div> : <div className="grid justify-items-center gap-2 rounded-lg border border-dashed border-border px-4 py-8 text-center"><Users size={22} className="text-muted-foreground" /><h3 className="m-0 text-sm font-semibold">Aucun accès attribué</h3><p className="m-0 text-sm text-muted-foreground">Accordez un droit à une personne pour qu’elle puisse utiliser ce dépôt.</p><Button type="button" variant="secondary" size="compact" leadingIcon={Plus} onClick={() => openAssignment()}>Attribuer un accès</Button></div> : <div className="space-y-3 rounded-lg bg-muted/40 p-4"><Rights actions={own_actions} /><p className="m-0 text-sm text-muted-foreground">Les opérations non affichées ne sont pas autorisées pour votre compte.</p></div>}
                        </CardContent>
                    </Card>
                </TabsPanel>
                </div>
            </div>

            {can_manage_access && <Dialog open={assignmentOpen} onOpenChange={setAssignmentOpen}>
                <DialogContent className="w-[min(100%-2rem,34rem)]">
                    <DialogHeader><DialogTitle>{editingRuleId ? 'Modifier les droits' : 'Attribuer des droits'}</DialogTitle><DialogDescription>Ces droits directs s’appliquent à l’ensemble des tags de {name}. Les droits hérités d’une règle plus large restent actifs.</DialogDescription></DialogHeader>
                    <Form action={editingRuleId ? '/registry/rules/' + editingRuleId : '/registry/rules'} method={editingRuleId ? (selectedRights.length ? 'put' : 'delete') : 'post'} onSuccess={() => { setAssignmentOpen(false); router.get(repositoryUrl); }}>
                        {({ processing, errors }) => <>
                            <FieldGroup className="gap-4">
                                <Field><FieldLabel htmlFor="access-user">Personne</FieldLabel>
                                    <Select value={targetUserId} onValueChange={setTargetUserId} required disabled={editingRuleId !== null}>
                                        <SelectTrigger id="access-user" placeholder="Choisir une personne" />
                                        <SelectContent>{availableMembers.map((member, index) => <SelectItem key={member.id} index={index} value={member.id.toString()}>{member.name + ' — ' + member.email}</SelectItem>)}</SelectContent>
                                    </Select>
                                    <input type="hidden" name="user_id" value={targetUserId} />
                                    {errors.user_id && <FieldError>{errors.user_id}</FieldError>}
                                </Field>
                                <Field><FieldLabel>Droits sur le dépôt</FieldLabel><FieldDescription>Choisissez les opérations à accorder.</FieldDescription>
                                    <div className="space-y-1">
                                        {rights.map((right) => {
                                            return <label key={right.key} className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-2 hover:bg-muted/60"><Checkbox checked={selectedRights.includes(right.key)} onCheckedChange={(checked) => toggleRight(right.key, checked)} /><span><span className="block text-sm font-medium">{right.label}</span><span className="block text-xs text-muted-foreground">{right.description}</span></span></label>;
                                        })}
                                    </div>
                                    <input type="hidden" name="name_pattern" value={name} />
                                    <input type="hidden" name="actions" value={selectedRights.join(',')} />
                                    {errors.actions && <FieldError>{errors.actions}</FieldError>}
                                </Field>
                            </FieldGroup>
                            <DialogFooter className="mt-5"><Button type="button" variant="ghost" onClick={() => setAssignmentOpen(false)}>Annuler</Button><Button type="submit" disabled={processing || !targetUserId || (!editingRuleId && !selectedRights.length)} leadingIcon={editingRuleId && !selectedRights.length ? Trash2 : Check}>{processing ? 'Enregistrement…' : editingRuleId && !selectedRights.length ? 'Supprimer les droits directs' : editingRuleId ? 'Enregistrer les droits' : 'Attribuer les droits'}</Button></DialogFooter>
                        </>}
                    </Form>
                </DialogContent>
            </Dialog>}
        </AppShell>
    );
}
