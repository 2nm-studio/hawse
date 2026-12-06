---
id: doc-5
title: Plan 04 MCP
type: specification
created_date: '2026-12-06T18:03:39Z'
updated_date: '2026-12-06T18:03:40Z'
---
Milestone m-4. Source : `plans/hawse/04-slice-ai-native-mcp.plan.md`.

# Tranche 4 : MCP et copilote

## 1. Objectif

Un agent (Cursor, Claude, ou le panneau dans Hawse) interroge le registre par les mêmes actions que les pages Inertia. Aucune règle métier n'existe en double dans une route HTTP, un tool MCP et le copilote.

L'ancien plan branchait FastMCP dans Django et `@ai-sdk/react` dans une SPA. Ce branchement est abandonné. Le produit, lui, reste : lister, inspecter, comparer, expliquer une image.

## 2. MCP

Crate retenue : `laravel-mcp` 0.3.0 par Energon7, le port de `laravel/mcp`. On l'ajoute à `links.txt` avec l'URL de sa page au moment où on l'ouvre.

Si ce crate oblige à deviner le protocole ou empêche de lire un tool, on revient au SDK MCP du langage, et on le note dans le plan.

Les tools prévus, chacun appelant une action de la tranche 5 :

- lister les dépôts
- inspecter un tag
- comparer deux tags
- lire les referrers
- auditer la taille d'une image (constat sur les layers, pas une promesse de gain chiffrée inventée)

Transport : celui que le crate expose pour un agent local (stdio) et, s'il le supporte proprement, HTTP pour un agent distant. L'auth des tools suit les droits de l'utilisateur du jeton, une fois le schéma d'ACL choisi. Avant ça, les tools d'écriture n'existent pas.

## 3. Copilote dans l'interface

Tiroir ouvert par `⌘J`, page ou région Inertia, pas une deuxième application.

Suggestions affichées telles quelles :

- « Quelles sont mes 3 images les plus lourdes ? »
- « Y a-t-il des tags de plus de 90 jours ? »
- « Compare le tag staging et le tag production. »

Le fournisseur de modèle n'est pas choisi dans ce plan. Le flux répond en stream. Les appels d'outils du modèle passent par les mêmes actions que MCP.

Le bouton « Analyser » sur un tag ouvre un rapport structuré : layers les plus lourdes, media types, pistes de Dockerfile tirées de ces faits. Le score et le pourcentage de gain de l'ancien plan ne sont repris que si le calcul est défini. Sinon le rapport reste qualitatif.

## 4. Critères d'acceptation

- [ ] Un agent MCP appelle « inspecter un tag » sans passer par le HTML Inertia.
- [ ] Le test de l'action mocke le client registre une fois, et sert à la fois au handler de page et au tool.
- [ ] Le tiroir s'ouvre avec `⌘J` et affiche une réponse streamée.
- [ ] Le rapport d'un tag cite des layers qui existent dans le manifeste.
