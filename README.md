# Hawse

Hawse est l’interface d’un registre d’images. L’application parle CNCF Distribution v2 et v3. Le registre reste un conteneur voisin. Hawse est un seul processus HTTP.

Le dépôt est privé : https://github.com/2nm-studio/hawse

## Lancer en local

Rust 1.99.1 est épinglé dans `mise.toml`. Le gestionnaire de paquets est Bun.

```sh
bun install
bun run dev
```

L’application répond sur http://127.0.0.1:8000. La base locale s’appelle `hawse-db`. PGLite l’écoute sur `127.0.0.1:5432`.

## Image

GitHub Actions compile le `Dockerfile`. L’image n’est pas construite sur la machine de développement, et elle n’est pas publiée.

## Ce qui n’est pas encore là

L’authentification, l’explorateur, le client OCI et les règles d’accès. Le modèle d’accès se choisit avant toute table de registre.
