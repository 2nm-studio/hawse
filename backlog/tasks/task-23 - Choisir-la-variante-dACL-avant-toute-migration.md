---
id: TASK-23
title: Choisir la variante d'ACL avant toute migration
status: To Do
assignee: []
created_date: '2026-12-06T16:28:17Z'
updated_date: '2026-12-06T19:14:16Z'
labels: []
milestone: m-5
dependencies: []
references:
  - plans/hawse/05-slice-architecture.plan.md
priority: high
ordinal: 23000
---

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Aucune migration de registre, d'ACL ou de jeton CI n'est mergée avant le choix écrit
<!-- AC:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @codex
created: 2026-12-06T19:14:16Z

---

Préférence exprimée : examiner les bibliothèques ACL populaires, y compris JavaScript si pertinent, et privilégier une syntaxe simple et lisible. Vérifier leur adéquation au contrôle effectif côté serveur Rust avant de retenir une solution ; ne pas présumer qu’une bibliothèque frontend suffit.

---
<!-- COMMENTS:END -->
