---
id: TASK-26
title: Isoler la base PostgreSQL des tests
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T20:04:37Z'
updated_date: '2026-12-06T20:08:05Z'
labels: []
dependencies: []
references:
  - src/testing.rs
  - scripts/pglite-server.ts
  - package.json
modified_files:
  - src/testing.rs
  - scripts/test.ts
  - package.json
  - README.md
priority: high
type: bug
ordinal: 26000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Les tests utilisaient la base locale de développement : la préparation du schéma peut supprimer ses tables. Une exécution de test doit disposer de son propre serveur et ne jamais reprendre la configuration de développement.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 La commande de test démarre une base distincte éphémère puis arrête son serveur à la fin, y compris en cas d’échec.
- [x] #2 Un lancement direct sans configuration de test sûre échoue sans toucher à la base de développement.
- [x] #3 Les tests du projet et les instructions de lancement sont vérifiés avec la base isolée.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Forcer une configuration de test dédiée sans reprise du .env de développement.
2. Lancer PGLite en mémoire pour la durée des tests et arrêter le serveur à la sortie.
3. Vérifier les garde-fous et les tests, puis documenter la commande.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Serveur PGLite en mémoire dédié au port 55432 lancé par bun run test et arrêté à la fin ; environnement de test isolé et garde-fou contre un cargo test direct. Suite complète réussie, refus direct et libération du port après échec vérifiés. Tests séquentiels requis par PGLite.
<!-- SECTION:FINAL_SUMMARY:END -->
