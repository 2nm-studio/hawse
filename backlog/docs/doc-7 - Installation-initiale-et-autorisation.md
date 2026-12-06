---
id: doc-7
title: Installation initiale et autorisation
type: specification
created_date: '2026-12-06T20:48:06Z'
updated_date: '2026-12-06T20:50:44Z'
---
# Installation initiale et autorisation

## Contexte et périmètre
Une installation Hawse sert une seule organisation. Aucun modèle entreprise, tenant ou équipe ne doit être créé pour ce parcours. La page de présentation reste descriptive : le produit protège un registre et son exploration est secondaire.

## Première installation
- Une instance sans utilisateur dirige les pages applicatives vers un écran de configuration ; les ressources statiques, la santé, et les endpoints nécessaires au setup restent accessibles. Les requêtes API et clients machine reçoivent une réponse explicite adaptée plutôt qu’une redirection HTML aveugle.
- Un endpoint public, sans données sensibles, indique uniquement si le setup est nécessaire. Les erreurs de base ne doivent jamais être interprétées comme une installation vierge.
- Le formulaire de setup crée le premier compte et lui attribue le rôle super-admin, dans une opération atomique. Une protection contre les requêtes concurrentes garantit qu’un seul premier compte peut être créé ; le serveur refuse tout nouvel appel après initialisation, même sans passer par l’interface.
- L’inscription publique actuelle doit être désactivée ou réservée au setup et aux invitations ; après initialisation, la connexion reste accessible.

## Invitations
- Un utilisateur autorisé invite une personne par adresse e-mail et choisit les rôles et/ou permissions qu’elle recevra. Une invitation possède un secret aléatoire, une expiration, une utilisation unique et une révocation ; seul son condensat est persisté.
- L’acceptation vérifie le destinataire et crée le compte ainsi que ses droits atomiquement. Invitations expirées, utilisées, révoquées ou mal formées sont refusées. Les droits attribués ne peuvent dépasser ceux que l’émetteur a le droit de déléguer.
- MailDev est le serveur SMTP local pour le développement ; Laravel Rust 0.2 ne fournit pas de transport SMTP natif, donc intégrer et tester un transport approprié. Aucun envoi réel requis pour les tests automatisés.

## Permissions
- Utiliser le paquet officiel spatie-laravel-permission pour Rust avec la version de Laravel Rust installée, après résolution et tests de compatibilité. Une installation est une seule organisation ; désactiver la fonctionnalité teams.
- Les permissions sont nommées action.ressource en minuscules, par exemple invite.users, manage.roles, read.repositories. Les rôles regroupent les permissions ; l’autorisation opérationnelle vérifie les permissions plutôt que les noms des rôles.
- Le premier super-admin dispose de tous les droits via un mécanisme explicite centralisé et testé ; les vérifications de ressource passent par les policies Laravel quand elles s’appliquent, avec middleware pour les protections transversales. Protéger la modification ou la suppression du dernier super-admin.
- Refus par défaut, contrôle côté serveur, audit des décisions sensibles, absence d’escalade de privilèges ; aucune information de permission sensible dans les erreurs publiques.
- Les permissions d’interface ne remplacent pas les scopes de registre : le futur service de jetons Distribution devra vérifier identité, opération et périmètre de dépôt avant de délivrer les droits autorisés.

## Ordre de livraison
1. Vérifier le paquet et intégrer ses migrations, son provider et les tests de policies.
2. Livrer le setup atomique et désactiver l’inscription publique non invitée.
3. Livrer invitations, délégation contrôlée et transport SMTP local MailDev.
4. Intégrer les permissions de registre après le choix des ACL et avant émission de jetons.

## Scénarios de validation
Base vide, base indisponible, deux premiers comptes concurrents, nouvel essai après setup, route publique et endpoint JSON, utilisateur non authentifié, super-admin, utilisateur autorisé et non autorisé, attribution excessive refusée, invitation expirée/utilisée/révoquée, révocation du dernier super-admin refusée, notification reçue par le transport de test et absence de fuite de secrets.

Références : https://spatie.be/docs/laravel-permission-rust/v1/installation-laravel ; TASK-23 et TASK-24. Les règles détaillées de périmètre des dépôts restent à trancher dans TASK-23.
