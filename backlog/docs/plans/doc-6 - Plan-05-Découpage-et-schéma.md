---
id: doc-6
title: Plan 05 Découpage et schéma
type: specification
created_date: '2026-12-06T18:03:42Z'
updated_date: '2026-12-06T18:03:42Z'
---
Milestone m-5. Source : `plans/hawse/05-slice-architecture.plan.md`.

# Tranche 5 : Découpage de l'application, schéma encore ouvert

## 1. Rôle de cette tranche

L'ancien plan fixait une architecture hexagonale Python (`domain/`, `ports/`, `use_cases/`, adaptateurs DRF, FastMCP, Unfold) pour qu'une règle métier n'existe qu'une fois.

Le principe reste. Le découpage suit Laravel Rust, pas l'arborescence Python :

- handlers Inertia minces
- actions réutilisables dans `src/actions/`, comme le skill `writing-laravel-rust-apps`
- policies pour l'autorisation, skill `auth-and-authorization`
- un client Distribution derrière un trait, pour que les actions se testent sans réseau
- les pages, les routes de jetons Docker, les notifications et les tools MCP appellent ces actions

On n'ajoute pas `import-linter`, Django, ni des use cases Python.

## 2. Ce que les plans legacy proposaient comme modèle

Le fichier legacy `05-slice-hexagonal-architecture.plan.md` décrit déjà des structures. Elles sont **candidats**, recopiées ici pour qu'on en discute. Aucune table n'est adoptée par ce document.

Candidat `Layer` : digest, taille, media type.

Candidat `Manifest` : dépôt, référence (tag ou digest), digest, media type, taille totale, layers, plateformes, date, subject (chaîne referrers OCI 1.1).

Candidat `ACLEntry` : utilisateur, motif glob sur l'image (exemple `myapp/*`), booléens pull, push, delete.

Le port legacy associé : lister les dépôts, lire un manifeste, lister les tags avec `n` et `last`, lire les referrers, lire la taille d'un blob.

Le modèle `User` de Laravel Rust (id, name, email, mot de passe, remember token) est celui du framework pour le mot de passe et Google. Le lien magique et le code e-mail ont besoin d'un défi à usage unique : soit un payload signé sans table, soit une empreinte stockée avec un compteur de tentatives. Ce choix est ouvert, avec le reste.

## 3. Variantes à trancher avant toute migration

Trois formes pour les droits, une seule sera retenue :

1. **ACLEntry du plan legacy** : un glob et trois booléens pull / push / delete par utilisateur.
2. **Rôles sur un glob** : lecteur ou auteur, à la place des trois booléens.
3. **ACL rattachée à un registre** : une instance Hawse peut viser plusieurs Distribution, et le glob ne suffit plus sans dire de quel registre on parle.

Pour les comptes déjà dans registryo, l'import suit la variante choisie. On ne dessine pas l'import avant ça.

Pour le défi e-mail (lien magique et OTP), deux formes :

1. **URL ou code signé**, expiration dans la signature, pas de table.
2. **Empreinte en base**, pour plafonner les essais et révoquer le défi.

Le plafond d'essais est voulu pour l'OTP. Si la signature seule ne le permet pas, la variante 2 s'impose pour le code, et le lien magique peut rester signé. À confirmer.

## 4. Règles de gouvernance

- Une action ne connaît pas Inertia, ni le protocole MCP, ni le format du jeton Docker.
- Le client HTTP Distribution est le seul endroit qui connaît les différences v2 / v3 de chemin de config ou d'en-têtes. Les actions voient un registre.
- Chaque action a un test sans réseau et sans base, avec un faux client.
- Les skills Laravel Rust du dépôt priment sur une habitude copiée du plan Python.

## 5. Critères d'acceptation

- [ ] Le trait du client registre et au moins une action (lire un manifeste) existent, avec un test sur un faux client.
- [ ] La page qui montrera ce manifeste et le tool MCP correspondant appellent cette action.
- [ ] Aucune migration de registre, d'ACL ou de jeton CI n'est mergée avant le choix écrit des variantes de la section 3.
