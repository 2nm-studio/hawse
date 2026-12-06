---
id: TASK-25
title: Vérifier la prise en charge des artefacts OCI et modèles LLM
status: To Do
assignee: []
created_date: '2026-12-06T19:10:44Z'
labels: []
dependencies:
  - TASK-15
priority: high
type: feature
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le support de Distribution v3 vise notamment les artefacts récents et les modèles LLM, en plus des images de conteneurs. La compatibilité dépend des formats et des media types réels ; elle doit être vérifiée plutôt que déduite du numéro de version.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Des exemples représentatifs d’image OCI et de modèle LLM sont publiés et récupérés sur un registre de test compatible, avec leurs digests intacts.
- [ ] #2 Les formats et media types vérifiés, ainsi que leurs limites et le comportement des types inconnus, sont documentés.
<!-- AC:END -->
