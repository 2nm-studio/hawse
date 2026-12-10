---
id: TASK-14
title: Page dépôt
status: In Progress
assignee:
  - '@codex'
created_date: '2026-12-06T16:27:51Z'
updated_date: '2026-12-10T23:48:24Z'
labels: []
milestone: m-2
dependencies: []
references:
  - plans/hawse/02-slice-registry-explorer-ux.plan.md
  - src/http/handlers/repositories.rs
  - resources/js/pages/registry/Repository.tsx
modified_files:
  - src/http/handlers/repositories.rs
  - src/routes/web.rs
  - resources/js/pages/registry/Repository.tsx
  - resources/js/pages/registry/Catalog.tsx
  - tests/registry_access.rs
  - resources/js/components/ui/tabs.tsx
  - src/http/handlers/registry_rules.rs
  - resources/js/pages/registry/Rules.tsx
ordinal: 14000
---

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 La page dépôt liste les tags et les plateformes du manifeste
- [x] #2 Les pages sont des pages Inertia composées avec Fluid
- [ ] #3 La fiche dépôt présente les tags et les accès dans deux onglets visibles et distincts ; les personnes autorisées peuvent attribuer et modifier les droits depuis l’onglet Accès.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Ouvrir un dépôt depuis le catalogue, vérifier son droit pull et lire les tags paginés de Distribution. 2. Afficher tags et accès dans deux onglets clairement identifiés, espacés et accessibles. 3. Permettre d’attribuer et de modifier les droits directs depuis l’onglet Accès. 4. Afficher les plateformes des manifestes. 5. Vérifier les accès autorisés et refusés.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Page dépôt liée au catalogue : vérifie le droit pull et liste les tags paginés via Distribution. Vérification ciblée autorisé/refusé réussie ; lecture des manifestes et plateformes reste à ajouter.

Démonstration réelle préparée sur PGlite existant : registre Distribution v3 local peuplé avec quatre images locales et droits pull du compte existant. Page dépôt disponible pour exploration sur 8540 ; revue visuelle des tags/manifestes à faire.

Retour visuel : le développeur a demandé deux onglets distincts (Tags et Accès), pas deux colonnes ; la fiche est en cours d’ajustement.

Fiche dépôt corrigée en deux onglets interactifs : Tags et Accès ; l’attribution reste dans l’onglet Accès.

Retours de l’interface : afficher le nom sélectionné dans la modale, permettre la modification des droits, rendre les onglets Tags/Accès visuellement clairs et ajouter de l’espace entre l’onglet et son panneau.

Ajout d’un rendu underline aux Tabs Fluid pour les navigations de page ; le style pill existant reste le défaut.

Le libellé ambigu Accès du catalogue est remplacé par Téléchargement, avec une explication explicite du droit pull.

Les modifications et retraits sur un accès direct mettent à jour toutes les règles exactes en doublon pour ne pas laisser d’anciens droits actifs.

Le bénéficiaire du droit est verrouillé pendant la modification d’une règle pour éviter de modifier le mauvais compte.

Les règles portant sur un dépôt précis ouvrent désormais sa fiche depuis leur motif ; les motifs glob restent du texte.

Ajout d’une couverture HTTP ciblée pour l’édition d’un accès direct depuis le flux utilisé par l’onglet Accès : refus d’un non-gestionnaire, mise à jour autorisée et propagation aux règles exactes en doublon. bun run test --test registry_access passe (10/10), bun run types:check passe, git diff --check passe. Le navigateur CUA reste inaccessible; l’apparence et l’interaction visuelles des onglets ainsi que l’inspection des plateformes dans la fiche restent à vérifier dans le navigateur.
<!-- SECTION:NOTES:END -->
