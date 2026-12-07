---
updated_date: '2026-12-07T22:27:40Z'
id: decision-2
title: Règles d’accès aux dépôts Distribution
date: '2026-12-07T22:23:22Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Hawse autorise les accès à une installation de registre. Registryo associe utilisateur, type de ressource, motif et actions, puis intersecte les actions demandées et autorisées. Spatie protège les fonctions administratives de Hawse.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Proposition : conserver des règles explicites par identité, type repository, motif de nom et ensemble de droits pull, push et delete. Évaluer côté Rust les règles applicables, réunir leurs droits et n’accorder que leur intersection avec les scopes demandés. Refuser par défaut. Spatie et les policies gouvernent la gestion des règles ; ils ne remplacent pas le périmètre par dépôt.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Pas de tenant ni de registre multiple dans la première version. Définir précisément et tester les motifs, la validation des noms, les identités machine et la migration depuis SQLite avant toute migration. Une règle invalide ne doit jamais élargir les droits.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Rôles globaux par dépôt : moins expressifs pour les droits individuels. Bibliothèque JavaScript CASL : utile à l’interface mais insuffisante pour les décisions serveur Rust. Moteur généraliste Casbin : à évaluer si les besoins dépassent ce modèle simple.
<!-- SECTION:ALTERNATIVES:END -->

