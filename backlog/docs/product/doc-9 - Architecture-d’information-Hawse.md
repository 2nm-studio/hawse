---
id: doc-9
title: Architecture d’information Hawse
type: specification
created_date: '2026-12-08T15:58:47Z'
updated_date: '2026-12-08T16:00:40Z'
---
# Architecture d’information Hawse

## Cap et vocabulaire

Hawse est l’interface d’autorisation d’un registre CNCF Distribution existant, compatible v2 et v3. Le travail de la console suit cet ordre : **identité → autorisation réellement appliquée au registre → exploration des artefacts**. L’installation est unique, sans notion de tenant ou d’organisation dans le modèle actuel. La première personne devient administratrice ; les autres sont invitées et reçoivent les droits délégués.

| Acteur | Besoin dans le produit |
| --- | --- |
| Super-administrateur | Configurer les accès, inviter des utilisateurs et administrer l’installation. |
| Utilisateur invité | Accéder aux fonctions Hawse permises par ses permissions. |
| Client Docker/CI | Présenter ses identifiants et demander un scope de dépôt ; recevoir uniquement les actions accordées. |
| Registre Distribution | Rediriger vers le realm Hawse puis vérifier le jeton signé. |

Une permission d’interface et une règle d’accès au dépôt sont deux objets différents. Les rôles regroupent les permissions Hawse ; ils ne remplacent pas les règles qui limitent pull, push et delete par ressource.

## Sitemap et navigation

```mermaid
flowchart TB
  public[Pages publiques]
  subgraph first[Accès et première installation]
    setup[Premier setup]
    login[Connexion]
    verify[Vérifier l’adresse]
    accept[Accepter une invitation]
    errors[Erreurs et récupération]
  end
  subgraph console[Console Hawse]
    overview[Vue d’ensemble]
    registry[Registre]
    repos[Catalogue des dépôts]
    detail[Dépôt et artefacts]
    access[Accès au registre]
    rules[Règles d’accès]
    tester[Testeur de règles]
    citokens[Jetons CI]
    people[Utilisateurs et invitations]
    activity[Activité]
    command[Palette de commandes]
    copilot[Tiroir copilote]
  end
  public --> setup
  public --> login
  public --> accept
  setup --> verify
  login --> overview
  verify --> overview
  accept --> overview
  overview --> repos
  registry --> repos
  registry --> access
  repos --> detail
  access --> rules
  access --> tester
  access --> citokens
  overview --> people
  overview --> activity
  command -. raccourci global .-> repos
  copilot -. raccourci global .-> detail
  errors -. retour sûr .-> public
  errors -. retour sûr .-> overview
```

### Shell de la console desktop

- **Barre latérale persistante** : Vue d’ensemble ; Registre — Dépôts, Accès au registre ; Utilisateurs — Membres, Invitations ; Activité. Le lien Jetons CI apparaît sous Accès au registre et porte un indicateur d’aperçu jusqu’à son implémentation.
- **Barre supérieure** : titre et fil d’Ariane, recherche/palette `⌘K` ou `Ctrl+K`, ouverture du copilote `⌘J` ou `Ctrl+J`, profil et déconnexion.
- **Navigation locale** : onglets seulement entre contenus frères, par exemple Résumé/Tags/Manifeste dans un dépôt et Règles/Testeur/Jetons CI dans Accès au registre.
- **Contenu** : canvas fluide pour tableaux, filtres, listes et détails. Les listes de dépôts et règles sont des vues de travail, pas des cartes marketing dans une colonne centrale.

### Écrans, routes et statut

