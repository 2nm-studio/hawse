# Tranche 4 : Capacités IA-Natives & Intégration FastMCP (Slice AI-Native FastMCP)

## 1. Objectifs de la Tranche
Cette tranche positionne la plateforme à la pointe de l'innovation en intégrant nativement l'intelligence artificielle et le protocole **Model Context Protocol (MCP)** via **FastMCP** ([gofastmcp.com](https://gofastmcp.com/docs/getting-started/welcome)) et le **Vercel AI SDK** :
1. **FastMCP intégré directement au Backend (`backend/main/mcp.py`)** : Le serveur MCP n'est PAS un projet isolé, il fait partie intégrante du backend Django ! Il accède directement aux modèles (`User`, `ACLEntry`), aux tokens et au proxy de registre, et peut être lancé via `python manage.py run_mcp` (stdio pour Claude/Cursor/Antigravity) ou exposé en endpoint SSE/HTTP sur ASGI.
2. **Copilot IA Frontend avec Vercel AI SDK (`@ai-sdk/react`)** : Un panneau latéral d'assistance conversationnelle (`⌘J`) utilisant `useChat` avec streaming en temps réel, exécution visuelle d'outils (Tool Calling UI), et markdown riche.
3. **Analyseur & Optimiseur d'Images Assisté par IA** : Diagnostic en 1 clic de l'image (anti-patterns dans les layers, caches non vidés, base images obsolètes, estimation du gain de taille avec multi-stage build).
4. **Générateur Automatique de Release Notes / Changelog** : Comparaison sémantique entre deux tags (`v1.4.0` vs `v1.5.0`) générant un résumé clair des changements apportés.

---

## 2. Architecture Globale Unifiée Backend + Vercel AI SDK

```mermaid
flowchart TD
    subgraph Agents["Assistants IA Externes"]
        Claude["Claude Desktop / Cursor"]
        AGY["Antigravity / LLM Agents"]
    end

    subgraph BackendApp["Backend Unifié (backend/)"]
        subgraph DjangoCore["Django / DRF / ASGI"]
            API["API REST (/v1/)"]
            ChatStream["Endpoint Streaming IA (/v1/ai/chat/)"]
            Admin["Unfold Admin (/admin/)"]
        end
        subgraph NativeMCP["Module FastMCP Natif (main/mcp.py)"]
            Tools["Tools (Inspect, Diff, Audit, Referrers)"]
            Resources["Resources (registry://catalog, manifest)"]
        end
        DjangoCore <--> NativeMCP
    end

    subgraph FrontendApp["Frontend (web/)"]
        VercelSDK["Vercel AI SDK (@ai-sdk/react: useChat)"]
        CopilotDrawer["Copilot Drawer (⌘J) avec Tool Call Widgets"]
        VercelSDK --> CopilotDrawer
    end

    Agents -- "MCP Protocol (stdio via manage.py run_mcp)" --> NativeMCP
    FrontendApp -- "HTTP SSE Streaming (/v1/ai/chat/)" --> ChatStream
    ChatStream -- "Invoque les outils internes" --> NativeMCP
```

---

## 3. Architecture Hexagonale du Backend : Zéro Duplication de Code

> **Principe Fondamental** : DRF views, MCP tools, django-unfold admin actions, et l'endpoint IA de chat **appellent tous les mêmes Use Cases**. Il n'y a **aucune duplication** de logique métier. L'ancien pattern (MCP → HTTP → propre API) est **interdit**.

### 3.1 Structure des Couches (Ports & Adapters)

```text
backend/
└── main/
    ├── domain/                      # Entités & Value Objects (pur Python, zéro framework)
    │   ├── entities.py              # Repository, Tag, Manifest, Layer, Referrer, ACLEntry
    │   └── value_objects.py         # Digest, MediaType, Platform, LayerSize
    │
    ├── use_cases/                   # Logique métier (pur Python, framework-agnostic)
    │   ├── list_repositories.py     # ListRepositoriesUseCase
    │   ├── inspect_tag.py           # InspectTagUseCase
    │   ├── diff_tags.py             # DiffTagsUseCase
    │   ├── audit_image.py           # AuditImageOptimizationUseCase
    │   ├── get_referrers.py         # GetReferrersUseCase
    │   └── manage_acl.py            # CreateACLUseCase, DeleteACLUseCase, ListACLUseCase
    │
    ├── ports/                       # Interfaces abstraites (contrats)
    │   ├── registry_port.py         # AbstractRegistryPort (protocole vers le registre OCI)
    │   └── acl_port.py              # AbstractACLPort (protocole vers la persistance ACL)
    │
    ├── adapters/                    # Implémentations concrètes des ports
    │   ├── outbound/
    │   │   ├── django_acl_adapter.py    # ACLPort → Django ORM (ACLEntry model)
    │   │   └── oci_registry_adapter.py  # RegistryPort → appels directs au registre OCI
    │   └── inbound/
    │       ├── rest_adapter.py          # DRF Views → appelle les Use Cases
    │       ├── mcp_adapter.py           # FastMCP Tools → appelle les Use Cases
    │       └── ai_chat_adapter.py       # Endpoint SSE streaming → appelle les Use Cases
    │
    ├── mcp.py                       # Initialisation & montage du serveur FastMCP
    └── management/commands/
        └── run_mcp.py               # python manage.py run_mcp (stdio pour Claude/Cursor/Antigravity)
```

### 3.2 Exemple Concret : Use Case `InspectTagUseCase`

```python
# backend/main/use_cases/inspect_tag.py
"""
Use Case : Inspection d'un tag OCI/Docker.
Framework-agnostic — peut être appelé par DRF, FastMCP, ou l'endpoint IA.
"""
from __future__ import annotations
from dataclasses import dataclass
from main.domain.entities import Manifest
from main.ports.registry_port import AbstractRegistryPort


@dataclass
class InspectTagInput:
    repo_name: str
    tag: str


class InspectTagUseCase:
    def __init__(self, registry: AbstractRegistryPort) -> None:
        self._registry = registry

    def execute(self, inp: InspectTagInput) -> Manifest:
        """Récupère le manifeste OCI complet pour un tag donné."""
        return self._registry.get_manifest(inp.repo_name, inp.tag)
```

### 3.3 Adaptateur Entrant : `mcp_adapter.py` (FastMCP → Use Cases)

```python
# backend/main/adapters/inbound/mcp_adapter.py
"""
Adaptateur inbound FastMCP.
Chaque tool MCP délègue à un Use Case — AUCUNE logique métier ici, AUCUN appel HTTP.
"""
from fastmcp import FastMCP
from main.use_cases.list_repositories import ListRepositoriesUseCase, ListRepositoriesInput
from main.use_cases.inspect_tag import InspectTagUseCase, InspectTagInput
from main.use_cases.diff_tags import DiffTagsUseCase, DiffTagsInput
from main.use_cases.audit_image import AuditImageOptimizationUseCase, AuditImageInput
from main.use_cases.get_referrers import GetReferrersUseCase, GetReferrersInput
from main.adapters.outbound.django_acl_adapter import DjangoACLAdapter
from main.adapters.outbound.oci_registry_adapter import OCIRegistryAdapter

mcp = FastMCP(
    "Registryo MCP Server",
    description="Interface MCP pour l'inspection, l'optimisation et la gestion du registre Docker/OCI.",
)

# Injection de dépendances
_registry = OCIRegistryAdapter()
_acl = DjangoACLAdapter()


@mcp.tool()
def registry_list_repositories(pattern: str = "*") -> list[str]:
    """Liste tous les dépôts disponibles avec filtrage optionnel par glob."""
    result = ListRepositoriesUseCase(_registry).execute(
        ListRepositoriesInput(pattern=pattern)
    )
    return result.repositories


@mcp.tool()
def registry_inspect_tag(repo_name: str, tag: str) -> dict:
    """Récupère le manifeste OCI complet, les layers et les métadonnées d'un tag."""
    manifest = InspectTagUseCase(_registry).execute(
        InspectTagInput(repo_name=repo_name, tag=tag)
    )
    return manifest.to_dict()


@mcp.tool()
def registry_diff_tags(repo_name: str, tag_base: str, tag_target: str) -> dict:
    """Compare deux versions d'une image (diff de layers, variation de taille)."""
    result = DiffTagsUseCase(_registry).execute(
        DiffTagsInput(repo_name=repo_name, tag_base=tag_base, tag_target=tag_target)
    )
    return result.to_dict()


@mcp.tool()
def registry_audit_image_optimization(repo_name: str, tag: str) -> dict:
    """Analyse les couches pour détecter des anti-patterns (caches non purgés, taille anormale)."""
    result = AuditImageOptimizationUseCase(_registry).execute(
        AuditImageInput(repo_name=repo_name, tag=tag)
    )
    return result.to_dict()


@mcp.tool()
def registry_get_referrers(repo_name: str, digest: str, artifact_type: str = "") -> list[dict]:
    """Découvre les signatures Cosign, SBOMs et attestations via l'API Referrers CNCF."""
    result = GetReferrersUseCase(_registry).execute(
        GetReferrersInput(repo_name=repo_name, digest=digest, artifact_type=artifact_type)
    )
    return [r.to_dict() for r in result.referrers]


# ==========================================
# RESSOURCES MCP (RESOURCES)
# ==========================================

@mcp.resource("registry://catalog")
def get_catalog_resource() -> str:
    """Fournit la liste brute des dépôts au format JSON."""
    import json
    repos = ListRepositoriesUseCase(_registry).execute(ListRepositoriesInput()).repositories
    return json.dumps(repos)


@mcp.resource("registry://{repo_name}/{tag}/manifest")
def get_manifest_resource(repo_name: str, tag: str) -> str:
    """Fournit le manifeste OCI brut pour un tag donné."""
    import json
    manifest = InspectTagUseCase(_registry).execute(
        InspectTagInput(repo_name=repo_name, tag=tag)
    )
    return json.dumps(manifest.to_dict())
```

### 3.4 Adaptateur Entrant : `rest_adapter.py` (DRF → **mêmes** Use Cases)

```python
# backend/main/adapters/inbound/rest_adapter.py
"""
Adaptateur inbound DRF.
Les vues DRF délèguent aux mêmes Use Cases que le MCP — zéro duplication.
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from main.use_cases.list_repositories import ListRepositoriesUseCase, ListRepositoriesInput
from main.use_cases.inspect_tag import InspectTagUseCase, InspectTagInput
from main.adapters.outbound.oci_registry_adapter import OCIRegistryAdapter

_registry = OCIRegistryAdapter()


class RepositoryCatalogView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        pattern = request.query_params.get("pattern", "*")
        result = ListRepositoriesUseCase(_registry).execute(
            ListRepositoriesInput(pattern=pattern)
        )
        return Response({"repositories": result.repositories})


class TagManifestView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, repo_name: str, ref: str):
        manifest = InspectTagUseCase(_registry).execute(
            InspectTagInput(repo_name=repo_name, tag=ref)
        )
        return Response(manifest.to_dict())
```

### 3.5 Endpoint SSE Streaming IA (`ai_chat_adapter.py`)

```python
# backend/main/adapters/inbound/ai_chat_adapter.py
"""
Endpoint ASGI streaming pour le Copilot IA frontend (Vercel AI SDK).
Reçoit les messages du chat, invoque les Use Cases via function calling LLM.
"""
import json
from django.http import StreamingHttpResponse
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
# Délègue aux mêmes Use Cases — aucune duplication
from main.use_cases.list_repositories import ListRepositoriesUseCase, ListRepositoriesInput
from main.use_cases.audit_image import AuditImageOptimizationUseCase, AuditImageInput
from main.adapters.outbound.oci_registry_adapter import OCIRegistryAdapter

_registry = OCIRegistryAdapter()

# Mapping des tool calls LLM vers les Use Cases
TOOL_REGISTRY = {
    "registry_list_repositories": lambda args: ListRepositoriesUseCase(_registry).execute(
        ListRepositoriesInput(pattern=args.get("pattern", "*"))
    ).repositories,
    "registry_audit_image_optimization": lambda args: AuditImageOptimizationUseCase(_registry).execute(
        AuditImageInput(repo_name=args["repo_name"], tag=args["tag"])
    ).to_dict(),
}


class AIChatStreamView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        messages = request.data.get("messages", [])

        def sse_generator():
            # Appel LLM avec tool calling (ex: Google Gemini / Anthropic via litellm)
            # Le LLM décide quels Use Cases appeler — l'adapter orchestre
            yield f"data: {json.dumps({'type': 'text', 'text': 'Analyse en cours...'})}\n\n"
            # ... streaming des chunks de réponse LLM + résultats des tool calls
            yield "data: [DONE]\n\n"

        return StreamingHttpResponse(
            sse_generator(),
            content_type="text/event-stream",
        )
```

### 3.6 Commande de Lancement MCP (`run_mcp.py`)

```python
# backend/main/management/commands/run_mcp.py
"""
Commande Django pour lancer le serveur FastMCP.
Usage : python manage.py run_mcp
Compatible Claude Desktop, Cursor, Antigravity (stdio).
"""
from django.core.management.base import BaseCommand
from main.mcp import mcp


class Command(BaseCommand):
    help = "Lance le serveur FastMCP (stdio) pour les agents IA externes."

    def handle(self, *args, **options):
        self.stdout.write("Démarrage du serveur FastMCP (stdio)...")
        mcp.run(transport="stdio")
```

---

## 4. Expérience Utilisateur IA dans le Frontend (`web/`)

### 4.1 Copilot Drawer Conversationnel (`web/src/components/ai/CopilotDrawer.tsx`)
- Accessible via une icône flottante ou le raccourci `⌘J`.
- Interface de chat avec streaming de réponse (Markdown riche, syntax highlighting, blocs de code prêts à copier).
- **Vercel AI SDK** (`@ai-sdk/react`, `useChat`) pour le streaming SSE vers `/v1/ai/chat/`.
- **Suggestions prédéfinies cliquables** :
  - *"Quelles sont mes 3 images les plus lourdes ?"*
  - *"Y a-t-il des tags anciens (> 90 jours) qui consomment du stockage inutilement ?"*
  - *"Compare le tag staging et production de l'API."*

### 4.2 Diagnostic & Optimisation en 1 Clic (`TagDetailView.tsx`)
Sur la page d'un tag, un bouton **"Analyser avec l'IA"** (icône Sparkles) ouvre une modale de diagnostic instantané :
1. **Score d'optimisation** (ex: `72/100`).
2. **Estimation d'économie d'espace** (ex: `Gain potentiel : ~340 MB (35%)`).
3. **Recommandations concrètes de Dockerfile** :
   ```dockerfile
   # Recommandation IA : Utiliser multi-stage build et --no-cache
   FROM python:3.12-alpine AS builder
   COPY requirements.txt .
   RUN pip install --no-cache-dir -r requirements.txt
   ```

---

## 5. Critères d'Acceptation de la Tranche 4

- [ ] `python manage.py run_mcp` démarre le serveur FastMCP en stdio sans erreur.
- [ ] Les outils `registry_list_repositories`, `registry_inspect_tag` et `registry_diff_tags` peuvent être appelés par un agent MCP (ex: Claude Desktop ou Antigravity) **sans** passer par une requête HTTP vers `/v1/`.
- [ ] DRF views et MCP tools appellent les **mêmes Use Cases** — vérifié par un test unitaire qui mocke uniquement l'`OCIRegistryAdapter`.
- [ ] L'endpoint `/v1/ai/chat/` stream une réponse SSE valide en réponse à une question en langage naturel.
- [ ] Le panneau Copilot s'ouvre avec `⌘J` et répond aux questions en temps réel via l'endpoint SSE.
- [ ] Le bouton d'optimisation IA fournit un rapport structuré (score, layers volumineuses, recommandations Dockerfile).
- [ ] Aucune duplication de logique métier entre `mcp_adapter.py`, `rest_adapter.py`, et `ai_chat_adapter.py` — vérifié par review croisée.
