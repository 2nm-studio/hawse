---
id: TASK-36
title: Explore OCI image layers
status: In Progress
assignee: []
created_date: '2026-12-10T21:18:37Z'
updated_date: '2026-12-10T23:09:34Z'
labels: []
dependencies: []
references:
  - resources/js/pages/registry/Repository.tsx
  - src/http/handlers/repositories.rs
  - resources/js/pages/registry/Tag.tsx
  - tag
modified_files:
  - src/http/handlers/repositories.rs
  - resources/js/pages/registry/Repository.tsx
  - resources/js/pages/registry/Tag.tsx
  - groma/systems/hawse/components/tag.md
  - tests/registry_access.rs
type: feature
ordinal: 36000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Users inspecting runtime repository tags need to see what each image contains. From a tag such as 8.3-cli, provide a page that exposes its OCI layers and their metadata.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A user can open a tag and see its ordered OCI layers with sizes and media types.
- [x] #2 The layer view handles unavailable or unsupported manifests with a clear message.
- [x] #3 Navigation preserves repository and tag context and works on narrow screens.
- [ ] #4 Copying the repository name gives animated, visible success or failure feedback.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Trace the existing repository tag and registry manifest flows. 2. Add a tag detail route and backend data needed to expose OCI layers. 3. Build a responsive Inertia page to browse layer metadata. 4. Verify types and relevant behavior.

5. Make repository-name copy feedback visible and animated; verify tag navigation in the running app.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Validation: npm run types:check passed. bun run test --test registry_access passed (10/10), including ordered OCI layer props, unsupported OCI index, and missing tag handling. Browser check on the repository page confirmed clicking 8.3-cli opens the tag page with its layer, digest, media type, and size; the return link preserves repository context.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added an OCI tag detail page backed by authenticated manifest requests. Repository tags link to the layer explorer; supported OCI and Docker v2 manifests expose ordered layer metadata, while missing and unsupported manifests show a clear state. Typecheck, registry feature tests, and a browser exercise passed.
<!-- SECTION:FINAL_SUMMARY:END -->
