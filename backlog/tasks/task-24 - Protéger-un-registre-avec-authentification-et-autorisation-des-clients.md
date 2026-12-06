---
id: TASK-24
title: Protéger un registre avec authentification et autorisation des clients
status: To Do
assignee: []
created_date: '2026-12-06T19:10:33Z'
updated_date: '2026-12-06T21:16:40Z'
labels: []
dependencies:
  - TASK-23
  - TASK-28
references:
  - ../deploy/standard/registry/config.yml
documentation:
  - backlog/docs/doc-8 - Langage-métier-et-autorisation-du-registre.md
priority: high
type: feature
ordinal: 100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le cœur du produit est de placer un contrôle d’accès devant un registre existant : authentifier les personnes et les clients machine, puis limiter leurs opérations sur les dépôts. La connexion à l’interface seule ne protège pas les accès Docker. Le choix des ACL reste ouvert dans TASK-23.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Un client Docker authentifié peut accéder à un dépôt autorisé sur un registre de test configuré avec le service de jetons du produit.
- [ ] #2 Une identité absente, invalide ou sans droit ne peut pas effectuer une opération protégée ; les droits accordés ne dépassent pas son périmètre autorisé.
- [ ] #3 Les scénarios autorisés et refusés sont vérifiés de bout en bout et la configuration du registre est documentée.
<!-- AC:END -->
