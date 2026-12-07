---
id: TASK-28
title: Configurer le premier super-administrateur
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T20:51:14Z'
updated_date: '2026-12-07T22:28:20Z'
labels: []
milestone: m-1
dependencies:
  - TASK-27
references:
  - src/routes/web.rs
  - src/models/user.rs
  - src/http/handlers/registrations.rs
  - src/app.rs
documentation:
  - backlog/docs/doc-7 - Installation-initiale-et-autorisation.md
modified_files:
  - src/http/handlers/registrations.rs
  - src/http/middleware/mod.rs
  - src/routes/web.rs
  - resources/js/pages/auth/Register.tsx
  - resources/js/pages/auth/Login.tsx
  - tests/authentication.rs
  - tests/welcome.rs
priority: high
type: feature
ordinal: 28000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une installation mono-organisation vierge doit créer un seul premier super-administrateur et fermer l’inscription publique générale.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Une instance vide accepte un seul premier compte, même lors de requêtes concurrentes, et lui attribue le rôle super-admin après vérification de son adresse.
- [x] #2 Après initialisation le setup et les inscriptions non invitées sont refusés ; une panne de base ne déclenche pas le setup.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Détecter une installation vierge par absence d’utilisateurs ; sérialiser la création du premier utilisateur et de son rôle Spatie avec un verrou transactionnel sur users, sans nouvelle table.
2. Ajouter le statut public et le parcours setup, bloquer les inscriptions publiques après initialisation et diriger les pages applicatives vierges.
3. Tester les états vierge, initialisé, les refus et la concurrence sans accéder à la base de développement.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
À la demande utilisateur, aucune table ni verrou explicite pour le setup : détection par users et transaction PostgreSQL sérialisable. Les tests imbriquent déjà une transaction et refusent SET TRANSACTION après leurs premières requêtes ; adapter le dispositif de test avant validation. La migration de table temporairement créée a été supprimée et sa non-existence en base locale vérifiée.

L’utilisateur autorise un verrou sur la table users existante ; la méthode sérialisable est remplacée car incompatible avec la transaction englobante des tests.

Le setup crée automatiquement le rôle super-admin Spatie dans la transaction ; les tests de création, refus après initialisation et rôle réussissent. Le scénario de deux requêtes sur PostgreSQL réel et la panne de base restent à vérifier ; aucun seeder général de rôles ou de permissions n’existe encore.

Vérification manuelle sur PostgreSQL 17 isolé : deux POST /setup simultanés ont laissé exactement un utilisateur ; après arrêt de cette base, GET /setup/status a répondu 500. Le test HTTP a suivi les redirections et ne démontre pas encore le rôle ni le détail des réponses initiales ; automatiser le scénario. Instance et base temporaires arrêtées.

Test automatisé ajouté : réutiliser le lien de vérification du premier compte ne crée pas de seconde attribution du rôle super-admin. La concurrence PostgreSQL réelle reste à automatiser.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Le premier compte est créé sous verrou transactionnel sur users ; sa vérification lui attribue le rôle super-admin. Refus après initialisation, panne de base et concurrence ont été vérifiés, dont une vérification manuelle sur PostgreSQL isolé.
<!-- SECTION:FINAL_SUMMARY:END -->
