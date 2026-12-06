---
id: TASK-1
title: Définir le langage métier du registre et de l’autorisation
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T16:27:16Z'
updated_date: '2026-12-06T21:17:03Z'
labels: []
milestone: m-0
dependencies: []
references:
  - plans/hawse/00-master-architecture.plan.md
  - ../deploy/standard/registry/config.yml
  - ../backend/main/scope.py
documentation:
  - backlog/docs/doc-8 - Langage-métier-et-autorisation-du-registre.md
modified_files:
  - plans/hawse/00-master-architecture.plan.md
priority: high
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le vocabulaire doit distinguer la connexion à Hawse de l’autorisation accordée aux clients Docker. Partir du fonctionnement Registryo et de sa configuration de registre, puis expliciter les termes sans figer le schéma.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le glossaire explique registre, dépôt, image, artefact, manifeste, couche, utilisateur, client Docker ou CI, permission, ACL, scope, realm et jeton.
- [x] #2 Le glossaire relie chaque terme au parcours de connexion Docker et distingue droits de l’interface et droits du registre.
- [x] #3 Les écarts entre comportement observé de Registryo et choix encore ouverts de Hawse sont explicites, sans créer de table.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Relever les concepts et le flux Registryo à partir de sa configuration et de ses comportements observables.
2. Écrire un glossaire et un parcours Docker distincts des permissions de l’interface.
3. Vérifier le document et relier les tâches du cœur produit.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Glossaire métier et parcours Docker documentés à partir de la configuration et des comportements observés dans Registryo ; plan maître recentré sur l’autorisation du registre, sans nouvelle table de domaine.
<!-- SECTION:FINAL_SUMMARY:END -->
