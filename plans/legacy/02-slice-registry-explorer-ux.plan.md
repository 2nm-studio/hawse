# Tranche 2 : UX Réinventée & Explorateur de Registre (Slice Explorer UX)

## 1. Objectifs de la Tranche
Cette tranche réinvente complètement l'expérience de navigation dans le registre :
- **Abandon du modèle 1:1 legacy** : Fini les listes basiques de textes avec simple lien. L'interface adopte les codes visuels et ergonomiques des outils Cloud-Native modernes (GitHub Container Registry, Harbor, Docker Hub v2).
- **Command Palette Globale (⌘K / Ctrl+K)** : Accès instantané au catalogue, aux tags, aux paramètres et aux actions rapides depuis n'importe quel écran.
- **Tableau de Bord & Vue Hybride** : Affichage au choix en cartes interactives (Cards DaisyUI) ou en tableau haute densité pour les équipes DevOps gérant des centaines d'images.
- **Chronologie des Tags & Snippet `docker pull` Intelligent** : Sélecteur d'architecture à la volée avec commande prête à exécuter.
- **Affichage des Métadonnées & Annotations OCI** : Rendu dynamique de la description du dépôt (`org.opencontainers.image.description`).

---

## 2. Nouvelles Compositions UX & Composants

```mermaid
flowchart LR
    subgraph Navbar["En-tête & Command Bar"]
        Brand["Registryo Console"]
        Palette["Recherche Globale (⌘K)"]
        Theme["Sélecteur de Thème"]
        UserMenu["Menu Utilisateur & Badge Rôle"]
    end

    subgraph Dashboard["Dashboard & Catalogue"]
        Metrics["Statistiques (Dépôts, Tags, Stockage)"]
        Controls["Filtres, Tri & Toggle Grille / Tableau"]
        Grid["Cartes Dépôts avec Jdenticon, Tags & Pull Rapide"]
    end

    subgraph RepoView["Vue Dépôt Moderne"]
        Header["Nom Dépôt + Description OCI Markdown"]
        PullBox["Smart Docker Pull Snippet (One-Click Copy)"]
        Timeline["Chronologie des Tags avec Badges Multi-Arch"]
        ACLList["Utilisateurs autorisés avec Badges de Droits"]
    end

    Navbar --> Dashboard
    Dashboard --> RepoView
```

---

## 3. Spécification des Composants Frontend

### 3.1 Command Palette Globale (`web/src/components/layout/CommandPalette.tsx`)
Permet de naviguer ou filtrer les dépôts au clavier sans lever les mains :
- Raccourci `⌘K` (Mac) ou `Ctrl+K` (Linux/Windows).
- Recherche floue sur l'ensemble des dépôts et tags du catalogue.
- Actions directes : "Changer de thème", "Gérer les utilisateurs", "Mon profil", "Se déconnecter".

