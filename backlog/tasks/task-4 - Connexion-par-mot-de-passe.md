---
id: TASK-4
title: Connexion par mot de passe
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T16:27:24Z'
updated_date: '2026-12-06T20:08:45Z'
labels: []
milestone: m-1
dependencies: []
references:
  - plans/hawse/01-slice-foundation-core.plan.md
  - src/routes/web.rs
  - src/models/user.rs
  - src/http/handlers
  - resources/js/pages
modified_files:
  - src/http/handlers/sessions.rs
  - src/http/handlers/registrations.rs
  - src/http/handlers/account.rs
  - src/http/handlers/mod.rs
  - src/routes/web.rs
  - resources/js/pages/auth/Login.tsx
  - resources/js/pages/auth/Register.tsx
  - resources/js/pages/auth/Account.tsx
  - resources/css/app.css
  - resources/js/pages/Welcome.tsx
  - tests/authentication.rs
priority: high
ordinal: 4000
---

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Un compte se crée, se connecte et se déconnecte
- [x] #2 Un mot de passe faux réaffiche le formulaire avec l'erreur de validation
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Suivre la documentation de la version installée pour inscription, connexion et déconnexion avec limitation des tentatives.
2. Construire les formulaires Inertia et raccorder les routes.
3. Vérifier les parcours et les erreurs par des tests HTTP.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Inscription, connexion limitée et déconnexion développées ; compilation Rust et typage frontend réussis. Tests HTTP non validés : la configuration de test utilise actuellement hawse-db et refresh_database a supprimé puis recréé des tables lors du premier essai ; isoler la base de test avant toute relance.

Après isolation TASK-26, les tests HTTP de création de compte, connexion, mot de passe invalide et déconnexion passent ; page de connexion vérifiée en rendu mobile.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Inscription, connexion par mot de passe avec limitation des tentatives et déconnexion. Les tests HTTP couvrent le parcours et les erreurs, et la suite complète passe sur la base de test éphémère.
<!-- SECTION:FINAL_SUMMARY:END -->
