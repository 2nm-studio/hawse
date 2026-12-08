---
id: TASK-8
title: Écrans Fluid en Base UI
status: Done
assignee:
  - '@codex'
created_date: '2026-12-06T16:27:35Z'
updated_date: '2026-12-08T15:31:47Z'
labels: []
milestone: m-1
dependencies: []
references:
  - plans/hawse/01-slice-foundation-core.plan.md
  - https://www.fluidfunctionalism.com/docs
modified_files:
  - resources/css/app.css
  - resources/js/components/ui/input.tsx
  - resources/js/pages/auth/Login.tsx
  - resources/js/pages/auth/Register.tsx
  - resources/js/pages/auth/AcceptInvitation.tsx
  - resources/js/pages/auth/Invitations.tsx
  - resources/js/pages/auth/VerifyEmail.tsx
  - resources/js/pages/auth/Account.tsx
priority: high
ordinal: 8000
---

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Les écrans d'auth utilisent les composants Fluid variante Base UI
- [x] #2 Un composant absent de Fluid est ajouté via le registre shadcn
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Définir les rôles de couleur Hawse en graphite et cyan dans les tokens sémantiques existants, avec des variantes clair et sombre cohérentes.
2. Composer les formulaires d’authentification avec les composants Fluid en variante Base UI déjà installés, en utilisant le registre shadcn pour tout composant requis qui manque.
3. Vérifier visuellement les écrans et lancer seulement le contrôle frontend ciblé nécessaire.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Palette graphite/cyan appliquée aux tokens sémantiques et à la page d’accueil. Boutons Fluid Base UI réutilisés dans les écrans d’authentification ; Input ajouté depuis le registre shadcn avec Bunx à resources/js/components/ui/input.tsx. Vérification visuelle dans le navigateur de la page d’accueil, des cartes Accès/Exploration et du formulaire de connexion. Aucun test lancé, conformément à la demande. Le serveur reste actif via bun run dev.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Écrans d’authentification composés avec les composants Fluid Base UI et Input du registre shadcn, rangé dans resources/js/components/ui. Palette graphite/cyan appliquée. Vérification visuelle navigateur réussie ; aucun test lancé à la demande.
<!-- SECTION:FINAL_SUMMARY:END -->
