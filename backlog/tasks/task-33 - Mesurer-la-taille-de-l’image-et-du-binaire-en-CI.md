---
id: TASK-33
title: Mesurer la taille de l’image et du binaire en CI
status: Done
assignee:
  - '@codex'
created_date: '2026-12-07T20:19:18Z'
updated_date: '2026-12-07T20:26:53Z'
labels: []
dependencies: []
references:
  - .github/workflows/ci.yml
modified_files:
  - .github/workflows/ci.yml
priority: medium
type: enhancement
ordinal: 33000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le build distant réussit mais ne charge ni ne publie son image : la taille réelle de Hawse et de son binaire reste inconnue.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le job image affiche la taille non compressée de l’image et du binaire dans le résumé GitHub sans publication.
- [x] #2 Le build reste distant et ne lance pas Docker sur la machine de développement.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Charger l’image dans le moteur du runner après le build, mesurer son image et extraire le binaire sans démarrer le service, puis publier les mesures dans le résumé du job.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
GitHub Actions 47910783559 : système de fichiers exporté 150429184 octets, binaire 63548064 octets ; build distant réussi sans publication.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Le job distant charge l’image et publie dans son résumé la taille du binaire et du système de fichiers exporté non compressé ; aucune construction Docker locale ni publication.
<!-- SECTION:FINAL_SUMMARY:END -->