| Route ou surface | Libellé | Statut produit |
| --- | --- | --- |
| `/` | Présentation Hawse | Existe ; conserver l’accès direct à l’espace lorsque la session est ouverte. |
| `/setup` et `/setup/status` | Premier setup | Setup existe ; adapter son expérience au premier administrateur. L’endpoint status reste une réponse JSON, pas une page. |
| `/login` | Connexion | Connexion par mot de passe existe ; lien magique, code e-mail et Google sont prévus par TASK-5 à TASK-7. |
| `/verify-email` | Vérifier l’adresse | Existe ; en faire une étape claire, avec renvoi de lien et sortie. |
| `/invitations/{token}` | Accepter l’invitation | Existe ; afficher l’adresse destinataire et la création de compte comme un parcours dédié. |
| `/account` | Vue d’ensemble | Existe comme page compte minimale ; devient le point d’entrée de la console sans changer l’URL. |
| `/repositories` | Dépôts | Catalogue existe ; recherche et choix cartes/tableau sont suivis par TASK-12. V2/V3 par TASK-15. |
| `/repositories/{name}` | Dépôt | Page et tags existent ; manifeste, plateformes, pull et referrers restent à compléter (TASK-13, 14, 16, 21, 22). |
| `/registry/rules` | Accès au registre | Gestion des règles existe ; clarifier périmètre, droits et actions. |
| `/invitations` | Utilisateurs et invitations | Envoi et acceptation existent ; afficher les états en attente, acceptées, expirées et révoquées. |
| `/registry/rules` · onglet Testeur | Tester une règle | Prévu par TASK-18 ; aperçu jusqu’au raccordement réel. |
| `/registry/ci-tokens` | Jetons CI | Prévu par TASK-18 ; aperçu, clairement signalé. |
| `/activity` | Activité | Prévu par TASK-17 ; aperçu de `push`, `pull` et `delete`. |
| Palette globale | Rechercher et agir | Prévue par TASK-11 ; résultats contextualisés pour dépôts et navigation. |
| Tiroir copilote global | Inspecter un tag | Prévu par TASK-19/20/22 ; mêmes actions métier que les pages quand le backend le permet. |
| État 404, 403, 503 | Page introuvable, accès refusé, registre indisponible | Route 404 existe ; concevoir des sorties et liens cohérents pour chaque erreur. |

## Parcours

### Premier administrateur

```mermaid
sequenceDiagram
  actor A as Administrateur
  participant H as Hawse
  A->>H: Ouvre l'installation vierge
  H-->>A: Présente le setup initial
  A->>H: Crée le premier compte
  H-->>A: Envoie le lien de vérification
  A->>H: Vérifie l'adresse et se connecte
  H-->>A: Vue d'ensemble puis configuration des accès
```

La condition de première installation reste l’absence d’utilisateur. L’interface explique que le premier compte devient super-administrateur ; elle ne présente pas de création d’organisation.

### Invitation et délégation

L’administrateur ouvre Utilisateurs, invite une adresse, choisit uniquement les permissions qu’il peut déléguer ; la personne reçoit son lien, accepte, crée son compte, vérifie son adresse, puis arrive dans Hawse avec les droits accordés. Les états d’invitation restent visibles et chaque état a une action cohérente.

### Client Docker/CI et autorisation

Un client demande au registre un scope dépôt/action ; Distribution le redirige vers le realm Hawse ; Hawse authentifie le client, évalue les règles et signe un jeton avec l’intersection autorisée ; le registre valide ce jeton et autorise ou refuse l’opération. Cette responsabilité reste le centre de la vue Accès au registre.

### Exploration

La personne cherche ou parcourt les dépôts, ouvre un dépôt, puis consulte tags, manifestes, plateformes, layers, descriptions et referrers lorsque le registre les fournit. Les modèles LLM et autres artefacts OCI sont présentés comme types d’artefacts, pas comme un deuxième produit.

### Arrivée directe et erreur

Chaque page conserve la navigation globale et un titre qui confirme la destination. Un lien profond vers un dépôt inexistant renvoie vers un 404 avec retour au catalogue ; un compte sans permission voit une explication et une issue sûre ; un registre absent ou indisponible montre son statut et les prochaines actions possibles. Ne pas confondre « aucun résultat » avec une erreur.

## Données et prototype réutilisable

Les composants de page restent des pages Inertia et acceptent des props TypeScript explicites. Les écrans déjà reliés au backend utilisent leurs props réelles. Les surfaces sans endpoint utilisent des fixtures typées alimentant les mêmes pages via les handlers Inertia. Les fixtures et actions de démonstration portent un badge « Aperçu » ; elles ne simulent pas une écriture réellement appliquée au registre. Quand les endpoints arrivent, le handler remplace la source des props ; aucun deuxième frontend ni routeur SPA n’est créé.

## Hors périmètre

- Pas de tenant ni de gestion d’organisation.
- Pas de deuxième application prototype ni de migration de schéma pour fabriquer des données d’aperçu.
- Pas de refonte mobile dans cette tranche ; garder l’implémentation mobile existante.
- Les capacités prévues sont navigables et explicites, mais leur backend et leurs effets réels restent liés à leurs tâches Backlog respectives.
