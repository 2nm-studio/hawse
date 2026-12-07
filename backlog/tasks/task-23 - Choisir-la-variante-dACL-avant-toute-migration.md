---
id: TASK-23
title: Choisir la variante d'ACL avant toute migration
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T16:28:17Z'
updated_date: '2026-12-07T22:27:41Z'
labels: []
milestone: m-5
dependencies: []
references:
  - plans/hawse/05-slice-architecture.plan.md
  - decision-2
priority: high
ordinal: 23000
---

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Aucune migration de registre, d'ACL ou de jeton CI n'est mergée avant le choix écrit
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Comparer le modèle et le matching réellement utilisés par Registryo aux scopes Distribution et aux besoins Hawse. 2. Documenter une proposition de modèle simple, les choix de motifs, le rôle de Spatie et les limites. 3. Vérifier les conséquences pour les identités et la future migration avant implémentation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Registryo stocke user, type, name et actions ; il applique SQLite GLOB au nom puis calcule l’intersection des actions demandées et accordées. La configuration Distribution indique realm, service, issuer et certificat de confiance.

Proposition de décision decision-2 : règles par identité et dépôt, actions réunies puis intersectées avec les scopes ; Spatie pour les permissions d’administration. La syntaxe des motifs et les identités machine restent à préciser avant migration.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @codex
created: 2026-12-06T19:14:16Z

---

Préférence exprimée : examiner les bibliothèques ACL populaires, y compris JavaScript si pertinent, et privilégier une syntaxe simple et lisible. Vérifier leur adéquation au contrôle effectif côté serveur Rust avant de retenir une solution ; ne pas présumer qu’une bibliothèque frontend suffit.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Modèle ACL choisi : règles explicites par identité et périmètre de dépôt, actions intersectées avec les scopes Distribution ; Spatie protège l’administration. La syntaxe précise des motifs et les identités machine seront définies pendant leur implémentation.
<!-- SECTION:FINAL_SUMMARY:END -->
