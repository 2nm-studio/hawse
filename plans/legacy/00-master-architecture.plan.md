# Architecture Master : Registryo — Modernisation & Vision Plateforme

Registryo passe du statut de simple interface d'administration basique Docker à une **plateforme moderne de gestion de registre de conteneurs et d'artefacts OCI, nativement compatible IA**.

L'architecture s'aligne rigoureusement sur les standards officiels de **[CNCF Distribution](https://distribution.github.io/distribution/)** (anciennement Docker Distribution / Registry v2 & v3) et la spécification **OCI Distribution Specification v1.1** :
- **Authentification par jetons standardisée** ([Token Auth Specification](https://distribution.github.io/distribution/spec/auth/token/)).
- **Support de l'API Referrers** pour la traçabilité de la supply chain (Signatures Cosign, Attestations SLSA, SBOMs SPDX/CycloneDX).
- **Pagination haute performance** (`?n=<limit>&last=<cursor>`) sur le catalogue (`_catalog`) et les tags (`tags/list`).
- **Support des Webhooks & Notifications d'événements** ([Distribution Notifications](https://distribution.github.io/distribution/recipes/notifications/)) pour un flux d'activité en temps réel.
- **Télémétrie du Garbage Collector (GC)** pour suivre les blobs orphelins avant purge physique.

Ce plan n'est pas un simple portage écran par écran de l'ancienne interface, mais une **réinvention totale de l'expérience utilisateur (UX)** et de l'architecture technique, organisée en **tranches verticales (Vertical Slices)** ordonnées de la plus fondamentale à la plus avancée.

```mermaid
flowchart TD
    subgraph S1["Tranche 1 : Socle Fondamental (Fondations)"]
        S1_BE["Backend : Astral uv, Django 5.x, DRF, Unfold Admin (Tailwind)"]
        S1_FE["Frontend : web/ (Bun, Vite, React 19, TS, DaisyUI v5, Zustand, TanStack Query, React Router Latest Stable)"]
    end

    subgraph S2["Tranche 2 : UX Réinventée & Explorateur de Registre"]
        S2_UX["Command Palette (⌘K), Dashboard Métriques, Catalog Cards/Table"]
        S2_Repo["Tag Timeline, OCI Readme/Description, Smart Docker Pull Snippet"]
    end

    subgraph S3["Tranche 3 : Artefacts OCI v1.1, Inspection Profonde & Gouvernance"]
        S3_OCI["OCI Distribution Spec v1.1, Multi-arch, Helm/WASM/AI Weights"]
        S3_Layers["Treemap & Analyseur de Layers, Live Glob ACL Tester, CI/CD Tokens"]
    end

    subgraph S4["Tranche 4 : Capacités IA-Natives & FastMCP"]
        S4_MCP["Serveur FastMCP (Tools & Resources MCP pour Claude, Cursor, Antigravity)"]
        S4_Copilot["Copilot IA intégré, Requêtes NL, Optimiseur de Dockerfile & Layers"]
    end

    S1 --> S2 --> S3 --> S4
```

---

## 2. Découpage par Tranches Verticales (Vertical Slices)

Chaque tranche verticale est autonome et produit une valeur concrète testable de bout en bout (Backend + Frontend + UX).

| Tranche | Fichier Plan Dédié | Niveau de Complexité | Objectif & Valeur Produite |
| :--- | :--- | :--- | :--- |
| **Slice 1** | [01-slice-foundation-core.plan.md](file:///Users/mahmoud/Projects/2nm-studio/studio-apps/registryo/01-slice-foundation-core.plan.md) | **Fondamental** (Must-Have) | Modernisation outillage (`uv`, `bun`), nouveau dossier `web/`, typage TypeScript strict, DaisyUI v5, Zustand, TanStack Query, DRF stable, `django-unfold` (Tailwind admin), React Router (dernière version stable). |
| **Slice 2** | [02-slice-registry-explorer-ux.plan.md](file:///Users/mahmoud/Projects/2nm-studio/studio-apps/registryo/02-slice-registry-explorer-ux.plan.md) | **Essentiel** (Core UX) | UX réinventée : Navigation globale avec Command Palette (⌘K), métriques de stockage, vue hybride cartes/tableau, chronologie de tags, descriptions OCI. |
| **Slice 3** | [03-slice-oci-deep-inspection-governance.plan.md](file:///Users/mahmoud/Projects/2nm-studio/studio-apps/registryo/03-slice-oci-deep-inspection-governance.plan.md) | **Avancé** (Pro & Ops) | Support OCI distribution-spec v1.1 / Docker Registry v2 & v3, multi-arch visualizer, treemap des couches, testeur interactif d'ACLs glob, tokens CI/CD pour pipelines. |
| **Slice 4** | [04-slice-ai-native-fastmcp.plan.md](file:///Users/mahmoud/Projects/2nm-studio/studio-apps/registryo/04-slice-ai-native-fastmcp.plan.md) | **Innovant** (AI-Native) | Intégration **FastMCP** (outils MCP pour assistants IA), Copilot de registre (analyse NL, audit de vulnérabilités, recommandations de réduction de taille d'image). |

---

## 3. Matrice Technique Cible (Conteneur Unique)

```text
registryo/ (→ nom à définir, voir Section 5)
├── backend/                  # Python 3.12+ géré par Astral UV
│   ├── pyproject.toml        # Dépendances unifiées PEP 621
│   ├── uv.lock               # Lockfile déterministe
│   └── main/                 # Cœur applicatif — Architecture Hexagonale
│       ├── domain/           # Entités & Value Objects (pur Python, zéro framework)
│       │   ├── entities.py   # Repository, Tag, Manifest, Layer, Referrer, ACLEntry
│       │   └── value_objects.py
│       ├── ports/            # Ports abstraits (Protocoles PEP 544)
│       │   ├── registry_port.py
│       │   └── acl_port.py
│       ├── use_cases/        # Logique métier framework-agnostic
│       │   ├── list_repositories.py
│       │   ├── inspect_tag.py
│       │   ├── diff_tags.py
│       │   ├── audit_image.py
│       │   ├── get_referrers.py
│       │   ├── manage_acl.py
│       │   └── issue_token.py
│       ├── adapters/
│       │   ├── inbound/
│       │   │   ├── rest_adapter.py      # DRF Views → Use Cases
│       │   │   ├── mcp_adapter.py       # FastMCP Tools → Use Cases
│       │   │   └── ai_chat_adapter.py   # SSE IA → Use Cases
│       │   └── outbound/
│       │       ├── oci_registry_adapter.py  # Port → Registre OCI direct
│       │       └── django_acl_adapter.py    # Port → Django ORM
│       ├── mcp.py            # Montage du serveur FastMCP (depuis mcp_adapter)
│       ├── admin.py          # django-unfold ModelAdmin → Use Cases
│       ├── models.py         # ACLEntry, User
│       ├── tokens.py         # Émission de tokens Docker JWT
│       └── management/commands/
│           └── run_mcp.py    # python manage.py run_mcp (stdio/SSE)
├── docker_registry_ui/       # Configuration Django + ASGI
│   ├── settings.py
│   ├── urls.py
│   └── asgi.py
├── web/                      # Frontend Vite + Bun + TypeScript
│   ├── src/
│   │   ├── components/       # DaisyUI v5 + Tailwind v4 + Lucide Icons
│   │   ├── hooks/            # TanStack Query v5 + Vercel AI SDK (useChat)
│   │   ├── stores/           # Zustand (Auth, Theme, UI)
│   │   ├── routes/           # React Router (dernière version stable)
│   │   ├── services/         # Axios Fetch Adapter + Endpoints typés
│   │   └── types/            # Typage strict TS OCI / Distribution / Users
│   ├── package.json          # Dépendances dont @ai-sdk/react
│   └── vite.config.ts
├── Dockerfile                # Multi-stage Bun + uv + Nginx (Conteneur Unique)
└── *.plan.md                 # Plans d'implémentation par tranche
```

---

## 4. Feuille de Route d'Exécution Recommandée

1. **Valider la Slice 1** : Installer le socle `uv` backend, initialiser `web/` avec Bun/Vite/DaisyUI/Zustand/Query/Router dernière version stable, connecter l'authentification et l'admin `django-unfold`.
2. **Déployer la Slice 2** : Implémenter la nouvelle expérience de découverte du catalogue (Command Palette ⌘K, Tag timeline, OCI metadata, `docker pull`).
3. **Activer la Slice 3** : Ajouter l'inspecteur visuel multi-arch, le treemap des layers, le générateur de tokens CI/CD et le testeur d'ACL en temps réel.
4. **Intégrer la Slice 4** : Déployer le serveur FastMCP et le Copilot IA pour interagir en langage naturel avec le registre.

---

## 5. Renommage du Projet & Conformité Licence

> **⚠️ Point Légal Important**

Le projet `registryo` est un **fork** de `inmagik/registryo` (Alberto Osio). Un examen du dépôt upstream révèle **l'absence de tout fichier LICENSE explicite**, ce qui signifie que le code est légalement sous copyright exclusif de l'auteur original — "tous droits réservés" par défaut.

### Actions Requises Avant Toute Distribution Publique

1. **Contacter Inmagik / Alberto Osio** pour obtenir une autorisation écrite de forker, modifier et redistribuer le projet sous un nouveau nom.
2. Ajouter un fichier `NOTICE` à la racine du dépôt reconnaissant la paternité de l'œuvre originale :

```text
Ce logiciel est dérivé de registryo (https://github.com/inmagik/registryo)
par Inmagik / Alberto Osio. Toutes modifications © 2nm-studio.
```

3. Ne pas distribuer publiquement le fork renommé avant d'avoir la clarification légale.

### Pistes de Nommage

Le nouveau nom doit signaler l'évolution tout en reconnaissant les origines :

| Nom | Concept | Disponibilité à vérifier |
| :--- | :--- | :--- |
| **Harbr** | Harbour → Point d'ancrage pour les artefacts | npm, PyPI, domaine |
| **OciBoard** | OCI + Dashboard | npm, PyPI, domaine |
| **Vaultio** | Vault → Coffre d'artefacts | npm, PyPI, domaine |
| **Registra** | Registre + moderne (-a) | npm, PyPI, domaine |
| **Skaffold** | *Déjà pris par Google* — ❌ à éviter | — |

> La décision finale du nom est à la discrétion de **2nm-studio**. Vérifier la disponibilité sur npm, PyPI, GitHub et les domaines .io/.dev avant de décider.

---

## 6. Tableau de Bord des Tranches (Mise à Jour)

| Tranche | Fichier Plan | Complexité | Valeur Produite |
| :--- | :--- | :--- | :--- |
| **Slice 1** | `01-slice-foundation-core.plan.md` | **Fondamental** | Socle outillage (`uv`, `bun`, Vite, TS, DaisyUI, Zustand, TanStack, Unfold) |
| **Slice 2** | `02-slice-registry-explorer-ux.plan.md` | **Essentiel** | UX réinventée : Command Palette, métriques, Tag Timeline |
| **Slice 3** | `03-slice-oci-deep-inspection-governance.plan.md` | **Avancé** | OCI v1.1, Multi-arch, Referrers, Webhooks, ACL Tester |
| **Slice 4** | `04-slice-ai-native-fastmcp.plan.md` | **Innovant** | FastMCP intégré, Copilot IA (⌘J), Analyseur d'images IA |
| **Slice 5** | `05-slice-hexagonal-architecture.plan.md` | **Transversal** | Architecture Hexagonale (Ports & Adapters) — socle de toutes les tranches |
