---
id: TASK-32
title: Ajouter le transport SMTP pour MailDev
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T21:54:34Z'
updated_date: '2026-12-07T22:17:40Z'
labels: []
milestone: m-1
dependencies: []
references:
  - src/app.rs
  - .env.example
modified_files:
  - Cargo.toml
  - Cargo.lock
  - src/mail.rs
  - src/lib.rs
  - src/app.rs
  - .env.example
  - .env
  - tests/maildev.rs
  - scripts/test.ts
  - README.md
priority: high
type: feature
ordinal: 32000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
La vérification d’adresse et les invitations doivent envoyer des messages à MailDev en développement ; Laravel Rust ne fournit pas de transport SMTP intégré.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 L’application envoie un message via SMTP vers MailDev avec une configuration locale documentée.
- [x] #2 La configuration des tests continue de neutraliser les envois et les erreurs de transport sont remontées.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Ajouter un transport SMTP compatible Laravel Rust 0.2, avec une bibliothèque SMTP existante.
2. Configurer MailDev uniquement pour le développement et garder les fakes de test.
3. Vérifier la livraison locale et les erreurs sans envoyer de courrier externe.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Envoi SMTP vérifié dans MailDev avec le parcours setup. Les tests utilisent le transport log ou un fake. Le journal du worker a confirmé la propagation Connection refused et les nouvelles tentatives lorsque MailDev était arrêté ; le message a été relancé puis livré.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Transport SMTP local MailDev avec lettre, configuration documentée et isolation des tests ; livraison et remontée des erreurs observées.
<!-- SECTION:FINAL_SUMMARY:END -->
