---
id: doc-2
title: Plan 01 Socle
type: specification
created_date: '2026-12-06T18:03:31Z'
updated_date: '2026-12-06T18:03:31Z'
---
Milestone m-1. Source : `plans/hawse/01-slice-foundation-core.plan.md`.

# Tranche 1 : Socle, authentification, conteneur

## 1. Objectif

Avoir une application Hawse qu'on lance, qu'on ouvre dans le navigateur, et qu'on livre en une image Docker. Cette tranche connecte les personnes. Elle ne parle pas encore à un registre.

## 2. Application

`laravel new hawse --rust`, puis le frontend passe sous Bun si le CLI a installé npm.

Skills livrées par le framework dans `.agents/skills/` : on les garde. On ajoute :

- `npx skills add mickadesign/fluid-functionalism`
- `npx skills add Leonxlnx/taste-skill`
- le plugin Cursor documenté sur https://archgate.dev/, commande lue sur le site au moment de l'installation

Registre de composants : `bunx shadcn@latest registry add @fluid`. Les écrans de cette tranche utilisent les composants Fluid (bouton, champ, input). Inter est chargée avec les axes `wght` et `opsz`, comme le demande Fluid.

Les guides à lire avant d'écrire l'auth sont ceux bundlés dans le crate (`docs-path.sh` du skill `writing-laravel-rust-apps`), en priorité authentication et social login.

## 3. Méthodes de connexion

Quatre méthodes sont dans le produit. Les passkeys n'y sont pas.

| Méthode | Base | Dans cette tranche |
| --- | --- | --- |
| Mot de passe | Session Laravel Rust, documentée | Oui |
| Lien magique par e-mail | Mail du framework, flux applicatif | Oui |
| Code à usage unique par e-mail | Mail du framework, flux applicatif | Oui |
| Google | Social login documenté, driver `google` | Oui |
| Passkeys WebAuthn | Crates communautaires seulement (`laravel-passkey` 0.2.0, `laravel-rust-passkeys` sur le tableau du 6 décembre 2026) | Non |

Les passkeys sont laissées de côté : le framework est en bêta, et WebAuthn n'est pas dans le guide d'authentification. On les reprendra si un guide officiel ou un crate stable les décrit pour la version de `laravel-rust` installée.

### 3.1 Mot de passe

Inscription, connexion, déconnexion, « se souvenir de moi », réinitialisation, vérification d'e-mail. Le guard de session est celui du guide. Le champ mot de passe suit le type du framework, pas une `String` libre. Les tentatives sont limitées comme dans le guide (compteur sur échec, remis à zéro après succès).

### 3.2 Lien magique et code e-mail

Les deux partent du même écran : l'utilisateur donne son e-mail.

- Le lien ouvre une URL à usage unique et ouvre la session.
- Le code est court, saisi sur la page, à usage unique.

Le guide d'authentification documente le mot de passe, la réinitialisation et la vérification d'e-mail. Il ne documente pas un module « magic link » ni un module « OTP ». Ces deux flux sont donc du code Hawse, sur le mailer du framework. La façon de stocker le défi (payload signé, ou empreinte en base avec plafond de tentatives) fait partie de la discussion de schéma de la tranche 5. On n'ajoute pas de table dans cette rédaction.

Le conteneur doit pouvoir envoyer ce mail : les variables SMTP (ou le transport retenu au scaffold) sont dans `.env.example`, jamais un secret commité.

### 3.3 Google

Bouton « Continuer avec Google » vers la redirect documentée. Client OAuth de type application Web, URI de callback enregistrée dans Google Cloud. Identifiants dans `.env.example` sous forme de noms de variables vides.

Le rattachement d'un compte mot de passe existant au même e-mail suit le guide social login, y compris le cas d'un e-mail jamais vérifié. On ne réinvente pas cette règle.

Le parcours Google n'est pas déclaré réussi tant qu'un client OAuth réel n'est pas fourni. Le bouton et la route de redirect, eux, sont testables.

## 4. Conteneur Docker

Hawse est livré comme une image. Le Dockerfile est multi-étages :

1. Bun compile les assets Inertia.
2. Le binaire Rust est compilé en release.
3. L'image finale contient le binaire et les assets. Un processus écoute le HTTP.

La base de l'image runtime et la commande exacte de build suivent le guide de production bundlé avec la version de `laravel-rust` installée. On n'importe pas le Dockerfile Python / Nginx / `uv` de l'ancien plan.

Variables d'environnement lues par le conteneur, noms seulement : clé d'application, URL publique, base de données, transport mail, client Google. Les secrets restent hors de l'image et hors de Git.

Distribution n'est pas dans cette image. `registry:2` et `registry:3` sont des conteneurs voisins, branchés plus tard.

## 5. Critères d'acceptation

- [ ] `laravel new --rust` produit l'application, le frontend est installé avec Bun.
- [ ] Une image Docker démarre et répond sur la page de connexion.
- [ ] Un compte mot de passe se crée, se connecte, se déconnecte. Un mot de passe faux réaffiche le formulaire avec l'erreur de validation.
- [ ] Un lien magique envoyé en mail (transport de test dans les feature tests) ouvre une session une seule fois, puis expire.
- [ ] Un code e-mail ouvre une session une seule fois. Un code faux est refusé et plafonné.
- [ ] Le bouton Google est visible. Les tests du callback utilisent le faux social login du framework, pas un appel à Google.
- [ ] Aucune page de cette tranche n'est une SPA avec son propre routeur.
- [ ] Aucun secret n'est présent dans l'image ni dans Git.
