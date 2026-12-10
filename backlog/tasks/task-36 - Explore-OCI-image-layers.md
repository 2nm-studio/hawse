---
id: TASK-36
title: Explore OCI image layers
status: Done
assignee: []
created_date: '2026-12-10T21:18:37Z'
updated_date: '2026-12-10T23:47:21Z'
labels: []
dependencies: []
references:
  - resources/js/pages/registry/Repository.tsx
  - src/http/handlers/repositories.rs
  - resources/js/pages/registry/Tag.tsx
  - tag
  - https://github.com/opencontainers/distribution-spec/blob/main/spec.md
  - https://github.com/opencontainers/image-spec/blob/main/manifest.md
  - https://github.com/opencontainers/image-spec/blob/main/image-index.md
  - https://github.com/opencontainers/image-spec/blob/main/media-types.md
modified_files:
  - src/http/handlers/repositories.rs
  - resources/js/pages/registry/Repository.tsx
  - resources/js/pages/registry/Tag.tsx
  - groma/systems/hawse/components/tag.md
  - tests/registry_access.rs
  - groma/systems/hawse/components/registry-tag.md
type: feature
ordinal: 36000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Users must be able to inspect every tagged object in the connected registry, including legacy Docker image manifests, current Docker and OCI images, multi-platform indexes, OCI artifacts, and future/unknown manifest media types. The page should identify the representation and display its descriptors and relationships instead of treating a valid but unfamiliar format as unavailable. This is a read-only manifest inspector; registry protocol/API revisions and image manifest schema/media types are separate concepts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Recognizes Docker schema 1 (signed or unsigned), Docker schema 2, OCI image manifests, Docker manifest lists, and OCI indexes from the negotiated response.
- [x] #2 Displays manifest metadata, config descriptors, layer or artifact descriptors, sizes, digests, annotations, artifact type, subject, and legacy history when present.
- [x] #3 Displays image-index entries with platform details and lets the user open a selected child manifest, including nested indexes.
- [x] #4 A valid unknown or future media type remains inspectable through its generic manifest structure; it is not reported as unavailable solely because Hawse does not know its type.
- [x] #5 A missing tag, access denial, registry failure, malformed JSON, and unsupported content encoding are reported distinctly from a valid unfamiliar manifest.
- [x] #6 The page explicitly distinguishes schema/media types from registry protocol versions and does not claim a standardized Registry API V3.
- [x] #7 Les badges système et architecture sont espacés du libellé de leur section.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Map official Registry HTTP API V2 and OCI Distribution 1.1 requirements to response negotiation, content types, and referrers. 2. Add generic manifest parsing and normalization for Docker schema1, Docker schema2, OCI manifests, indexes/lists, artifact fields, and unknown JSON manifests. 3. Follow selected index descriptors recursively with platform context while preserving authorization and repository/tag context. 4. Build a responsive manifest inspector that presents generic descriptors plus type-specific metadata and raw JSON. 5. Add fixture-driven feature coverage for old, current, artifact, nested index, unknown, and failure cases. 6. Run typecheck and relevant tests, and exercise representative registry responses.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Validation: npm run types:check passed. bun run test --test registry_access passed (10/10), including ordered OCI layer props, unsupported OCI index, and missing tag handling. Browser check on the repository page confirmed clicking 8.3-cli opens the tag page with its layer, digest, media type, and size; the return link preserves repository context.

Copy action now awaits the Clipboard API and announces visible animated success or failure feedback. Validation after the copy-feedback change: npm run types:check passed; bun run test --test registry_access passed (10/10). Rebuilt and restarted the 8540 server; unauthenticated HTTP probe reached the route and received the expected 302 login redirect. Embedded browser host was unavailable for a new visual session.

Verification de la version élargie: bun run test --test registry_access passed (10/10), couvrant Docker schema 1 signé et non signé, manifests et indexes OCI/Docker, indexes imbriqués, artifact, media type futur, erreurs de décodage/JSON, refus et tag absent. bun run types:check passed; git diff --check passed. L’host navigateur CUA était indisponible, donc aucun contrôle visuel manuel pendant cette reprise.

Dernier retour UI : le paragraphe explicatif redondant a été supprimé, et un espacement supérieur de 8 px a été ajouté aux badges Système et architecture. npm run types:check et bun run test --test registry_access passent (10/10). La vérification visuelle finale n’a pas pu être faite : l’accès à Google Chrome n’a pas été approuvé.

Complément UI: suppression du paragraphe explicatif redondant; l’intitulé « Version du schéma (distincte de l’API Registry) » garde la distinction explicite dans la fiche. Ajout de mt-2 (8 px) au groupe de badges Système/architecture. Validation après ces retouches: bun run types:check passed, bun run test --test registry_access passed (10/10), git diff --check passed. CUA indisponible pour une capture manuelle.

Vérification visuelle finale confirmée par le développeur après rechargement de la page : l’espacement des badges est correct.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L’inspecteur reconnaît les manifests Docker/OCI, indexes et artifacts, affiche leurs descripteurs et métadonnées de plateforme, et ouvre les manifests enfants, y compris les indexes imbriqués. Les media types inconnus valides restent explorables et les erreurs sont différenciées. La page distingue schéma et API Registry et espace les badges système/architecture. Vérifié par le typecheck, 10 tests registry_access et la confirmation visuelle du développeur après rechargement.
<!-- SECTION:FINAL_SUMMARY:END -->
