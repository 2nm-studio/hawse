---
id: TASK-14
title: Page dépôt
status: In Progress
assignee:
  - '@codex'
created_date: '2026-12-06T16:27:51Z'
updated_date: '2026-12-07T23:29:25Z'
labels: []
milestone: m-2
dependencies: []
references:
  - plans/hawse/02-slice-registry-explorer-ux.plan.md
  - src/http/handlers/repositories.rs
modified_files:
  - src/http/handlers/repositories.rs
  - src/routes/web.rs
  - resources/js/pages/registry/Repository.tsx
  - resources/js/pages/registry/Catalog.tsx
  - tests/registry_access.rs
ordinal: 14000
---

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 La page dépôt liste les tags et les plateformes du manifeste
- [ ] #2 Les pages sont des pages Inertia composées avec Fluid
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Ouvrir un dépôt depuis le catalogue, vérifier son droit pull et lire les tags paginés de Distribution. 2. Afficher les détails et les plateformes des manifestes. 3. Vérifier les accès autorisés et refusés.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Page dépôt liée au catalogue : vérifie le droit pull et liste les tags paginés via Distribution. Vérification ciblée autorisé/refusé réussie ; lecture des manifestes et plateformes reste à ajouter.
<!-- SECTION:NOTES:END -->
