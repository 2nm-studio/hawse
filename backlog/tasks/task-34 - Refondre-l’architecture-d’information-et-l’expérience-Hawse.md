---
id: TASK-34
title: Refondre l’architecture d’information et l’expérience Hawse
status: In Progress
assignee:
  - '@codex'
created_date: '2026-12-08T15:58:28Z'
updated_date: '2026-12-10T14:06:28Z'
labels: []
milestone: m-0
dependencies: []
references:
  - resources/js/pages/Welcome.tsx
  - resources/js/pages/auth/Account.tsx
  - resources/js/pages/registry/Catalog.tsx
  - src/routes/web.rs
  - src/http/handlers/repositories.rs
  - tests/registry_access.rs
  - resources/js/pages/registry/Repository.tsx
documentation:
  - doc-9
modified_files:
  - .agents/skills/ux-accessibility-audit/SKILL.md
  - .agents/skills/ux-cards/SKILL.md
  - .agents/skills/ux-dashboard/SKILL.md
  - .agents/skills/ux-design-review/SKILL.md
  - .agents/skills/ux-empty-states/SKILL.md
  - .agents/skills/ux-error-recovery/SKILL.md
  - .agents/skills/ux-information-architecture-audit/SKILL.md
  - .agents/skills/ux-layout-spacing-grids/SKILL.md
  - .agents/skills/ux-login-signup/SKILL.md
  - .agents/skills/ux-menus/SKILL.md
  - .agents/skills/ux-microcopy/SKILL.md
  - .agents/skills/ux-navigation/SKILL.md
  - .agents/skills/ux-onboarding/SKILL.md
  - .agents/skills/ux-search/SKILL.md
  - .agents/skills/ux-tables/SKILL.md
  - .impeccable/previews/hawse-palette-comparison.png
  - .impeccable/previews/hawse-palette-comparison.svg
  - backlog/docs/product/doc-9 - Architecture-d’information-Hawse.md
  - groma/systems/hawse/components/acceptinvitation.md
  - groma/systems/hawse/components/appshell.md
  - groma/systems/hawse/components/auth-invitations.md
  - groma/systems/hawse/components/badge.md
  - groma/systems/hawse/components/banner.md
  - groma/systems/hawse/components/breadcrumb.md
  - groma/systems/hawse/components/card.md
  - groma/systems/hawse/components/catalog.md
  - groma/systems/hawse/components/checkbox.md
  - groma/systems/hawse/components/command-menu.md
  - groma/systems/hawse/components/components-appshell.md
  - groma/systems/hawse/components/components-ui-button.md
  - groma/systems/hawse/components/components-ui-scroll-area.md
  - groma/systems/hawse/components/components-ui-tooltip.md
  - groma/systems/hawse/components/dialog.md
  - groma/systems/hawse/components/elevated.md
  - groma/systems/hawse/components/field.md
  - groma/systems/hawse/components/fluid-hover-highlight.md
  - groma/systems/hawse/components/input.md
  - groma/systems/hawse/components/invitation-acceptances.md
  - groma/systems/hawse/components/invitation.md
  - groma/systems/hawse/components/invitations.md
  - groma/systems/hawse/components/pages-auth-account.md
  - groma/systems/hawse/components/pages-auth-invitations.md
  - groma/systems/hawse/components/pages-error.md
  - groma/systems/hawse/components/pages-registry-rules.md
  - groma/systems/hawse/components/popup.md
  - groma/systems/hawse/components/publicflow.md
  - groma/systems/hawse/components/registry-access-rule.md
  - groma/systems/hawse/components/registry-catalog.md
  - groma/systems/hawse/components/registry-repository.md
  - groma/systems/hawse/components/registry-rules.md
  - groma/systems/hawse/components/registry-tokens.md
  - groma/systems/hawse/components/registry.md
  - groma/systems/hawse/components/repositories.md
  - groma/systems/hawse/components/repository.md
  - groma/systems/hawse/components/rules.md
  - groma/systems/hawse/components/scroll-area.md
  - groma/systems/hawse/components/select.md
  - groma/systems/hawse/components/sidebar-core.md
  - groma/systems/hawse/components/sidebar-menu.md
  - groma/systems/hawse/components/sidebar.md
  - groma/systems/hawse/components/springs.md
  - groma/systems/hawse/components/surface-classes.md
  - groma/systems/hawse/components/surface-context.md
  - groma/systems/hawse/components/table.md
  - groma/systems/hawse/components/tabs.md
  - groma/systems/hawse/components/textarea.md
  - groma/systems/hawse/components/tooltip.md
  - groma/systems/hawse/components/ui-button.md
  - groma/systems/hawse/components/ui-checkbox.md
  - groma/systems/hawse/components/ui-dialog.md
  - groma/systems/hawse/components/ui-font-weight.md
  - groma/systems/hawse/components/ui-icon-context.md
  - groma/systems/hawse/components/ui-scroll-area.md
  - groma/systems/hawse/components/ui-select.md
  - groma/systems/hawse/components/ui-shape-context.md
  - groma/systems/hawse/components/ui-sidebar-core.md
  - groma/systems/hawse/components/ui-sidebar-menu.md
  - groma/systems/hawse/components/ui-sidebar.md
  - groma/systems/hawse/components/ui-size-context.md
  - groma/systems/hawse/components/ui-tabs.md
  - groma/systems/hawse/components/ui-tooltip.md
  - groma/systems/hawse/components/ui-type-scale.md
  - groma/systems/hawse/components/ui-utils.md
  - groma/systems/hawse/components/use-fluid-hover.md
  - groma/systems/hawse/components/use-keyboard-nav-gate.md
  - groma/systems/hawse/components/use-merge-split.md
  - groma/systems/hawse/components/use-touch-primary.md
  - groma/systems/hawse/containers/hawse-hawse/components/auth-account.md
  - groma/systems/hawse/containers/hawse-hawse/components/error.md
  - resources/css/app.css
  - resources/js/components/AppShell.tsx
  - resources/js/components/PublicFlow.tsx
  - resources/js/components/fluid-hover-highlight.tsx
  - resources/js/components/ui/badge.tsx
  - resources/js/components/ui/banner.tsx
  - resources/js/components/ui/breadcrumb.tsx
  - resources/js/components/ui/card.tsx
  - resources/js/components/ui/checkbox.tsx
  - resources/js/components/ui/command-menu.tsx
  - resources/js/components/ui/dialog.tsx
  - resources/js/components/ui/field.tsx
  - resources/js/components/ui/input.tsx
  - resources/js/components/ui/scroll-area.tsx
  - resources/js/components/ui/select.tsx
  - resources/js/components/ui/sidebar-core.tsx
  - resources/js/components/ui/sidebar-menu.tsx
  - resources/js/components/ui/sidebar.tsx
  - resources/js/components/ui/table.tsx
  - resources/js/components/ui/tabs.tsx
  - resources/js/components/ui/textarea.tsx
  - resources/js/components/ui/tooltip.tsx
  - resources/js/hooks/use-fluid-hover.ts
  - resources/js/hooks/use-keyboard-nav-gate.ts
  - resources/js/hooks/use-merge-split.tsx
  - resources/js/hooks/use-touch-primary.tsx
  - resources/js/lib/elevated.tsx
  - resources/js/lib/popup.ts
  - resources/js/lib/springs.ts
  - resources/js/lib/surface-classes.ts
  - resources/js/lib/surface-context.tsx
  - resources/js/pages/Error.tsx
  - resources/js/pages/auth/AcceptInvitation.tsx
  - resources/js/pages/auth/Account.tsx
  - resources/js/pages/auth/Invitations.tsx
  - resources/js/pages/auth/Login.tsx
  - resources/js/pages/auth/Register.tsx
  - resources/js/pages/auth/VerifyEmail.tsx
  - resources/js/pages/registry/Catalog.tsx
  - resources/js/pages/registry/Repository.tsx
  - skills-lock.json
  - tests/registry_access.rs
