import { Head, Link, router } from '@inertiajs/react';
import { Activity, ArrowUpRight, Box, CircleHelp, Fingerprint, Home, Layers3, Search, Settings2, ShieldCheck, Sparkles, Users, UserRound } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CommandMenu, CommandMenuDialog, CommandMenuEmpty, CommandMenuFooter, CommandMenuInput, CommandMenuList } from '@/components/ui/command-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
    SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
} from '@/components/ui/sidebar';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from '@/components/ui/breadcrumb';

type Section = 'overview' | 'access-rules' | 'access-members' | 'explore';

const navigation: { label: string; href: string; section: Section; icon: typeof Home; group: string }[] = [
    { label: 'Vue d’ensemble', href: '/account', section: 'overview', icon: Home, group: 'Espace' },
    { label: 'Règles d’accès', href: '/registry/rules', section: 'access-rules', icon: ShieldCheck, group: 'Accès au registre' },
    { label: 'Membres & invitations', href: '/invitations', section: 'access-members', icon: Users, group: 'Accès au registre' },
    { label: 'Catalogue', href: '/repositories', section: 'explore', icon: Box, group: 'Explorer' },
];

export function AppShell({ active, title, eyebrow, description, name, registryVersion = 'V3', children }: {
    active: Section; title: string; eyebrow: string; description: string; name?: string;
    registryVersion?: 'V2' | 'V3'; children: ReactNode;
}) {
    const [searchOpen, setSearchOpen] = useState(false);
    const [copilotOpen, setCopilotOpen] = useState(false);
    const commandItems = useMemo(() => navigation.map((item) => ({
        value: item.href, label: item.label, description: item.group, group: item.group, icon: item.icon,
    })), []);

    return (
        <SidebarProvider className="console-shell" persist={false} shortcut={null} mobileBreakpoint={0}>
            <Head title={title + ' — Hawse'} />
            <Sidebar className="console-sidebar" collapsible="none" rail={false}>
                <SidebarHeader className="console-sidebar-header">
                    <Link className="console-brand" href="/account" aria-label="Hawse, vue d’ensemble">
                        <span className="brand-mark"><span /><span /><span /></span>
                        <span>hawse<span className="brand-period">.</span></span>
                    </Link>
                    <div className="registry-connection" aria-label={'Registre connecté, Distribution ' + registryVersion}>
                        <span className="registry-switcher-icon"><Layers3 size={17} /></span>
                        <span><strong>Registre connecté</strong><small>Distribution · {registryVersion}</small></span>
                        <Badge color="green" size="compact">Connecté</Badge>
                    </div>
                </SidebarHeader>
                <SidebarContent className="console-nav">
                    <SidebarGroup><SidebarGroupLabel>ESPACE</SidebarGroupLabel>
                        <SidebarGroupContent><SidebarMenu><NavItem item={navigation[0]} active={active} /></SidebarMenu></SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup><SidebarGroupLabel>ACCÈS AU REGISTRE</SidebarGroupLabel>
                        <SidebarGroupContent><SidebarMenu>
                            <NavItem item={navigation[1]} active={active} />
                            <NavItem item={navigation[2]} active={active} />
                        </SidebarMenu></SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup><SidebarGroupLabel>EXPLORER</SidebarGroupLabel>
                        <SidebarGroupContent><SidebarMenu>
                            <NavItem item={navigation[3]} active={active} />
                            <PreviewItem href="/account#activity" label="Activité" icon={Activity} />
                        </SidebarMenu></SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup><SidebarGroupLabel>GOUVERNANCE <Badge color="gray" size="compact">Aperçu</Badge></SidebarGroupLabel>
                        <SidebarGroupContent><SidebarMenu>
                            <PreviewItem href="/account#machine-access" label="Accès CI" icon={Fingerprint} />
                            <PreviewItem href="/account#policy-preview" label="Tester une règle" icon={Settings2} />
                        </SidebarMenu></SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter className="sidebar-bottom">
                    <Dialog open={copilotOpen} onOpenChange={setCopilotOpen}>
                        <DialogTrigger render={<Button variant="secondary" className="copilot-link" leadingIcon={Sparkles} trailingIcon={ArrowUpRight} aria-label="Ouvrir le copilote Hawse">
                            <span className="copilot-label"><strong>Copilote Hawse</strong><small>Exploration · aperçu</small></span>
                        </Button>} />
                        <DialogContent className="copilot-dialog">
                            <DialogHeader>
                                <div className="copilot-dialog-heading"><Sparkles size={18} /><Badge color="cyan" size="compact">Aperçu</Badge></div>
                                <DialogTitle>Copilote Hawse</DialogTitle>
                                <DialogDescription>Une question sur vos accès ou vos artefacts&nbsp;?</DialogDescription>
                            </DialogHeader>
                            <div className="copilot-body">
                                <Button variant="secondary" className="copilot-suggestion" leadingIcon={ShieldCheck}>Qui peut publier dans le registre&nbsp;?</Button>
                                <Button variant="secondary" className="copilot-suggestion" leadingIcon={Box}>Où trouver les modèles disponibles&nbsp;?</Button>
                                <p className="copilot-note">Le copilote est une piste d’évolution. Il ne consulte pas encore votre registre.</p>
                            </div>
                            <DialogFooter>
                                <Input disabled placeholder="Le copilote sera bientôt disponible" aria-label="Message au copilote" />
                                <Button disabled variant="secondary" size="icon" aria-label="Envoyer"><ArrowUpRight size={16} /></Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <SidebarMenu><SidebarMenuItem><SidebarMenuButton render={<Link href="/" />} icon={CircleHelp}>À propos de Hawse</SidebarMenuButton></SidebarMenuItem></SidebarMenu>
                    <SidebarMenu><SidebarMenuItem><SidebarMenuButton disabled icon={UserRound} className="sidebar-profile">
                        <span className="sidebar-profile-label"><strong>{name ?? 'Votre espace'}</strong><small>Compte utilisateur</small></span>
                    </SidebarMenuButton></SidebarMenuItem></SidebarMenu>
                </SidebarFooter>
            </Sidebar>
            <SidebarInset className="console-main">
                <header className="console-topbar">
                    <Breadcrumb><BreadcrumbList>
                        <BreadcrumbItem><BreadcrumbLink href="/account">Hawse</BreadcrumbLink></BreadcrumbItem>
                        <BreadcrumbItem><BreadcrumbPage>{title}</BreadcrumbPage></BreadcrumbItem>
                    </BreadcrumbList></Breadcrumb>
                    <div className="topbar-actions">
                        <Button type="button" variant="secondary" className="command-search" onClick={() => setSearchOpen(true)} leadingIcon={Search} shortcut="mod+k" aria-label="Rechercher une page">Rechercher une page</Button>
                    </div>
                </header>
                <main className="console-content">
                    <div className="page-heading">
                        <div><p className="page-eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div>
                        <Badge color="green" className="environment-badge"><span className="status-dot" /> Distribution · {registryVersion}</Badge>
                    </div>
                    {children}
                </main>
            </SidebarInset>
            <CommandMenuDialog open={searchOpen} onOpenChange={setSearchOpen} title="Recherche Hawse" description="Rechercher les pages de la console">
                <CommandMenu items={commandItems} onSelect={(item) => { setSearchOpen(false); router.visit(item.value); }} className="command-menu-content">
                    <CommandMenuInput placeholder="Que souhaitez-vous ouvrir ?" />
                    <CommandMenuList><CommandMenuEmpty className="command-empty">Aucune page ne correspond à votre recherche.</CommandMenuEmpty></CommandMenuList>
                    <CommandMenuFooter />
                </CommandMenu>
            </CommandMenuDialog>
        </SidebarProvider>
    );
}

function NavItem({ item, active }: { item: (typeof navigation)[number]; active: Section }) {
    const Icon = item.icon;
    return <SidebarMenuItem><SidebarMenuButton render={<Link href={item.href} />} isActive={item.section === active} icon={Icon} aria-current={item.section === active ? 'page' : undefined}>{item.label}</SidebarMenuButton></SidebarMenuItem>;
}

function PreviewItem({ href, label, icon }: { href: string; label: string; icon: typeof Home }) {
    const Icon = icon;
    return <SidebarMenuItem><SidebarMenuButton render={<Link href={href} />} icon={Icon}>{label}<SidebarMenuBadge><Badge color="gray" size="compact">Aperçu</Badge></SidebarMenuBadge></SidebarMenuButton></SidebarMenuItem>;
}
