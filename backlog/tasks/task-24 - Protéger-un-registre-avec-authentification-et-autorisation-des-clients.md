---
id: TASK-24
title: Protéger un registre avec authentification et autorisation des clients
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T19:10:33Z'
updated_date: '2026-12-09T17:12:17Z'
labels: []
dependencies:
  - TASK-23
  - TASK-28
references:
  - ../deploy/standard/registry/config.yml
  - decision-2
  - src/http/handlers/registry_tokens.rs
  - src/registry.rs
documentation:
  - backlog/docs/doc-8 - Langage-métier-et-autorisation-du-registre.md
modified_files:
  - src/registry.rs
  - src/lib.rs
  - database/migrations/2026_12_07_230000_create_registry_access_rules.rs
  - src/models/registry_access_rule.rs
  - src/models/mod.rs
  - Cargo.toml
  - Cargo.lock
  - tests/registry_access.rs
  - src/config/services.rs
  - .env.example
  - src/http/handlers/registry_tokens.rs
  - src/http/handlers/mod.rs
  - src/routes/web.rs
  - README.md
  - src/http/handlers/registry_rules.rs
  - resources/js/pages/registry/Rules.tsx
  - resources/js/pages/auth/Account.tsx
  - src/http/handlers/account.rs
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
- [x] #1 Un client Docker authentifié peut accéder à un dépôt autorisé sur un registre de test configuré avec le service de jetons du produit.
- [x] #2 Une identité absente, invalide ou sans droit ne peut pas effectuer une opération protégée ; les droits accordés ne dépassent pas son périmètre autorisé.
- [x] #3 Les scénarios autorisés et refusés sont vérifiés de bout en bout et la configuration du registre est documentée.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Implémenter le protocole GET de jetons Distribution et la lecture des scopes. 2. Authentifier les clients et calculer les droits par dépôt. 3. Signer les jetons avec une bibliothèque Rust et documenter la configuration Distribution. 4. Vérifier un parcours Docker réel autorisé et refusé.

5. Utiliser une instance Hawse et une base isolées avec Distribution v3, puis vérifier docker login, push et pull autorisés et refusés ; corriger les écarts observés.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Module initial de représentation des scopes et d’intersection des actions ajouté ; il ne délivre pas encore de jeton et ne protège pas encore le registre.

Ajout du stockage des règles de dépôt par utilisateur (type, motif et actions). La gestion des règles, leur évaluation et le serveur de jetons restent à implémenter ; aucun accès registre n’est encore activé.

Calcul des droits : lecture des règles du seul utilisateur et type de ressource, motifs glob, union des actions reconnues puis intersection avec la demande ; motif invalide refusé.

Authentification des identifiants utilisateur ajoutée pour le registre, sans session navigateur et limitée aux comptes vérifiés ; vérification ciblée réussie. Le point HTTP et la signature des jetons restent à implémenter.

Signature RS256 ajoutée avec jsonwebtoken : issuer, subject, audience, durée 5 minutes, identifiant et droits. Le point HTTP et la configuration de confiance ne sont pas encore reliés ; validation de compatibilité Distribution nécessaire.

Route GET /v1/auth/ ajoutée : identifiants Basic vérifiés, service contrôlé, scopes répétés réduits aux droits, signature RS256 configurée par chemin. Refus sans identifiants vérifié ; test avec vrai registre et administration ACL restent nécessaires.

Administration des règles ajoutée : liste, création et suppression, protégées par une policy Spatie ; test du refus pour un utilisateur non autorisé et du cycle création/suppression réussi.

Instructions ajoutées pour calculer le kid depuis le certificat RSA et relier realm, service, issuer et rootcertbundle. Aucune image Distribution locale déjà présente ; la compatibilité réelle reste à vérifier.

Vérification du point HTTP avec clé RSA temporaire : le jeton émis vérifie issuer et audience et ne contient que pull lorsque pull,push est demandé mais seul pull est accordé. Le parcours avec Distribution réel reste à vérifier.

Vérification isolée avec Distribution 3.1.3 : docker login, push et pull autorisés réussis ; identité incorrecte et accès anonyme refusés, push sur dépôt non autorisé refusé. Un nouveau jeton pull seul est refusé pour un upload. Un jeton déjà émis reste valable cinq minutes après changement des règles. La formule kid précédemment documentée est rejetée par v3 ; README corrigé avec empreinte JWK. Distribution v2 reste à vérifier.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Parcours de jetons Hawse vérifié avec Docker et Distribution 3.1.3 sur une base isolée : accès autorisés et refusés, y compris limitation du scope. Documentation corrigée pour le kid JWK v3 et la validité de cinq minutes. La compatibilité Distribution v2 reste à vérifier dans TASK-15.
<!-- SECTION:FINAL_SUMMARY:END -->