priority: high
type: feature
ordinal: 34000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Les pages actuelles partagent un panneau centré qui ne reflète pas le rôle central de Hawse : autoriser les clients Docker et CI auprès de Distribution. Une IA unifiée doit rendre visibles les parcours, les droits et l’exploration, puis servir de base au prototype réutilisable.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 La carte IA documente les rôles, le sitemap public et console, les parcours, les arrivées directes et la récupération d’erreur, avec le statut des capacités prévues.
- [ ] #2 Les pages métier utilisent une console desktop mixte et large, avec navigation globale, orientation locale et commandes utilitaires.
- [ ] #3 Setup, connexion, vérification, acceptation d’invitation et erreurs ont des parcours distincts de la console.
- [ ] #4 Accès, invitations, catalogue et dépôt réutilisent les pages Inertia avec props typées et données fixtures remplaçables.
- [ ] #5 Les surfaces gouvernance, activité et copilote sont navigables et signalées comme aperçu quand elles n’ont pas encore de backend.
- [ ] #6 Les parcours de gestion des accès sont vérifiés dans le navigateur et par des tests automatisés sur les autorisations accordées et refusées.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Installer les skills Uxcel UX ciblées avec Bunx et documenter l’IA, les rôles, les routes et les états futurs.
2. Créer le shell desktop large, puis refondre l’accueil, setup, connexion, vérification, invitation et erreurs.
3. Refondre les surfaces utilisateurs, invitations et autorisation du registre avant l’explorateur.
4. Refondre le catalogue et les pages dépôt pour images, modèles et artefacts OCI.
5. Ajouter les surfaces d’aperçu pour gouvernance avancée, activité et copilote, alimentées par des fixtures typées.
6. Parcourir visuellement les routes dans le navigateur et laisser les services de développement actifs.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Revue Fluid : conversion des pages hors Welcome et corrections visuelles du shell, des liens et de l’état 404. Navigation Règles / Membres distincte, registre Distribution V3 affiché sans sélecteur. Vérifié dans Chrome : vue d’ensemble, règles, invitations, catalogue (état non configuré), 404 ; navigation clavier dans le sélecteur, la recherche et le dialogue du copilote. bun run types:check et bun run build passent ; aucun test automatisé lancé. La tâche reste en cours pour les pages et parcours qui ne sont pas accessibles visuellement dans la session authentifiée.

Alignement visuel Fluid (Cursor): consolidation CSS app.css (suppression nav morte, typo 7-10px → tokens --fs-*, topbar/content padding 42px alignés), AppShell SidebarMenuBadge texte seul, AppProviders MotionConfig+ShapeProvider, parcours publics plancher typo. bun run types:check et bun run build OK.
<!-- SECTION:NOTES:END -->
