# Hawse

Interface de registre d'artefacts OCI. Un processus HTTP, à côté d'un conteneur Distribution. Ce fichier distingue ce qui est lu dans le dépôt de ce qui est seulement décidé.

## Systèmes

### hawse

Statut : vérifié.

Application Laravel Rust 0.2, binaire `hawse`, Inertia, React, TypeScript, Tailwind v4, Bun. Le serveur de dev écoute `http://127.0.0.1:8000`. Les sessions, le cache et la file passent par la base.

### hawse-db

Statut : vérifié en local.

En développement, PGLite écoute le protocole Postgres sur `127.0.0.1:5432`. La base s'appelle `hawse-db`. Le fichier vit dans `storage/pglite`, ignoré par Git. `bun run dev` le démarre avant Cargo. L'image Docker ne contient pas PGLite : la base de production est une variable d'environnement, pas un choix lu dans le dépôt.

### distribution

Statut : déclaré.

Un conteneur voisin, `registry:2` ou `registry:3`. Hawse ne copie pas les blobs. Le passage v2 vers v3 est un changement d'image et de chemin de config (`/etc/distribution/config.yml`). Les drivers `oss` et `swift` n'existent plus en v3. Aucun client OCI n'est branché dans ce dépôt.

## Composants

### Interface

Statut : vérifié pour le socle, déclaré pour les écrans métier.

Le frontend est servi par Inertia depuis le processus Rust. Il n'y a pas de routeur client. Les composants d'interface viennent du registre Fluid en variante Base UI (`@fluid/base`). La police de l'interface est Inter, axes `wght` et `opsz`.

### Secrets

Statut : vérifié.

dotenvx chiffre `.env`. `.env.keys` reste hors de Git. Le filtre Git global `dotenvx.protect` est désactivé dans ce dépôt.

## Vocabulaire, pas un schéma

Statut : déclaré.

Layer, Manifest et ACLEntry sont les noms du domaine. Aucune table de registre, d'ACL ou de jeton n'existe. Le choix de variante d'ACL est le milestone `m-5`, avant toute migration.

## Déploiement

Statut : déclaré.

Une image Hawse, un processus. Le Dockerfile décrit le build distant : Bun produit les assets, Rust produit le binaire, l'image finale lance `hawse`. Distribution n'est pas dans cette image. Aucun `docker build` ni `docker pull` n'a été lancé ici, donc l'image n'est pas vérifiée.
