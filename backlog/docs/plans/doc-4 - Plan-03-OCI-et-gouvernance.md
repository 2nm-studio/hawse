---
id: doc-4
title: Plan 03 OCI et gouvernance
type: specification
created_date: '2026-12-06T18:03:37Z'
updated_date: '2026-12-06T18:03:37Z'
---
Milestone m-3. Source : `plans/hawse/03-slice-oci-deep-inspection-governance.plan.md`.

# Tranche 3 : OCI, Distribution v2 et v3, gouvernance

## 1. Objectif

Lire un registre en profondeur et préparer la gouvernance. Distribution v2 et v3 exposent la même famille d'API HTTP. Hawse cible les deux. La v1 est hors sujet.

## 2. Lecture OCI

- Pagination curseur du catalogue et des tags, y compris sur un grand registre.
- Classification d'artefacts : image, chart Helm, WASM, poids de modèle (GGUF, Safetensors), à partir du media type.
- Manifeste multi-arch : un onglet par plateforme, taille des layers, couche la plus lourde visible tout de suite.
- Referrers OCI 1.1 : signatures (Cosign, Notary), SBOM (SPDX, CycloneDX), attestations, rattachés au manifeste parent.
- Notifications Distribution (`push`, `pull`, `delete`) : un endpoint HTTP de Hawse reçoit le POST décrit par la recette notifications, et alimente un flux d'activité.
- Garbage collector : afficher les layers orphelins que le registre sait signaler. Hawse ne lance pas `garbage-collect` à la place de l'opérateur tant que ce geste n'est pas spécifié à part.

## 3. Migration des instances

Deux situations, déjà connues :

1. **Registre v2 sans authentification.** On le place derrière le realm de jetons de Hawse ([token spec](https://distribution.github.io/distribution/spec/auth/token/)). Les blobs restent où ils sont.
2. **Registres déjà derrière registryo.** Les comptes et les droits seront importés après le choix du schéma (tranche 5). Pas d'import dans cette rédaction.

Passage du processus Distribution en v3, quand l'opérateur le décide :

- image `registry:3`
- config montée sur `/etc/distribution/config.yml` (l'ancien chemin `/etc/docker/registry/config.yml` est ignoré)
- `version: 0.1` reste le champ de config
- drivers `oss` et `swift` absents
- S3 hors AWS : `forcepathstyle: true` si l'endpoint l'exige

Hawse ne réécrit pas le stockage. Le client HTTP est le même avant et après, avec l'URL du registre en configuration.

## 4. Gouvernance, après le schéma

Ces comportements sont voulus. Leur persistance n'est pas choisie ici.

- Testeur de motif : l'administrateur tape un glob (`apps/staging-*`) et voit les dépôts du catalogue qui correspondent.
- Jeton CI à durée limitée (24 h, 7 jours, 30 jours, 1 an), périmètre restreint, extraits prêts pour GitHub Actions (`docker/login-action`), un secret Kubernetes `docker-registry`, et un bloc de variables GitLab CI.

Le plan legacy proposait une `ACLEntry` (utilisateur, glob, pull, push, delete). C'est un candidat, pas une table adoptée. Variantes à trancher avant d'écrire la migration des instances registryo : voir la tranche 5.

## 5. Critères d'acceptation

- [ ] Le même client lit un catalogue v2 et un catalogue v3 de test.
- [ ] Un tag multi-arch s'ouvre par plateforme, avec les tailles de layers.
- [ ] Les referrers d'un digest s'affichent quand le registre les sert.
- [ ] Un POST de notification Distribution crée une ligne dans le flux d'activité.
- [ ] Le testeur de glob montre les dépôts correspondants pendant la frappe.
- [ ] Un jeton CI émis par Hawse permet un `docker login` puis un pull limité à son périmètre, sur un registre de test dont le realm pointe vers Hawse.
