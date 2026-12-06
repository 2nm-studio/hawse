# Tranche 5 : Architecture Hexagonale du Backend (Ports & Adapters)

> **Prérequis :** Tranche 1 (Socle fondamental) complétée.
> **Dépend de :** Toutes les tranches ultérieures (Slice 2, 3, 4) DOIVENT utiliser ce pattern.

## 1. Objectifs de la Tranche

L'architecture hexagonale (Ports & Adapters, aussi connue sous le nom de "Clean Architecture" ou "Onion Architecture") garantit que :

1. **Zéro duplication de code** entre les adaptateurs (DRF REST, MCP, Endpoint IA, Admin Unfold).
2. **Testabilité maximale** : les Use Cases sont testés en isolation pure, sans base de données ni réseau.
3. **Flexibilité d'infrastructure** : on peut remplacer DRF par Inertia.js ou FastMCP par un autre protocole sans toucher à la logique métier.
4. **Séparation claire des responsabilités** : chaque couche a un rôle unique et ne dépend que des couches internes.

---

## 2. Schéma de l'Architecture Hexagonale

```mermaid
flowchart TD
    subgraph Adapters_In["Adaptateurs Entrants (Inbound)"]
        DRF["DRF Views\n(rest_adapter.py)"]
        MCP["FastMCP Tools\n(mcp_adapter.py)"]
        AIA["Endpoint IA Chat\n(ai_chat_adapter.py)"]
        ADM["Unfold Admin Actions\n(admin.py)"]
    end

    subgraph Core["Noyau Applicatif (Framework-Agnostic)"]
        UC["Use Cases\n(list_repos, inspect_tag,\ndiff_tags, audit_image,\nmanage_acl, get_referrers)"]
        DOM["Domaine\n(Entities, Value Objects)"]
        PORT["Ports\n(AbstractRegistryPort,\nAbstractACLPort)"]
        UC --> DOM
        UC --> PORT
    end

    subgraph Adapters_Out["Adaptateurs Sortants (Outbound)"]
        OCI["OCIRegistryAdapter\n(appels directs au registre)"]
        ORM["DjangoACLAdapter\n(Django ORM → ACLEntry)"]
    end

    DRF --> UC
    MCP --> UC
    AIA --> UC
    ADM --> UC
    PORT -->|implémenté par| OCI
    PORT -->|implémenté par| ORM
```

---

## 3. Structure de Dossiers Cible

```text
backend/
└── main/
    ├── domain/
    │   ├── __init__.py
    │   ├── entities.py              # Repository, Tag, Manifest, Layer, Referrer, ACLEntry (dataclasses)
    │   └── value_objects.py         # Digest, MediaType, Platform, LayerSize (frozen dataclasses)
    │
    ├── ports/
    │   ├── __init__.py
    │   ├── registry_port.py         # Protocol AbstractRegistryPort
    │   └── acl_port.py              # Protocol AbstractACLPort
    │
    ├── use_cases/
    │   ├── __init__.py
    │   ├── list_repositories.py     # ListRepositoriesUseCase
    │   ├── inspect_tag.py           # InspectTagUseCase
    │   ├── diff_tags.py             # DiffTagsUseCase
    │   ├── audit_image.py           # AuditImageOptimizationUseCase
    │   ├── get_referrers.py         # GetReferrersUseCase
    │   ├── manage_acl.py            # CreateACL, DeleteACL, ListACL, UpdateACLUseCases
    │   ├── issue_token.py           # IssueDockerJWTTokenUseCase (auth Docker daemon)
    │   └── manage_users.py          # CreateUser, ChangePassword, RecoverPasswordUseCases
    │
    ├── adapters/
    │   ├── __init__.py
    │   ├── inbound/
    │   │   ├── __init__.py
    │   │   ├── rest_adapter.py      # DRF APIView → Use Cases
    │   │   ├── mcp_adapter.py       # FastMCP Tools/Resources → Use Cases
    │   │   └── ai_chat_adapter.py   # SSE Streaming IA → Use Cases
    │   └── outbound/
    │       ├── __init__.py
    │       ├── oci_registry_adapter.py  # AbstractRegistryPort → appels registry OCI
    │       └── django_acl_adapter.py    # AbstractACLPort → Django ORM
    │
    ├── mcp.py                       # Importation et montage du serveur FastMCP depuis mcp_adapter
    ├── admin.py                     # django-unfold ModelAdmin → Use Cases (actions)
    ├── models.py                    # ACLEntry, (User via django.contrib.auth)
    ├── serializers.py               # DRF Serializers (uniquement pour validation/sérialisation)
    ├── urls.py                      # Routes URL → rest_adapter.py & ai_chat_adapter.py
    └── management/commands/
        └── run_mcp.py               # python manage.py run_mcp → mcp_adapter.mcp.run(stdio)
```

