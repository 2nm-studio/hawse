---
id: TASK-29
title: Inviter les utilisateurs et attribuer leurs permissions
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T20:51:39Z'
updated_date: '2026-12-10T23:43:49Z'
labels: []
milestone: m-1
dependencies:
  - TASK-28
documentation:
  - backlog/docs/doc-7 - Installation-initiale-et-autorisation.md
modified_files:
  - database/migrations/2026_12_08_010000_create_invitations.rs
  - src/models/invitation.rs
  - src/models/mod.rs
  - Cargo.toml
  - Cargo.lock
  - src/http/handlers/invitations.rs
  - src/http/handlers/invitation_acceptances.rs
  - src/http/handlers/mod.rs
  - src/routes/web.rs
  - src/http/handlers/account.rs
  - resources/js/pages/auth/Account.tsx
  - resources/js/pages/auth/Invitations.tsx
  - resources/js/pages/auth/AcceptInvitation.tsx
  - tests/invitations.rs
priority: high
type: feature
ordinal: 29000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Après la première installation le super-administrateur invite les utilisateurs et définit leurs accès ; l’inscription générale ne doit pas contourner cette étape.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Une invitation autorisée par e-mail crée un compte limité aux permissions déléguées après acceptation.
- [x] #2 Les invitations expirées, révoquées ou déjà utilisées et les délégations excessives sont refusées.
- [x] #3 Le transport de développement est vérifié avec MailDev et les tests ne transmettent pas de vrai message.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Enregistrer des invitations à usage unique et expirables, en conservant une empreinte du secret. 2. Permettre aux administrateurs autorisés de les créer et révoquer par e-mail. 3. Accepter atomiquement une invitation et attribuer seulement les permissions déléguées. 4. Ajouter les écrans et vérifier les scénarios essentiels.

Permettre aux membres authentifiés de consulter la liste des membres ; limiter la liste des invitations et les actions d’invitation aux comptes ayant invite.users.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Stockage préparé pour invitation à usage unique, expiration, révocation et permissions ; aucun parcours d’envoi ni d’acceptation n’est encore exposé.

Parcours d’invitation ajouté : envoi, création du compte par lien à usage unique, permission déléguée, expiration et révocation. Vérifications ciblées avec mail simulé : acceptation, réutilisation refusée, révocation, expiration et refus de délégation excessive. La réception spécifique par MailDev reste à vérifier.

La page Membres est maintenant lisible par les comptes authentifiés sans permission invite.users. Pour ces comptes, seuls les membres sont chargés et affichés ; invitations et actions restent réservées aux comptes autorisés. Vérifié : bun run types:check et cargo check.

Le serveur corrigé a été recompilé et relancé sur 127.0.0.1:8540. Vérification HTTP non authentifiée : /invitations redirige vers /login (302), comportement attendu ; le navigateur connecté n’était pas accessible à l’agent pour le test visuel.

Vérification finale: bun run test --test invitations passed (2/2); les tests gardent mail::fake et ne transmettent aucun message externe. MailDev local démarré sur 127.0.0.1:1025; HAWSE_TEST_MAILDEV=1 MAIL_MAILER=maildev bun run test --test maildev -- --ignored passed (2/2), dont le parcours de vérification de compte. Les messages de smoke test sont destinés à des adresses example.test et restent dans MailDev.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Le flux d’invitation autorise l’envoi et l’acceptation d’un lien à usage unique, limite le compte aux permissions déléguées, et refuse les liens réutilisés, expirés ou révoqués ainsi que les délégations excessives. Les tests d’invitation utilisent mail::fake; le transport SMTP local et le parcours d’e-mail de développement passent via MailDev. Vérifié: tests invitations 2/2 et MailDev 2/2.
<!-- SECTION:FINAL_SUMMARY:END -->
