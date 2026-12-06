---
id: TASK-27
title: Intégrer Spatie Permission et les policies
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T20:50:53Z'
updated_date: '2026-12-06T21:07:05Z'
labels: []
milestone: m-1
dependencies: []
references:
  - Cargo.toml
  - src/app.rs
  - src/models/user.rs
documentation:
  - backlog/docs/doc-7 - Installation-initiale-et-autorisation.md
modified_files:
  - Cargo.toml
  - Cargo.lock
  - database/migrations/2026_12_06_210000_create_permission_tables.rs
  - src/app.rs
  - tests/permissions.rs
  - src/models/user.rs
  - src/models/mod.rs
priority: high
type: feature
ordinal: 27000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
La première installation et les invitations exigent des permissions vérifiées côté serveur dans une instance mono-organisation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le paquet officiel Spatie pour Laravel Rust est intégré avec migrations, provider et permissions action.ressource en minuscules.
- [x] #2 Les policies vérifient les permissions effectives ; le super-admin et les refus sont couverts par des tests.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Installer le paquet officiel Spatie compatible et enregistrer provider et migrations.
2. Définir les permissions et le contrôle super-admin avec les policies Laravel.
3. Tester les accès autorisés et refusés sur la base isolée.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Paquet officiel Spatie 0.1.3, provider et migration enregistrés ; contrôle super-admin centralisé et policy invite.users utilisant la permission. Les tests vérifient droits hérités, refus, super-admin et policy ; compilation, formatage et clippy réussis. Le setup et les invitations restent aux tâches suivantes.
<!-- SECTION:FINAL_SUMMARY:END -->
