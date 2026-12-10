---
id: TASK-6
title: Code à usage unique par e-mail
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T16:27:30Z'
updated_date: '2026-12-10T21:00:00Z'
labels: []
milestone: m-1
dependencies: []
references:
  - plans/hawse/01-slice-foundation-core.plan.md
  - src/http/handlers/sessions.rs
  - src/routes/web.rs
  - src/models/user.rs
  - tests/authentication.rs
  - src/models/login_challenge.rs
  - database/migrations/2026_12_10_201500_create_login_challenges.rs
modified_files:
  - tests/authentication.rs
  - src/models/login_challenge.rs
  - src/models/mod.rs
  - database/migrations/2026_12_10_201500_create_login_challenges.rs
  - src/http/handlers/sessions.rs
  - src/routes/web.rs
  - resources/js/pages/auth/LoginCode.tsx
priority: high
ordinal: 6000
---

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Un code ouvre une session une seule fois
- [x] #2 Un code faux est refusé et plafonné
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Étudier les flux de compte, les e-mails, les sessions et les tests existants.
2. Implémenter le code e-mail à usage unique après mot de passe; ne créer la session qu’après validation du second facteur.
3. Ajouter expiration, usage unique, limitation d’envoi et de tentatives, puis les tests HTTP.
4. Valider l’interface et les tests du parcours d’authentification.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Le login des comptes vérifiés n’ouvre pas de session avant validation du code e-mail. Le défi est stocké avec empreintes, expire en 10 minutes, devient inutilisable après réussite ou 5 erreurs; limites d’envoi et de vérification actives. Vérification: suite complète bun run test (25 réussis, 2 ignorés), bun run types:check, rustfmt ciblé et git diff --check.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Ajout d’un second facteur OTP e-mail obligatoire après le mot de passe, avant création de session, avec expiration, usage unique, plafond de tentatives et limitation de débit. Validation: 25 tests réussis, 2 tests MailDev ignorés; types TypeScript et format Rust ciblé passent.
<!-- SECTION:FINAL_SUMMARY:END -->
