---
id: TASK-12
title: Catalogue cartes et tableau
status: In Progress
assignee:
  - '@codex'
created_date: '2026-12-06T16:27:46Z'
updated_date: '2026-12-10T13:36:00Z'
labels: []
milestone: m-2
dependencies: []
references:
  - plans/hawse/02-slice-registry-explorer-ux.plan.md
  - src/registry.rs
modified_files:
  - src/config/services.rs
  - .env.example
  - src/http/handlers/repositories.rs
  - src/http/handlers/mod.rs
  - src/routes/web.rs
  - resources/js/pages/registry/Catalog.tsx
  - resources/js/pages/auth/Account.tsx
  - tests/registry_access.rs
  - README.md
  - resources/css/app.css
ordinal: 12000
---

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Le catalogue bascule entre cartes et tableau et le choix reste au rechargement
- [ ] #2 La recherche filtre sans recharger toute l'application
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Lire le catalogue du registre configuré et le filtrer selon les droits de chaque utilisateur. 2. Afficher une page Inertia avec recherche et choix cartes ou tableau conservé. 3. Vérifier les états vide, non configuré et autorisé.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Catalogue Inertia avec recherche et choix cartes/tableau conservé localement ; lecture paginée Distribution et filtrage des dépôts selon les droits pull. Vérification ciblée du filtrage et de l’état non configuré réussie ; validation sur registre réel et de l’interface restent à faire.

Démonstration réelle préparée sur PGlite existant : registre Distribution v3 local contient demo/distribution-v2, demo/distribution-v3, runtime/bun et runtime/php ; règles pull ajoutées au compte existant. Hawse relancé sur 8540. Revue visuelle du catalogue par le développeur encore attendue.

Correction du sélecteur de vue : les boutons en mode icône seule rendent désormais Grid2X2 et List comme enfants, comme l’exige Button.

L’icône de recherche est marquée décorative et le champ reçoit une classe dédiée pour réserver un retrait à son icône incrustée.
<!-- SECTION:NOTES:END -->
