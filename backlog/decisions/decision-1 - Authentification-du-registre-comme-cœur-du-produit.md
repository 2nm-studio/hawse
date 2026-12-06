---
id: decision-1
title: Authentification du registre comme cœur du produit
date: '2026-12-06T19:10:23Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Le produit protège un registre existant ; la connexion à son interface ne suffit pas à contrôler les opérations des clients de registre.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Prioriser l’authentification et l’autorisation des accès au registre avant les fonctions avancées d’exploration ; viser Distribution v2 et v3 et les artefacts OCI, dont les modèles LLM.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Le modèle ACL reste à choisir dans TASK-23 ; vérifier la compatibilité par des tests.
<!-- SECTION:CONSEQUENCES:END -->

