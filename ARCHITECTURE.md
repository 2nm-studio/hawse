# Architecture Overview

This document follows the template at https://architecture.md/. It describes the repository as it is on 2026-12-06. A directory or table that is not in the repository is not listed as if it were.

## 1. Project Structure

Hawse is one application. The Rust process serves HTTP and the Inertia pages. There is no separate frontend package.

```
[Project Root]/
├── src/                         # Rust application
│   ├── config/                  # Framework configuration, including the database URL
│   ├── http/                    # Handlers, middleware, Inertia requests
│   ├── models/                  # Framework models present in the scaffold
│   ├── routes/                  # HTTP routes
│   └── console/                 # Scheduled commands
├── resources/
│   ├── js/                      # Inertia React UI. shadcn writes components here
│   │   ├── components/ui/       # Fluid Base UI components
│   │   ├── lib/                 # Helpers imported as @/lib
│   │   └── pages/               # Inertia pages
│   ├── css/app.css              # Tailwind v4
│   └── views/                   # Server-rendered shell around Inertia
├── database/migrations/         # Framework migrations only
├── public/                      # Built assets and the public root
├── scripts/pglite-server.ts     # Local Postgres wire server for development
├── storage/pglite/              # Local database files. Git ignores this directory
├── Dockerfile                   # Remote image build. Not built on this machine
├── components.json              # shadcn aliases and the @fluid registry
├── tsconfig.json                # Maps @/* to ./resources/js/*
├── vite.config.ts               # Same @ alias for the bundler
├── package.json                 # Bun scripts
├── Cargo.toml                   # Rust package hawse, library name app
├── plans/hawse/                 # Active product plans
├── backlog/                     # Milestones and tasks
├── groma/                       # Local architecture notes for Groma
└── ARCHITECTURE.md              # This document
```

## 2. High-Level System Diagram

```
[Browser] <--> [Hawse : one Rust HTTP process, Inertia]
                    |
                    +--> [hawse-db : Postgres protocol]
                    |
                    +--> [Distribution registry:2 or registry:3]   declared, not connected
```

The browser talks to Hawse. Hawse reads and writes hawse-db. A Distribution container is the intended neighbor. No OCI client calls it yet.

## 3. Core Components

### 3.1. Frontend

Name: Hawse interface

Description: React pages rendered through Inertia. The Rust process owns the routes and the page data. The browser does not run a second router. UI components come from the Fluid registry, Base UI flavor (`@fluid/base`). The typeface is Inter Variable, axes `wght` and `opsz`.

Technologies: Inertia, React 19, TypeScript, Tailwind v4, Vite, Bun

Deployment: Served by the same process as the backend. The dev server is Vite on port 5173, proxied from the app at `http://127.0.0.1:8000`.

### 3.2. Backend Services

#### 3.2.1. Hawse

Name: Hawse

Description: The HTTP application. It serves the Inertia shell, sessions, cache, and the database queue worker. Authentication screens are not built yet.

Technologies: Laravel Rust 0.2, Tokio

Deployment: One process. `bun run dev` starts it locally. The Dockerfile describes a remote image with the release binary and the built assets. That image has not been built here.

## 4. Data Stores

### 4.1. hawse-db

Name: hawse-db

Type: PostgreSQL protocol. In local development the server is PGLite, started by `scripts/pglite-server.ts` on `127.0.0.1:5432`. The data directory is `storage/pglite`.

Purpose: Sessions, cache, and the queue. The production database is whatever `DATABASE_URL` points at when the image runs. PGLite is not copied into the image.

Key Schemas/Collections: `users`, `sessions`. The cache and queue migrations call the framework macros `laravel::cache::tables!()` and `laravel::queue::tables!()`. The running app queries `cache` and `jobs`. No registry, ACL, or token tables exist.

### 4.2. Queue and cache

Name: Database queue and database cache

Type: Tables in hawse-db. Configuration keys `QUEUE_CONNECTION=database` and `CACHE_STORE=database`.

Purpose: Background jobs and cache. Both use the same database as the sessions.

## 5. External Integrations / APIs

Distribution: Intended OCI registry, image `registry:2` or `registry:3`. Not called by this repository.

Google sign-in: Named in the product plan. No client is configured.

Mail: `MAIL_MAILER=log` in the example environment. No external mail provider is connected.

dotenvx: Encrypts `.env` and injects the values when `bun run dev` starts. `.env.keys` is not in Git.

## 6. Deployment & Infrastructure

Cloud Provider: Not chosen.

Key Services Used: A Dockerfile for a remote build. Three stages: Bun builds the assets, Rust builds the `hawse` binary, Debian runs that binary. No `docker build` and no `docker pull` have been run on this machine.

CI/CD Pipeline: GitHub Actions builds the Docker image on pushes to main and on pull requests. The image stays in the runner. It is not published to a registry.

Monitoring & Logging: `LOG_CHANNEL=stderr`.

## 7. Security Considerations

Authentication: Not implemented. The plan names password, email magic link, email one-time code, and Google. Passkeys are out.

Authorization: Not implemented. ACL variants are undecided.

Data Encryption: dotenvx encrypts the committed `.env`. TLS for a public deployment is not configured in the repository.

Key Security Tools/Practices: `.env.keys` is gitignored. The global Git filter `dotenvx.protect` is turned off for this repository.

## 8. Development & Testing Environment

Local Setup Instructions: Rust 1.99.1 is pinned in `mise.toml`. `bun run dev` starts PGLite, the Rust server, the queue worker, and Vite. dotenvx decrypts `.env` first.

Testing Frameworks: The scaffold includes `tests/`. No product test has been added.

Code Quality Tools: `bun run check` runs Vite Plus check. `cargo` formats Rust with `rustfmt.toml`.

## 9. Future Considerations / Roadmap

The next decision is the ACL shape, milestone m-5, before any registry table.

Then the explorer, OCI inspection, and MCP milestones. Distribution stays a neighboring container.

## 10. Project Identification

Project Name: Hawse

Repository URL: https://github.com/2nm-studio/hawse

Primary Contact/Team: 2nm-studio

Date of Last Update: 2026-12-06

## 11. Glossary / Acronyms

Hawse: This application. One HTTP process in front of a container registry.

Distribution: The CNCF registry. Versions 2 and 3 are the ones Hawse will speak. Version 1 is out.

PGLite: Postgres compiled to WebAssembly, used here as a local Postgres wire server.

Inertia: The protocol that lets the Rust process render React pages without a second router.

Layer: A content-addressed blob in an OCI image. A domain word. Not a table.

Manifest: The OCI document that points at layers and a config. A domain word. Not a table.

ACLEntry: A planned access rule. The shape is not chosen. Not a table.