---

## 4. Spécification des Couches

### 4.1 Domaine (`domain/`)

Le domaine contient uniquement des **data classes Python pures** — aucun import Django, DRF, ou FastMCP.

```python
# backend/main/domain/entities.py
from __future__ import annotations
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class Layer:
    digest: str
    size: int
    media_type: str


@dataclass
class Manifest:
    repo_name: str
    reference: str           # tag ou digest
    digest: str
    media_type: str
    total_size: int
    layers: list[Layer] = field(default_factory=list)
    platforms: list[str] = field(default_factory=list)   # multi-arch
    created_at: Optional[str] = None
    subject: Optional[str] = None                         # OCI v1.1 referrers chain

    def to_dict(self) -> dict:
        return {
            "repo_name": self.repo_name,
            "reference": self.reference,
            "digest": self.digest,
            "media_type": self.media_type,
            "total_size": self.total_size,
            "layers": [{"digest": l.digest, "size": l.size} for l in self.layers],
            "platforms": self.platforms,
            "created_at": self.created_at,
        }


@dataclass
class ACLEntry:
    id: Optional[int]
    user: str
    image: str              # Pattern glob (ex: "myapp/*")
    pull: bool = True
    push: bool = False
    delete: bool = False
```

### 4.2 Ports (`ports/`)

Les ports sont des **protocoles Python** (PEP 544) — interfaces abstraites sans implémentation.

```python
# backend/main/ports/registry_port.py
from __future__ import annotations
from typing import Protocol
from main.domain.entities import Manifest


class AbstractRegistryPort(Protocol):
    def list_repositories(self, pattern: str = "*") -> list[str]: ...
    def get_manifest(self, repo_name: str, reference: str) -> Manifest: ...
    def list_tags(self, repo_name: str, n: int = 100, last: str = "") -> list[str]: ...
    def get_referrers(
        self, repo_name: str, digest: str, artifact_type: str = ""
    ) -> list[dict]: ...
    def get_blob_size(self, repo_name: str, digest: str) -> int: ...
```

### 4.3 Use Cases (`use_cases/`)

**Règles strictes :**
- Un Use Case = une classe avec une méthode `execute(input) -> output`.
- Input et Output sont des dataclasses typées.
- Le Use Case reçoit ses dépendances par injection dans `__init__`.
- **Aucun import Django ORM, DRF, FastMCP, ou requests ici.**

```python
# backend/main/use_cases/diff_tags.py
from __future__ import annotations
from dataclasses import dataclass
from main.ports.registry_port import AbstractRegistryPort
from main.domain.entities import Manifest


@dataclass
class DiffTagsInput:
    repo_name: str
    tag_base: str
    tag_target: str


@dataclass
class DiffTagsOutput:
    repo_name: str
    tag_base: str
    tag_target: str
    size_base_bytes: int
    size_target_bytes: int
    delta_bytes: int
    added_layers_count: int
    removed_layers_count: int
    common_layers_count: int

    def to_dict(self) -> dict:
        return self.__dict__


class DiffTagsUseCase:
    def __init__(self, registry: AbstractRegistryPort) -> None:
        self._registry = registry

    def execute(self, inp: DiffTagsInput) -> DiffTagsOutput:
        manifest_a: Manifest = self._registry.get_manifest(inp.repo_name, inp.tag_base)
        manifest_b: Manifest = self._registry.get_manifest(inp.repo_name, inp.tag_target)

        digests_a = {l.digest: l.size for l in manifest_a.layers}
        digests_b = {l.digest: l.size for l in manifest_b.layers}

        return DiffTagsOutput(
            repo_name=inp.repo_name,
            tag_base=inp.tag_base,
            tag_target=inp.tag_target,
            size_base_bytes=sum(digests_a.values()),
            size_target_bytes=sum(digests_b.values()),
            delta_bytes=sum(digests_b.values()) - sum(digests_a.values()),
            added_layers_count=len([d for d in digests_b if d not in digests_a]),
            removed_layers_count=len([d for d in digests_a if d not in digests_b]),
            common_layers_count=len([d for d in digests_a if d in digests_b]),
        )
```

### 4.4 Adaptateurs Sortants (`adapters/outbound/`)

