---
id: TASK-29
title: Inviter les utilisateurs et attribuer leurs permissions
status: To Do
assignee: []
created_date: '2026-12-06T20:51:39Z'
labels: []
milestone: m-1
dependencies:
  - TASK-28
documentation:
  - backlog/docs/doc-7 - Installation-initiale-et-autorisation.md
priority: high
type: feature
ordinal: 29000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Après la première installation le super-administrateur invite les utilisateurs et définit leurs accès ; l’inscription générale ne doit pas contourner cette étape.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Une invitation autorisée par e-mail crée un compte limité aux permissions déléguées après acceptation.
- [ ] #2 Les invitations expirées, révoquées ou déjà utilisées et les délégations excessives sont refusées.
- [ ] #3 Le transport de développement est vérifié avec MailDev et les tests ne transmettent pas de vrai message.
<!-- AC:END -->
