---
id: doc-8
title: Langage métier et autorisation du registre
type: specification
created_date: '2026-12-06T21:15:05Z'
updated_date: '2026-12-06T21:15:29Z'
---
# Langage métier et autorisation du registre

## Pourquoi
Hawse est le service d’autorisation et l’interface d’administration placés auprès d’un registre Distribution existant. Son objectif central : traduire les droits définis par l’organisation en autorisations réellement appliquées aux opérations des clients Docker et CI. La connexion au site établit une identité ; elle ne prouve pas, à elle seule, qu’un client peut accéder au registre. L’exploration vient après ce parcours métier.

## Vocabulaire commun
- **Instance Hawse** : une installation pour une organisation, sans notion de tenant à ce stade.
- **Registre** : service qui stocke et distribue les contenus OCI ; il reste un service distinct de Hawse.
- **Dépôt / repository** : espace nommé dans le registre, auquel s’appliquent les opérations autorisées.
- **Image** : artefact destiné notamment à l’exécution de conteneurs.
- **Artefact OCI** : contenu stocké selon les conventions OCI, par exemple une image ou certains modèles ; le format réellement supporté doit être vérifié.
- **Manifest / manifeste** : document décrivant une image ou un artefact et référençant sa configuration ou ses couches.
- **Layer / couche** : blob de contenu référencé par un manifeste.
- **Utilisateur** : identité humaine de l’installation ; le premier compte administrera les droits.
- **Client Docker ou CI** : logiciel qui demande l’accès au registre, pour tirer ou pousser un contenu.
- **Authentification** : vérification de l’identité présentée à Hawse ; le mécanisme exact dépend du client.
- **Autorisation** : décision sur les opérations qu’une identité peut effectuer sur une ressource donnée.
- **Permission d’interface** : droit d’effectuer une action dans Hawse, nommé action.ressource, par exemple invite.users. Elle ne donne pas automatiquement accès à un dépôt.
- **ACL / règle d’accès registre** : association entre une identité, un périmètre de ressource et les opérations accordées. Son stockage et sa syntaxe définitifs restent ouverts.
- **Scope / portée demandée** : ressource et liste d’actions demandées par le registre, par exemple repository:team/app:pull,push.
- **Realm** : URL du service de jetons indiquée au client par le registre lors de sa demande d’authentification.
- **Jeton de registre** : jeton signé remis au client, contenant seulement les accès accordés et accepté par le registre selon sa configuration de confiance.
- **Service / audience** : identifiant du registre destinataire du jeton ; à distinguer de l’URL du realm.
- **Issuer / émetteur** : identité du service qui signe le jeton ; le registre la vérifie avec le certificat de confiance.

## Parcours visé
1. Un administrateur configure Distribution pour faire confiance à Hawse comme service de jetons et définit les droits d’une identité sur les dépôts.
2. Le client contacte le registre ; celui-ci le dirige vers le realm Hawse en précisant le service et le scope demandé.
3. Hawse authentifie l’identité, évalue ses règles et réduit les actions demandées aux actions autorisées.
4. Hawse signe un jeton portant ces droits ; le client le présente au registre, qui vérifie le jeton et applique ses droits.
5. Un pull ou push autorisé réussit ; une identité inconnue, une signature non fiable ou un droit absent ne doit pas permettre l’opération protégée.

## Base observée dans Registryo
Le fichier d’exemple Registryo deploy/standard/registry/config.yml déclare auth.token.realm, service, issuer et rootcertbundle. Son modèle ACLEntry associe un utilisateur, un type de ressource, un nom et des actions ; l’évaluation compare le périmètre demandé aux règles et conserve l’intersection des actions. Registryo signe des jetons RS256. Ce comportement et cette configuration servent de référence fonctionnelle, pas de schéma imposé ni de code à recopier.

## Décisions ouvertes
Le schéma des règles, la gestion des identités machine, la durée et rotation des jetons, les restrictions sur les motifs, l’installation des certificats et la migration des données existantes restent à définir et à tester. Spatie gère les permissions de l’application ; la correspondance avec les règles de dépôts doit être spécifiée dans TASK-23 avant les migrations concernées. La réalisation complète du parcours est suivie par TASK-24.