Les adapters outbound **implémentent les ports** en utilisant les technologies concrètes (Django ORM, appels HTTP au registre OCI).

```python
# backend/main/adapters/outbound/oci_registry_adapter.py
"""
Adaptateur sortant : implémente AbstractRegistryPort en appelant directement le registre OCI.
Utilise les credentials configurés dans les settings Django (pas de HTTP vers sa propre API).
"""
from __future__ import annotations
import requests
from django.conf import settings
from main.domain.entities import Manifest, Layer
from main.ports.registry_port import AbstractRegistryPort


class OCIRegistryAdapter:
    """Implémente AbstractRegistryPort via l'API OCI Distribution v2/v3."""

    def __init__(self) -> None:
        self._base_url = settings.REGISTRY_URL
        self._verify_ssl = settings.REGISTRY_VERIFY_SSL

    def _session(self) -> requests.Session:
        s = requests.Session()
        s.verify = self._verify_ssl
        return s

    def list_repositories(self, pattern: str = "*") -> list[str]:
        import fnmatch
        resp = self._session().get(f"{self._base_url}/v2/_catalog")
        resp.raise_for_status()
        repos = resp.json().get("repositories", [])
        if pattern == "*":
            return repos
        return [r for r in repos if fnmatch.fnmatch(r, pattern)]

    def get_manifest(self, repo_name: str, reference: str) -> Manifest:
        resp = self._session().get(
            f"{self._base_url}/v2/{repo_name}/manifests/{reference}",
            headers={"Accept": "application/vnd.oci.image.manifest.v1+json"},
        )
        resp.raise_for_status()
        data = resp.json()
        layers = [
            Layer(digest=l["digest"], size=l["size"], media_type=l.get("mediaType", ""))
            for l in data.get("layers", [])
        ]
        return Manifest(
            repo_name=repo_name,
            reference=reference,
            digest=resp.headers.get("Docker-Content-Digest", ""),
            media_type=data.get("mediaType", ""),
            total_size=sum(l.size for l in layers),
            layers=layers,
        )

    def list_tags(self, repo_name: str, n: int = 100, last: str = "") -> list[str]:
        params = {"n": n}
        if last:
            params["last"] = last
        resp = self._session().get(
            f"{self._base_url}/v2/{repo_name}/tags/list", params=params
        )
        resp.raise_for_status()
        return resp.json().get("tags", [])

    def get_referrers(self, repo_name: str, digest: str, artifact_type: str = "") -> list[dict]:
        params = {}
        if artifact_type:
            params["artifactType"] = artifact_type
        resp = self._session().get(
            f"{self._base_url}/v2/{repo_name}/referrers/{digest}", params=params
        )
        resp.raise_for_status()
        return resp.json().get("manifests", [])

    def get_blob_size(self, repo_name: str, digest: str) -> int:
        resp = self._session().head(
            f"{self._base_url}/v2/{repo_name}/blobs/{digest}"
        )
        resp.raise_for_status()
        return int(resp.headers.get("Content-Length", 0))
```

### 4.5 Admin Unfold avec Use Cases (`admin.py`)

```python
# backend/main/admin.py (extrait)
from unfold.admin import ModelAdmin
from unfold.decorators import action
from django.contrib import admin
from main.models import ACLEntry
from main.use_cases.audit_image import AuditImageOptimizationUseCase, AuditImageInput
from main.adapters.outbound.oci_registry_adapter import OCIRegistryAdapter


@admin.register(ACLEntry)
class ACLEntryAdmin(ModelAdmin):
    list_display = ["user", "image", "pull", "push", "delete"]

    @action(description="Auditer l'image avec l'IA")
    def audit_selected_images(self, request, queryset):
        """Action Unfold qui appelle le même Use Case que FastMCP — zéro duplication."""
        registry = OCIRegistryAdapter()
        for entry in queryset:
            result = AuditImageOptimizationUseCase(registry).execute(
                AuditImageInput(repo_name=entry.image, tag="latest")
            )
            self.message_user(
                request,
                f"{entry.image}: {result.total_size_mb} MB — {len(result.recommendations)} recommandation(s)",
            )
```

---

## 5. Stratégie de Tests

| Couche | Type de Test | Mock / Fixture |
| :--- | :--- | :--- |
| **Domaine** (`entities.py`) | Tests unitaires purs | Aucun mock nécessaire |
| **Use Cases** | Tests unitaires | Mock de `AbstractRegistryPort` / `AbstractACLPort` |
| **Adapters Outbound** | Tests d'intégration | Registry OCI de test (ex: `distribution/distribution` Docker) |
| **Adapters Inbound (DRF)** | Tests API (`APIClient`) | Mock des Use Cases |
| **Adapters Inbound (MCP)** | Tests MCP | FastMCP test client |
| **Admin Unfold** | Tests d'intégration | Django `TestClient` admin |

