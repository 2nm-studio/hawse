---
id: TASK-28
title: Configurer le premier super-administrateur
status: To Do
assignee: []
created_date: '2026-12-06T20:51:14Z'
labels: []
milestone: m-1
dependencies:
  - TASK-27
documentation:
  - backlog/docs/doc-7 - Installation-initiale-et-autorisation.md
priority: high
type: feature
ordinal: 28000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une installation mono-organisation vierge doit créer un seul premier super-administrateur et fermer l’inscription publique générale.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Une instance vide ouvre le setup et crée atomiquement un unique premier super-admin, y compris lors de requêtes concurrentes.
- [ ] #2 Après initialisation le setup et les inscriptions non invitées sont refusés ; une panne de base ne déclenche pas le setup.
<!-- AC:END -->
