import { Head, Link, router } from '@inertiajs/react';
import { Activity, Box, CircleHelp, Fingerprint, Home, Layers3, Search, Settings2, ShieldCheck, Sparkles, Users, UserRound } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { HawseCopilotPanel } from '@/components/HawseCopilotPanel';
import { useHawseCopilot } from '@/components/HawseCopilotProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CommandMenu, CommandMenuDialog, CommandMenuEmpty, CommandMenuFooter, CommandMenuInput, CommandMenuList } from '@/components/ui/command-menu';
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
    SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from '@/components/ui/sidebar';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from '@/components/ui/breadcrumb';

type Section = 'overview' | 'access-rules' | 'access-members' | 'explore';

const navigation: { label: string; href: string; section: Section; icon: typeof Home; group: string }[] = [
    { label: 'Compte', href: '/account', section: 'overview', icon: Home, group: 'Espace' },
    { label: 'Règles d’accès', href: '/registry/rules', section: 'access-rules', icon: ShieldCheck, group: 'Accès au registre' },
    { label: 'Membres', href: '/invitations', section: 'access-members', icon: Users, group: 'Accès au registre' },
    { label: 'Catalogue', href: '/repositories', section: 'explore', icon: Box, group: 'Explorer' },
];

export function AppShell({ active, title, eyebrow, description, name, registryVersion = 'V3', children }: {
    active: Section; title: string; eyebrow: string; description: string; name?: string;
    registryVersion?: 'V2' | 'V3'; children: ReactNode;
}) {
    const [searchOpen, setSearchOpen] = useState(false);
    const { open: copilotOpen, toggle: toggleCopilot, setOpen: setCopilotOpen } = useHawseCopilot();

    const commandItems = useMemo(() => navigation.map((item) => ({
        value: item.href, label: item.label, description: item.group, group: item.group, icon: item.icon,
    })), []);

    return (
        <SidebarProvider className="console-shell" persist defaultOpen peek="hover" width="17rem">
            <Head title={title + ' — Hawse'} />
            <Sidebar variant="sidebar" collapsible="offcanvas" rail={false}>
                <SidebarHeader className="console-sidebar-header gap-3 p-2">
                    <Link className="console-brand px-2" href="/account" aria-label="Hawse, vue d’ensemble">
                        <span className="brand-mark"><span /><span /><span /></span>
                        <span>hawse<span className="brand-period">.</span></span>
                    </Link>
                    <div className="registry-status" aria-label={'Registre Distribution ' + registryVersion}>
                        <span className="registry-status-icon" aria-hidden><Layers3 size={16} /></span>
                        <span className="registry-status-label">Distribution · {registryVersion}</span>
                        <Badge color="green" size="compact">Connecté</Badge>
                    </div>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel>Espace</SidebarGroupLabel>
                        <SidebarGroupContent><SidebarMenu><NavItem item={navigation[0]} active={active} /></SidebarMenu></SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>Accès au registre</SidebarGroupLabel>
                        <SidebarGroupContent><SidebarMenu>
                            <NavItem item={navigation[1]} active={active} />
                            <NavItem item={navigation[2]} active={active} />
                        </SidebarMenu></SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>Explorer</SidebarGroupLabel>
                        <SidebarGroupContent><SidebarMenu>
                            <NavItem item={navigation[3]} active={active} />
                            <PreviewItem href="/account#activity" label="Activité" icon={Activity} />
                        </SidebarMenu></SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>Gouvernance · aperçu</SidebarGroupLabel>
                        <SidebarGroupContent><SidebarMenu>
                            <PreviewItem href="/account#machine-access" label="Accès CI" icon={Fingerprint} />
                            <PreviewItem href="/account#policy-preview" label="Tester une règle" icon={Settings2} />
                        </SidebarMenu></SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter className="sidebar-bottom p-2">
                    <SidebarMenu className="sidebar-footer-about">
                        <SidebarMenuItem><SidebarMenuButton render={<Link href="/" />} icon={CircleHelp}>À propos de Hawse</SidebarMenuButton></SidebarMenuItem>
                    </SidebarMenu>
                    <div className="sidebar-footer-account">
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton render={<Link href="/account" />} icon={UserRound} className="sidebar-profile" isActive={active === 'overview'}>
                                    <span className="sidebar-profile-label">
                                        <strong>{name ?? 'Votre espace'}</strong>
                                        <small>Aperçu et raccourcis</small>
                                    </span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </div>
                </SidebarFooter>
            </Sidebar>
            <SidebarInset className="console-main">
                <header className="console-topbar">
                    <div className="console-topbar-start">
                        <SidebarTrigger aria-label="Afficher ou masquer la navigation" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem><BreadcrumbLink href="/account">Hawse</BreadcrumbLink></BreadcrumbItem>
                                <BreadcrumbItem><BreadcrumbPage>{title}</BreadcrumbPage></BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                    <div className="topbar-actions">
                        <Button
                            type="button"
                            variant={copilotOpen ? 'secondary' : 'tertiary'}
                            size="compact"
                            onClick={toggleCopilot}
                            aria-label={copilotOpen ? 'Fermer le copilote Hawse' : 'Ouvrir le copilote Hawse'}
                            aria-expanded={copilotOpen}
                            leadingIcon={Sparkles}
                        >
                            Copilote
                        </Button>
                        <Button type="button" variant="secondary" size="compact" className="command-search" onClick={() => setSearchOpen(true)} leadingIcon={Search} shortcut="mod+k" aria-label="Rechercher une page">Rechercher</Button>
                    </div>
                </header>
                <main className="console-content">
                    <div className="page-heading page-heading-simple">
                        <div><p className="page-eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div>
                    </div>
                    {children}
                </main>
            </SidebarInset>
            <HawseCopilotPanel open={copilotOpen} onOpenChange={setCopilotOpen} />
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
    return <SidebarMenuItem><SidebarMenuButton render={<Link href={href} />} icon={Icon}>{label}<SidebarMenuBadge>Aperçu</SidebarMenuBadge></SidebarMenuButton></SidebarMenuItem>;
}