### 3.2 Snippet `docker pull` avec Sélecteur d'Architecture (`web/src/components/registry/DockerPullSnippet.tsx`)
Remplace le texte brut par un widget interactif :
```tsx
import { useState } from "react";
import { Copy, Check, Terminal } from "lucide-react";
import { toast } from "sonner";

interface DockerPullSnippetProps {
  registryHost: string;
  repoName: string;
  tagName: string;
  platforms?: string[];
}

export function DockerPullSnippet({ registryHost, repoName, tagName, platforms = [] }: DockerPullSnippetProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<string>("default");
  const [copied, setCopied] = useState(false);

  const command = selectedPlatform === "default"
    ? `docker pull ${registryHost}/${repoName}:${tagName}`
    : `docker pull --platform ${selectedPlatform} ${registryHost}/${repoName}:${tagName}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(command);
    setCopied(true);
    toast.success("Commande copiée dans le presse-papier !");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-base-300 rounded-xl p-4 border border-base-content/10 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-base-content/70">
          <Terminal size={16} />
          <span>Commande de téléchargement</span>
        </div>
        {platforms.length > 1 && (
          <select
            className="select select-xs select-bordered"
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
          >
            <option value="default">Architecture par défaut</option>
            {platforms.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        )}
      </div>
      <div className="flex items-center justify-between bg-base-100 rounded-lg p-2.5 font-mono text-xs sm:text-sm">
        <span className="truncate mr-2 text-primary">{command}</span>
        <button
          onClick={copyToClipboard}
          className="btn btn-ghost btn-xs btn-square"
          title="Copier la commande"
        >
          {copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
        </button>
      </div>
    </div>
  );
}
```

---

### 3.3 Dashboard & Vue Catalogue Hybride (`web/src/views/catalog/CatalogView.tsx`)
Remplace la liste linéaire par un tableau de bord moderne :
- **Cartes Statistiques** : Nombre de dépôts visibles, total de tags indexés, espace estimé.
- **Boutons de Bascule d'Affichage** :
  - **Mode Grille (Grid)** : Cartes avec avatar Jdenticon coloré, indicateurs visuels des derniers tags, bouton de copie rapide du nom de l'image.
  - **Mode Tableau (Table)** : Densité d'information pour écrans d'administration avec colonnes triables (Nom, Tags disponibles, Rôle de l'utilisateur sur le dépôt).
- **Filtres Avancés** : Recherche textuelle instantanée (`useDebounce`), filtre par préfixe/dossier (ex: `apps/*`, `infra/*`).

---

### 3.4 Vue Dépôt & Chronologie des Tags (`web/src/views/catalog/RepositoryView.tsx`)
- En-tête avec fil d'Ariane dynamique (`Accueil > backend-service`).
- Description Markdown OCI si renseignée dans le manifeste (`org.opencontainers.image.description`).
- Liste chronologique des tags avec :
  - Nom du tag (badge `latest` mis en valeur visuellement).
  - Badges d'architectures disponibles (`linux/amd64`, `linux/arm64`).
  - Digest court sha256 avec infobulle du hash complet.
  - Accès direct au manifeste en 1 clic.
- Section dédiée "Équipe & Permissions" affichant les utilisateurs ayant des droits d'accès (`pull`, `push`, ou `pull,push`) avec avatars et badges explicites.

---

## 4. Hooks TanStack Query Dédiés

```typescript
// web/src/hooks/useCatalogQuery.ts
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

export interface CatalogData {
  repositories: string[];
}

export function useCatalogQuery() {
  return useQuery({
    queryKey: ["registry", "catalog"],
    queryFn: async () => {
      const res = await api.get<CatalogData>("/registry/catalog/");
      return res.data;
    },
    staleTime: 1000 * 60 * 3, // Cache 3 minutes
  });
}

// web/src/hooks/useRepositoryTagsQuery.ts
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { RepositoryTagsResponse } from "../types/registry.types";

export function useRepositoryTagsQuery(repoName: string) {
  return useQuery({
    queryKey: ["registry", "tags", repoName],
    queryFn: async () => {
      const res = await api.get<RepositoryTagsResponse>(`/registry/${repoName}/tags/list/`);
      return res.data;
    },
    enabled: Boolean(repoName),
  });
}
```

---

## 5. Critères d'Acceptation de la Tranche 2
- [ ] La palette de commande (⌘K) s'ouvre avec le raccourci clavier et filtre immédiatement les dépôts.
- [ ] Le catalogue s'affiche en vue Grille ou Tableau selon le choix de l'utilisateur, et ce choix est mémorisé.
- [ ] La saisie dans le champ de recherche filtre les dépôts instantanément sans latence grâce au debounce.
- [ ] Le widget `docker pull` permet de sélectionner l'architecture et copie la commande exacte avec notification toast.
- [ ] La vue détail d'un dépôt présente les tags avec badges d'architectures et affiche clairement les permissions accordées aux utilisateurs.


---

## Décision Architecturale : Communication Web ↔ Backend

### Option A : SPA Pure (Recommandée pour Slice 1-3)

```mermaid
flowchart LR
    Browser["Navigateur\n(web/)"] -- "HTTP /v1/ (Axios + TanStack Query)" --> Nginx
    Docker["Docker Daemon"] -- "HTTP /v1/auth/ + /v1/registry/*" --> Nginx
    Nginx -- "proxy_pass :8000" --> Django["Django (uvicorn)\n:8000"]
```

- **Communication :** `web/` → Axios → `/v1/*` → DRF views → Use Cases
- **Auth :** Token JWT Django REST (`Authorization: Token xxx`) stocké en `httpOnly` cookie
- **DRF :** Conservé pour TOUTES les routes `/v1/` (web UI + Docker daemon)
- **Garantie conteneur unique :** Nginx sert les assets statiques de `web/dist/` et proxifie `/v1/` et `/admin/` vers uvicorn — même Dockerfile, même pod

### Option B : Inertia.js (À Évaluer en Slice 2)

```mermaid
flowchart LR
    Browser["Navigateur"] -- "HTML + JSON Inertia" --> Django
    Docker["Docker Daemon"] -- "HTTP /v1/auth/ REST" --> Django
    Django -- "Inertia render (pages React)" --> Browser
    Django -- "Session cookie" --> Browser
```

- **Communication :** Django views rendent des pages React via le protocole Inertia (pas d'API REST séparée pour l'UI)
- **Auth :** Session Django standard (cookies, CSRF) — plus sécurisé pour l'UI web
- **DRF :** Conservé **uniquement** pour `/v1/auth/` et le proxy registre (endpoints machine-to-machine)
- **Package :** [`inertia-django`](https://github.com/inertiajs/inertia-django) (officiel) + `django-vite` pour les assets Vite
- **Avantage :** Moins d'endpoints à maintenir, auth session plus robuste
- **Inconvénient :** Couplage plus fort Django ↔ React, moins naturel pour une API publique future

### Garantie Conteneur Unique (Quelle que soit l'Option)

```text
Container: registryo (ou nouveau nom)
│
├── Nginx (port 80/443)
│   ├── /           → web/dist/ (assets statiques Vite)
│   ├── /v1/        → proxy → uvicorn:8000
│   └── /admin/     → proxy → uvicorn:8000
│
└── uvicorn (port 8000, internal)
    └── Django ASGI (DRF + Inertia si choisi + FastMCP SSE)
```

Le conteneur reste **unique** dans les deux cas. La différence n'est qu'au niveau du protocole entre le navigateur et Django — l'infrastructure (Nginx + uvicorn + Dockerfile multi-stage) ne change pas.

### Recommandation

**Commencer avec l'Option A (SPA + DRF)** pour les Slices 1-3 (moins de risque, outillage bien connu). Introduire Inertia.js comme **expérimentation facultative** en Slice 2 sur une branche dédiée pour évaluer l'ergonomie avant de décider.
