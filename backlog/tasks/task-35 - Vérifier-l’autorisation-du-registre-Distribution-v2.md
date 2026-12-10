---
id: TASK-35
title: Vérifier l’autorisation du registre Distribution v2
status: Done
assignee:
  - '@codex'
created_date: '2026-12-09T17:14:13Z'
updated_date: '2026-12-09T22:54:06Z'
labels: []
dependencies:
  - TASK-24
references:
  - README.md
  - src/registry.rs
modified_files:
  - README.md
priority: high
type: task
ordinal: 35000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le parcours de jetons Hawse a été vérifié sur Distribution v3 ; les déploiements existants en v2 doivent aussi pouvoir protéger leurs dépôts. TASK-15 couvre la lecture des catalogues, pas cette autorisation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Avec un registre Distribution v2 réel, un client Docker authentifié peut pousser et tirer un dépôt autorisé.
- [x] #2 Les identifiants invalides, accès anonymes et opérations hors périmètre sont refusés.
- [x] #3 La configuration de confiance et l’identifiant de clé compatibles v2 sont documentés et les résultats des tests enregistrés.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Démarrer Hawse et Distribution v2 avec une base, une clé et des identités de test isolées. 2. Vérifier les opérations Docker autorisées et refusées et corriger les écarts constatés. 3. Documenter la configuration vérifiée et enregistrer les résultats.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Test isolé sur registry:2 : docker login, push et pull autorisés réussis ; identifiants invalides, accès anonyme et push hors périmètre refusés. Le kid libtrust calculé depuis le certificat fonctionne avec rootcertbundle ; documentation v2 et v3 complétée.

Version testée : Distribution 2.8.3, image registry:2 digest sha256:a3d8aaa63ed8681a604f1dea0aa03f100d5895b6a58ace528858a7b332415373.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Autorisation vérifiée avec Docker et Distribution 2.8.3 sur une base isolée : login, push et pull autorisés, refus des identifiants invalides, des accès anonymes et du push hors périmètre. Le README documente le calcul du kid libtrust et le chemin de configuration v2.
<!-- SECTION:FINAL_SUMMARY:END -->
