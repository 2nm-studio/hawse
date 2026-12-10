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

## Autorisation du registre

Le service de jetons est exposé sur `/v1/auth/`. Un administrateur définit les règles de dépôt
depuis son compte ; un client utilise l’adresse et le mot de passe d’un compte vérifié.
Configurez `REGISTRY_URL` (adresse du registre), `REGISTRY_TOKEN_SERVICE`, `REGISTRY_TOKEN_ISSUER`, `REGISTRY_TOKEN_KEY_ID` et
`REGISTRY_TOKEN_PRIVATE_KEY_PATH`. La clé RSA privée doit être fournie séparément et rester
hors de l’image. Pour Distribution v3, calculez l’empreinte JWK du certificat avec Node.js :

```sh
node -e 'const c = require("node:crypto"), fs = require("node:fs"); const {e, kty, n} = c.createPublicKey(fs.readFileSync("registry-auth.crt")).export({format: "jwk"}); console.log(c.createHash("sha256").update(JSON.stringify({e, kty, n})).digest("base64url"))'
```

Pour Distribution v2, utilisez à la place l’identifiant libtrust :

```sh
openssl x509 -in registry-auth.crt -pubkey -noout |
  openssl pkey -pubin -outform DER |
  openssl dgst -sha256 -binary |
  python3 -c 'import base64,sys; s=base64.b32encode(sys.stdin.buffer.read()[:30]).decode(); print(":".join(s[i:i+4] for i in range(0,len(s),4)))'
```

Configurez Distribution avec `auth.token.realm` pointant vers l’URL HTTPS Hawse `/v1/auth/`,
`service` et `issuer` identiques aux variables Hawse, et `rootcertbundle` pointant vers le
certificat public correspondant à la clé privée. Montez la configuration sous
`/etc/docker/registry/config.yml` pour v2 ou `/etc/distribution/config.yml` pour v3.
Les jetons émis restent valides pendant cinq minutes : une modification des règles ne révoque
pas les jetons déjà délivrés avant leur expiration.

## Tests

```sh
bun run test
```

La commande démarre un serveur PGLite en mémoire sur `127.0.0.1:55432`, exécute les tests séquentiellement, puis ferme le serveur. La base de développement reste séparée. Pour cibler un test : `bun run test --test authentication`. Un `cargo test` direct refuse de lancer les tests applicatifs sans ce serveur isolé.

## Image

GitHub Actions compile le `Dockerfile`. L’image n’est pas construite sur la machine de développement, et elle n’est pas publiée.

## Ce qui n’est pas encore là

Le parcours complet d’autorisation avec Distribution, l’explorateur et le client OCI restent à finaliser.