```python
# Exemple : test unitaire du DiffTagsUseCase (aucune dépendance externe)
from unittest.mock import MagicMock
from main.use_cases.diff_tags import DiffTagsUseCase, DiffTagsInput
from main.domain.entities import Manifest, Layer

def test_diff_tags_detects_added_layer():
    # Arrange
    registry = MagicMock()
    registry.get_manifest.side_effect = [
        Manifest("app", "v1.0", "sha256:aaa", "oci", 100, [Layer("sha256:L1", 50, "")]),
        Manifest("app", "v1.1", "sha256:bbb", "oci", 150, [
            Layer("sha256:L1", 50, ""),
            Layer("sha256:L2", 100, ""),   # nouveau layer
        ]),
    ]

    # Act
    result = DiffTagsUseCase(registry).execute(
        DiffTagsInput("app", "v1.0", "v1.1")
    )

    # Assert
    assert result.added_layers_count == 1
    assert result.removed_layers_count == 0
    assert result.delta_bytes == 100
```

---

## 6. Règles de Gouvernance Architecturale

> Ces règles sont à faire respecter par revue de code (PR checks) :

1. **Aucun import Django dans `domain/` ou `use_cases/`** — vérifié par un linter (`import-linter` ou `pylint`).
2. **Aucun `import requests` dans `use_cases/`** — les appels réseau vivent dans `adapters/outbound/`.
3. **Aucune logique métier dans `adapters/`** — les adapters délèguent, ils ne décident pas.
4. **Chaque Use Case a au moins un test unitaire** avant d'être considéré comme "done".
5. **Injection de dépendances explicite** — pas de singletons globaux, pas de `settings.X` dans les Use Cases.

---

## 7. Question Ouverte : DRF vs Inertia.js pour l'Interface Web

> Cette décision n'impacte pas les Use Cases (c'est l'intérêt de l'architecture hexagonale).

| Critère | Option A : SPA (DRF + TanStack) | Option B : Inertia.js (Django + React) |
| :--- | :--- | :--- |
| **Auth Web** | JWT dans `localStorage` / Cookie `httpOnly` | Session Django (cookies, plus sécurisé par défaut) |
| **API REST nécessaire ?** | Oui (pour le frontend web ET le Docker daemon) | Partielle (Docker daemon uniquement) |
| **DRF conservé ?** | Oui, pour toutes les routes `/v1/` | Oui, mais uniquement pour `/v1/auth/` et proxy registre |
| **Complexité** | Moderate (SPA connue) | Faible (moins de endpoints à maintenir) |
| **Routing** | React Router (côté client) | Django URLs + Inertia (côté serveur) |
| **Recommandation** | ✅ **Recommandé pour Slice 1-3** | Évaluer en Slice 2 comme expérimentation |

**Conclusion :** Quelle que soit la décision, les **Use Cases ne changent pas**. Seul l'adaptateur entrant (`rest_adapter.py` → `inertia_adapter.py`) change. DRF reste obligatoire pour les endpoints machine-to-machine (Docker daemon, tokens JWT).

---

## 8. Critères d'Acceptation de la Tranche 5

- [ ] La structure de dossiers `domain/`, `ports/`, `use_cases/`, `adapters/inbound/`, `adapters/outbound/` est créée dans `backend/main/`.
- [ ] `import-linter` (ou équivalent) bloque tout import Django/DRF/FastMCP dans `domain/` et `use_cases/` en CI.
- [ ] `ListRepositoriesUseCase`, `InspectTagUseCase`, `DiffTagsUseCase`, `AuditImageOptimizationUseCase`, et `GetReferrersUseCase` ont chacun leur test unitaire avec 0 dépendance externe.
- [ ] `OCIRegistryAdapter` implémente `AbstractRegistryPort` sans erreur mypy (strict).
- [ ] `DjangoACLAdapter` implémente `AbstractACLPort` et les CRUD ACL fonctionnent via les tests d'intégration.
- [ ] `mcp_adapter.py` et `rest_adapter.py` appellent les mêmes Use Cases — vérifié par revue croisée (aucune logique dupliquée).
- [ ] `admin.py` (django-unfold) utilise les Use Cases pour les actions d'audit — pas de logique métier inline.
