---
id: TASK-37
title: Prevent PGlite query collisions in local auth
status: Done
assignee:
  - '@codex'
created_date: '2026-12-10T23:11:38Z'
updated_date: '2026-12-10T23:34:33Z'
labels: []
dependencies: []
references:
  - src/config/database.rs
  - scripts/pglite-server.ts
  - src/registry.rs
modified_files:
  - .env.example
priority: high
type: bug
ordinal: 37000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Local Docker authentication against the PGlite-backed Hawse development server intermittently returns HTTP 500 from /v1/auth: SQLx reports that a bind provides one parameter while PGlite's shared prepared statement expects three. The local database pool defaults to multiple connections, while PGlite's socket server multiplexes clients over one shared database session.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Local /v1/auth returns a signed token for valid registry credentials without SQLx bind errors.
- [x] #2 An authorized Docker client can pull an image and push a unique tag to the local Distribution v3 registry; an anonymous client receives 401.
- [x] #3 The local PGlite setup documents and applies DB_MAX_CONNECTIONS=1 without changing production PostgreSQL pooling.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Confirm the SQLx/PGlite shared-session collision. 2. Apply a single-connection pool setting only to local PGlite. 3. Configure the local Distribution v3 JWK key ID and verify token issuance, pull, push, and anonymous denial. 4. Run the focused registry authorization tests and document the local setup.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Initial evidence: `docker pull 127.0.0.1:55002/demo/distribution-v2:2.8.3` fails with HTTP 500 at `/v1/auth`. The local `DATABASE_URL` disables SQLx statement caching, but `DB_MAX_CONNECTIONS` is unset and Laravel therefore defaults the pool to 10.

Setting DB_MAX_CONNECTIONS=1 in the local encrypted .env removed the SQLx bind failure; the app now starts with a single SQLx connection. Added the setting to .env.example. The local registry container is registry:3 and needs the JWK fingerprint; after configuring the local test key and restarting, /v1/auth returned 200 with scoped pull/push tokens, Docker pull 2.8.3 succeeded, push of hawse-permission-check-20261211 succeeded, and an isolated helper with empty credentials was denied with 401. bun run test --test registry_access passed 10/10. The existing TASK-35 covers the separate Distribution v2 verification.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Constrained only the local PGlite-backed SQLx pool to one connection, preventing the bind-parameter collision caused by concurrent clients sharing PGlite’s query session. Added the setting to .env.example. Configured the local registry:3 test with the documented JWK key ID and verified a real token, pull, push, and anonymous 401; 10 registry authorization tests pass.
<!-- SECTION:FINAL_SUMMARY:END -->
