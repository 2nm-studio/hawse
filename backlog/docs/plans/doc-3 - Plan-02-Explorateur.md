---
id: doc-3
title: Plan 02 Explorateur
type: specification
created_date: '2026-12-06T18:03:34Z'
updated_date: '2026-12-06T18:03:34Z'
---
Milestone m-2. Source : `plans/hawse/02-slice-registry-explorer-ux.plan.md`.

# Tranche 2 : Explorateur de registre

## 1. Objectif

Remplacer la liste texte de l'ancienne UI par une console qu'on parcourt au clavier et qu'on lit comme un registre moderne : catalogue, dépôt, tags, commande de pull.

Cette tranche suppose un client HTTP vers Distribution. Le schéma qui relie un utilisateur à un dépôt n'est pas fixé (tranche 5). Les écrans lisent les dépôts et les tags depuis le registre. Les droits affichés attendent le schéma d'ACL.

## 2. Écrans

```mermaid
flowchart LR
  palette["Palette de commandes"]
  catalog["Catalogue"]
  repo["Dépôt"]
  palette --> catalog
  catalog --> repo
```

- **Palette** (`⌘K` / `Ctrl+K`) : dépôts, tags, thème, profil, déconnexion. Composant Fluid `CommandMenu`.
- **Catalogue** : métriques (dépôts, tags, stockage quand le registre les expose), filtre, tri, bascule cartes / tableau mémorisée pour l'utilisateur. Cartes Fluid, tableau Fluid `DataTable`.
- **Dépôt** : nom, description OCI `org.opencontainers.image.description` rendue en markdown, chronologie des tags, badge multi-arch, extrait `docker pull` avec choix d'architecture et copie. La liste des utilisateurs autorisés s'affiche quand l'ACL existe ; avant ça, l'emplacement est vide et honnête.
- **Thème** clair / sombre, celui du système de surfaces Fluid. Les thèmes DaisyUI nord et dim de l'ancien plan ne sont pas repris : ils n'existent pas dans Fluid.

Inertia fournit les props de page. Pas de TanStack Query ni de Zustand pour ces données.

## 3. Distribution v2 et v3

Le catalogue et les tags passent par l'API HTTP OCI, paginée (`n`, `last`). Le même client sert une instance v2 (`registry:2`) et une instance v3 (`registry:3`). L'UI ne montre pas deux produits. Elle montre le registre configuré.

## 4. Critères d'acceptation

- [ ] La palette s'ouvre au raccourci et filtre les dépôts.
- [ ] Le catalogue bascule entre cartes et tableau, et le choix reste au rechargement.
- [ ] La recherche filtre sans recharger toute l'application.
- [ ] L'extrait `docker pull` change avec l'architecture choisie et se copie.
- [ ] La page dépôt liste les tags et les plateformes du manifeste.
- [ ] Les pages sont des pages Inertia composées avec Fluid.
