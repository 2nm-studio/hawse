---
id: TASK-30
title: Réparer les contrôles CI et vérifier le build distant
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T20:52:17Z'
updated_date: '2026-12-07T20:19:05Z'
labels: []
dependencies: []
references:
  - .github/workflows/ci.yml
  - vite.config.ts
modified_files:
  - .github/workflows/ci.yml
  - resources/js/components/ui/button.tsx
  - resources/js/lib/font-weight.ts
  - resources/js/lib/icon-context.tsx
  - resources/js/lib/key-cap.tsx
  - resources/js/lib/omit.ts
  - resources/js/lib/shape-context.tsx
  - resources/js/lib/size-context.tsx
  - resources/js/lib/type-scale.ts
  - resources/js/lib/utils.ts
  - scripts/pglite-server.ts
  - scripts/test.ts
  - tsconfig.json
  - src/http/handlers/account.rs
  - src/http/handlers/registrations.rs
  - src/http/handlers/sessions.rs
  - src/routes/web.rs
  - src/testing.rs
  - tests/authentication.rs
priority: high
type: bug
ordinal: 30000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le dernier pipeline distant a réussi la construction de l’image mais échoué sur les contrôles frontend et les tests Rust ; la nouvelle base de test isolée doit être prise en compte en CI.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Les jobs utilisent la configuration de test isolée et les vérifications frontend visent les fichiers du projet.
- [x] #2 Les contrôles reproductibles en local passent et le résultat du build distant est rapporté avec ses limites.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Adapter la CI au lanceur de test isolé.
2. Cibler les contrôles frontend sur les sources du projet et vérifier les commandes localement.
3. Confirmer le dernier build distant et signaler les limites de vérification des changements non poussés.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Dernier run distant n°4 : image réussie, contrôles frontend et tests Rust échoués. Workflow corrigé localement ; format, clippy, typage, lint frontend, build frontend et tests isolés passent. Un nouveau run GitHub doit confirmer les modifications après publication.

Le workflow GitHub 47872524951 a réussi les trois jobs Rust, Frontend et Image sur le commit 3ccf1b2.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Les contrôles et le build distant passent sur GitHub ; le build vérifie l’image sans la publier.
<!-- SECTION:FINAL_SUMMARY:END -->
