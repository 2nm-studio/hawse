# Hawse

Hawse est l’interface d’un registre d’images. L’application parle CNCF Distribution v2 et v3. Le registre reste un conteneur voisin. Hawse est un seul processus HTTP.

Le dépôt est privé : https://github.com/2nm-studio/hawse

## Lancer en local

Rust 1.99.1 est épinglé dans `mise.toml`. Le gestionnaire de paquets est Bun.

```sh
bun install
bun run dev
```

L’application répond sur http://127.0.0.1:8540. La base locale s’appelle `hawse-db`. PGLite l’écoute sur `127.0.0.1:5432`.

## E-mails de développement

Lancez `maildev --ip 127.0.0.1 --web-ip 127.0.0.1`, puis ouvrez http://127.0.0.1:1080. Le transport `MAIL_MAILER=maildev` envoie uniquement au serveur SMTP local sur `127.0.0.1:1025`. Il est destiné au développement ; pour une livraison réelle, configurez un transport adapté. Les tests automatisés utilisent leur propre configuration et n’envoient pas de courriel externe.

Pour vérifier explicitement MailDev : `bun run test --test maildev -- --ignored`.

Le service de jetons Distribution est exposé sur `/v1/auth/`. Pour l’activer, configurez
`REGISTRY_TOKEN_SERVICE`, `REGISTRY_TOKEN_ISSUER`, `REGISTRY_TOKEN_KEY_ID` et
`REGISTRY_TOKEN_PRIVATE_KEY_PATH`. La clé RSA privée doit être fournie séparément et rester
hors de l’image ; le registre doit être configuré avec le même service et émetteur et faire
confiance au certificat public correspondant. La compatibilité avec un registre réel et la
gestion des règles depuis l’interface restent à finaliser.

## Tests

```sh
bun run test
```

La commande démarre un serveur PGLite en mémoire sur `127.0.0.1:55432`, exécute les tests séquentiellement, puis ferme le serveur. La base de développement reste séparée. Pour cibler un test : `bun run test --test authentication`. Un `cargo test` direct refuse de lancer les tests applicatifs sans ce serveur isolé.

## Image

GitHub Actions compile le `Dockerfile`. L’image n’est pas construite sur la machine de développement, et elle n’est pas publiée.

## Ce qui n’est pas encore là

L’authentification, l’explorateur, le client OCI et les règles d’accès. Le modèle d’accès se choisit avant toute table de registre.
