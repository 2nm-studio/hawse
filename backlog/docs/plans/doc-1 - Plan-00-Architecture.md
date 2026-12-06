---
id: doc-1
title: Plan 00 Architecture
type: specification
created_date: '2026-12-06T18:03:28Z'
updated_date: '2026-12-06T21:16:32Z'
---
Milestone m-0. Source : `plans/hawse/00-master-architecture.plan.md`.

# Architecture : Hawse

Hawse est le service d’autorisation et l’interface de gestion d’un registre de conteneurs et d’artefacts OCI, livré en un conteneur Docker. Sa valeur centrale est de permettre ou refuser les opérations des clients Docker et CI selon les droits définis dans Hawse. Elle parle à CNCF Distribution **v2 et v3** (pas à la v1). Le produit reprend l'intention des plans registryo ; le code de registryo n'est pas porté.

Le dépôt `inmagik/registryo` n'a pas de fichier `LICENSE`. Hawse est une réécriture. Les plans de [../legacy/](../legacy/) servent d'intention, pas de source à copier.

Nom de travail : **Hawse**. Dépôt visé : `2nm-studio/hawse`. Fairlead et Nacre restent des noms de repli.

## Socle

```mermaid
flowchart LR
  browser["Navigateur"]
  hawse["Hawse : un processus HTTP"]
  dist["Distribution v2 ou v3"]
  browser -->|"Inertia, session"| hawse
  docker["dockerd, CI"] -->|"realm de jetons"| hawse
  hawse -->|"API OCI HTTP"| dist
```

- **Laravel Rust** (bêta, avant 1.0), généré par `laravel new --rust`.
- **Inertia + React + TypeScript + Tailwind v4**. Le routage, l'auth et les données de page vivent dans l'application Rust. Il n'y a pas de SPA séparée, ni de React Router, ni de store client pour les données serveur.
- **Bun** pour le frontend.
- **Fluid Functionalism** pour les composants, registre shadcn `@fluid`. Un composant absent de Fluid est ajouté par le CLI du registre shadcn.
- **Un conteneur Docker** est la forme de livraison. Distribution (`registry:2` ou `registry:3`) reste un conteneur à part, à côté de Hawse.
- **filament-rust** `0.1.0-alpha.1` n'est pas une dépendance. Les écrans d'administration sont des pages Inertia.
- **MCP** : crate `laravel-mcp` 0.3.0 (Energon7), port de `laravel/mcp`. Le SDK MCP brut n'entre que si ce crate rend les tools illisibles.

Référence de couverture des paquets, au 6 décembre 2026 : [Are we Laravel Rust yet?](https://yousef-aman.github.io/are-we-laravel-rust-yet/).

## Décisions déjà prises dans les anciens plans, et leur suite

La question ouverte « SPA DRF ou Inertia » des plans legacy est fermée : **Inertia**. Les clients machine (daemon Docker, jetons, notifications Distribution) sont des routes HTTP du même processus, pas une API DRF parallèle.

La question ouverte « un conteneur » est conservée : une image Hawse, un processus.

## Tranches

| Tranche | Fichier | Valeur |
| --- | --- | --- |
| 1 | [01-slice-foundation-core.plan.md](01-slice-foundation-core.plan.md) | App Laravel Rust, Bun, Fluid, auth, image Docker |
| 2 | [02-slice-registry-explorer-ux.plan.md](02-slice-registry-explorer-ux.plan.md) | Catalogue, tags, commande `docker pull`, palette |
| 3 | [03-slice-oci-deep-inspection-governance.plan.md](03-slice-oci-deep-inspection-governance.plan.md) | OCI 1.1, referrers, v2 et v3, ACL, jetons CI |
| 4 | [04-slice-ai-native-mcp.plan.md](04-slice-ai-native-mcp.plan.md) | MCP et copilote, mêmes actions que l'UI |
| 5 | [05-slice-architecture.plan.md](05-slice-architecture.plan.md) | Découpage Laravel Rust, schéma encore ouvert |

Après le socle minimal et le premier compte administrateur, prioriser le parcours complet d’autorisation du registre : configuration Distribution, identité, règles et émission des jetons. Les règles de découpage de la tranche 5 s’appliquent dès les premières actions métier ; l’exploration avancée et MCP suivent. Voir doc-8 et TASK-24. Le schéma reste à décider.

## Instances à reprendre plus tard

- Une instance Distribution v2 sans authentification : Hawse devient son realm de jetons.
- Les instances déjà branchées sur registryo : utilisateurs et droits à reprendre après le choix du schéma.

Le passage v2 vers v3 d'un registre est un changement d'image (`registry:3`) et de chemin de config (`/etc/distribution/config.yml`). Les blobs ne sont pas recopiés par Hawse. Les drivers `oss` et `swift` n'existent plus en v3.

## Hors de la première livraison de code

La première livraison utile comprend le socle d’identité nécessaire et surtout l’autorisation effective des clients du registre. Les méthodes de connexion supplémentaires, l’exploration avancée, l’import registryo et MCP suivent. Le schéma de règles attend une décision explicite.


