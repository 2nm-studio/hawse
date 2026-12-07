---
id: TASK-31
title: Vérifier l’adresse du premier administrateur
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T21:54:19Z'
updated_date: '2026-12-07T16:18:37Z'
labels: []
milestone: m-1
dependencies:
  - TASK-27
references:
  - TASK-28
  - TASK-32
  - src/http/handlers/registrations.rs
  - src/routes/web.rs
  - src/models/user.rs
modified_files:
  - src/models/user.rs
  - src/http/handlers/registrations.rs
  - src/http/handlers/verifications.rs
  - src/http/handlers/mod.rs
  - src/routes/web.rs
  - resources/js/pages/auth/VerifyEmail.tsx
  - tests/authentication.rs
  - src/testing.rs
  - tests/maildev.rs
priority: high
type: feature
ordinal: 31000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le premier compte ne doit pas disposer des accès administrateur avant validation de son adresse ; la vérification doit utiliser le mail de développement et prévoir un renvoi.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le premier compte reçoit un lien signé temporaire et reste sans accès administrateur tant que son adresse n’est pas vérifiée.
- [x] #2 Un lien valide active le premier administrateur ; un lien falsifié ou expiré est refusé et le renvoi est limité.
- [x] #3 Les tests couvrent les parcours et MailDev reçoit un message lors de la vérification locale.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Créer le compte initial sans rôle administrateur puis envoyer un lien signé et temporaire.
2. Vérifier le lien avec Laravel et attribuer le rôle uniquement après validation ; protéger les routes et limiter les renvois.
3. Tester les liens valides, falsifiés et expirés ainsi que la livraison locale à MailDev.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Tests HTTP réussis : validation, refus des liens altérés et expirés, limitation des renvois ; MailDev a reçu le message de setup en test local.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Le premier compte reçoit un lien temporaire et ne reçoit le rôle super-admin qu’après vérification ; renvoi limité et parcours vérifiés.
<!-- SECTION:FINAL_SUMMARY:END -->
