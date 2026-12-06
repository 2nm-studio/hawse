# Plan de Modernisation : Registryo (Frontend & Backend)

Ce document détaille la feuille de route architecturale et technique complète pour la modernisation de la plateforme **Registryo** (interface web et socle backend).

---

## 1. Vue d'ensemble & Objectifs

### 1.1 Objectifs
- **Frontend** : Remplacer l'interface legacy (React 17, Bootstrap 4, Rocketjump, JavaScript) par une application moderne, ultra-rapide et ergonomique développée dans un dossier dédié (`web/`) avec **Bun**, **Vite**, **TypeScript**, **DaisyUI** (sur base Tailwind CSS), **Zustand**, **TanStack Query v5 + Axios** et **React Router v7**.
- **Backend** : Moderniser la gestion des dépendances avec **Astral `uv`**, mettre à jour **Django REST Framework** et l'écosystème Django vers les dernières versions stables **sans aucune régression ni rupture d'API**, et intégrer l'interface d'administration moderne Tailwind **`django-unfold`**.
- **Production & Déploiement** : Adapter le Dockerfile multi-stage avec Bun et `uv` pour des temps de build divisés par 10 et des images conteneur plus légères.

### 1.2 Comparatif des Piles Technologiques

| Composant | Stack Actuelle (Legacy) | Nouvelle Stack (Cible) | Bénéfices |
| :--- | :--- | :--- | :--- |
| **Dossier Frontend** | `client/` | `web/` (nouveau dossier) | Déploiement incrémental, zéro régression |
| **Package Manager Frontend** | Yarn 1.x | **Bun** (`bun add -D daisyui@latest`) | Vitesse d'installation, scripts instantanés |
| **Bundler Frontend** | Vite (JS) | **Vite + React + TypeScript** | Typage strict, HMR sub-milliseconde |
| **Langage Frontend** | JavaScript (JSX) | **TypeScript (TSX)** | Robustesse, autocomplétion des schémas API |
| **UI & Styling** | Bootstrap 4.6 + React-Bootstrap | **DaisyUI v5 / Tailwind CSS** | Design moderne, thèmes personnalisables, responsive |
| **Icônes & Visuels** | Jdenticon | **Lucide Icons + Jdenticon** | Iconographie SVG vectorielle épurée |
| **State Management** | `react-rocketjump` + `use-eazy-auth` | **Zustand** | Store minimaliste, persistance propre, typé |
| **API Fetching & Cache** | `magik-api` + Rocketjump hooks | **TanStack Query v5 + Axios (fetch adapter)** | Invalidation intelligente, retry, cache réactif |
| **Routage** | React Router v5 | **React Router (dernière version stable)** | Routes déclaratives, data loaders, navigation moderne |
| **Formulaires & Validation**| Formik | **React Hook Form + Zod** | Validation TS temps réel, bundle léger |
| **Package Manager Backend**| `pip` + `requirements.txt` | **Astral `uv`** (`pyproject.toml` + `uv.lock`) | Résolution 10x plus rapide, environnements déterministes |
| **Framework REST** | DRF 3.16.1 / Django 5.x | **Dernière version DRF + Django LTS/stable** | Sécurité, async/await, performances |
| **Admin Django** | Django Contrib Admin standard | **`django-unfold`** (Tailwind Admin) | Dashboard Tailwind moderne, dark mode natif, synergie avec DaisyUI |
| **Build Docker** | Alpine + Pip standard (~3-4 min) | **Multi-stage Bun + `uv`** (~30 sec) | Image ultra-légère, pipeline CI/CD optimisé |

---

## 2. Modernisation du Backend

### 2.1 Transition vers Astral `uv`
Le backend passera d'une gestion classique par `requirements.txt` à un projet Python géré par **`uv`** conforme aux standards modernes (PEP 517 / PEP 621) via un fichier `pyproject.toml`.

#### Fichier cible `backend/pyproject.toml` :
```toml
[project]
name = "docker-registry-ui-backend"
version = "1.0.0"
description = "Docker Registry UI and Token Auth Backend"
readme = "README.md"
requires-python = ">=3.11"
dependencies = [
    "django>=5.1,<5.3",
    "djangorestframework>=3.15.2",
    "django-filter>=24.3",
    "django-anymail>=11.0",
    "cryptography>=43.0.0",
    "pyjwt>=2.9.0",
    "requests>=2.32.0",
    "lark>=1.2.2",
    "django-unfold>=0.40.0",
    "uvicorn[standard]>=0.30.0",
]

[dependency-groups]
dev = [
    "pytest>=8.0.0",
    "pytest-django>=4.8.0",
    "ruff>=0.6.0",
]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[tool.uv]
managed = true
```

#### Commandes de migration `uv` :
```bash
cd backend
uv sync
uv add django-richmin
# Génération du lockfile déterministe
uv lock
```

*Note : Remplacement du package obsolète `lark-parser` par le package officiel actif `lark` (le code `from lark import Lark, Transformer` dans `scope.py` reste strictement identique).*

---

### 2.2 Modernisation de l'Admin Django (`django-unfold` - Tailwind Admin)

**`django-unfold`** apporte une interface d'administration épurée basée sur Tailwind CSS, offrant une synergie visuelle parfaite avec la nouvelle interface utilisateur DaisyUI / Tailwind.

1. **Installation** :
   ```bash
   uv add django-unfold
   ```
2. **Configuration dans `settings.py`** :
   ```python
   from django.urls import reverse_lazy
   from django.utils.translation import gettext_lazy as _

   INSTALLED_APPS = [
       "unfold",  # Doit impérativement être avant django.contrib.admin
       "unfold.contrib.filters",
       "unfold.contrib.forms",
       "django.contrib.admin",
       "django.contrib.auth",
       "django.contrib.contenttypes",
       "django.contrib.sessions",
       "django.contrib.messages",
       "django.contrib.staticfiles",
       "rest_framework",
       "rest_framework.authtoken",
       "django_filters",
       "main",
   ]

   UNFOLD = {
       "SITE_TITLE": "Registryo Console Admin",
       "SITE_HEADER": "Registryo",
       "SITE_URL": "/",
       "THEME": "dark",  # Thème Tailwind sombre par défaut
       "SIDEBAR": {
           "show_search": True,
           "show_all_applications": True,
           "navigation": [
               {
                   "title": _("Navigation"),
                   "separator": True,
                   "items": [
                       {
                           "title": _("Tableau de bord"),
                           "icon": "dashboard",
                           "link": reverse_lazy("admin:index"),
                       },
                   ],
               },
               {
                   "title": _("Sécurité & Contrôle d'accès"),
                   "separator": True,
                   "items": [
                       {
                           "title": _("Utilisateurs"),
                           "icon": "people",
                           "link": reverse_lazy("admin:auth_user_changelist"),
                       },
                       {
                           "title": _("Règles d'accès ACL"),
                           "icon": "shield",
                           "link": reverse_lazy("admin:main_aclentry_changelist"),
                       },
                   ],
               },
           ],
       },
   }
   ```

3. **Amélioration de `backend/main/admin.py` avec `unfold.admin.ModelAdmin`** :
   ```python
   from django.contrib import admin
   from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
   from django.contrib.auth.models import User
   from unfold.admin import ModelAdmin
   from unfold.decorators import display
   from .models import ACLEntry

   admin.site.unregister(User)

   @admin.register(User)
   class UserAdmin(BaseUserAdmin, ModelAdmin):
       list_display = ("username", "email", "first_name", "last_name", "is_staff", "is_active")

   @admin.register(ACLEntry)
   class ACLEntryAdmin(ModelAdmin):
       list_display = ("user", "type", "name", "display_actions")
       list_filter = ("type", "actions", "user")
       search_fields = ("name", "user__username", "user__email")
       ordering = ("user", "name")

       @display(description="Actions", label=True)
       def display_actions(self, obj):
           colors = {
               "pull": "info",
               "push": "warning",
               "pull,push": "success",
               "*": "danger",
           }
           return obj.actions, colors.get(obj.actions, "info")
   ```

---

### 2.3 Garantie de non-régression et compatibilité API REST
Les contrats d'API existants sont préservés à 100% :
- `POST /v1/login/` -> Authentification Token DRF (`{ token: string }`)
- `GET /v1/me/` -> Informations du profil connecté
- `POST /v1/me/change-password/` -> Modification mot de passe
- `POST /v1/me/recover-password/` -> Envoi email de récupération
- `POST /v1/me/reset-password/` -> Réinitialisation par token
- `GET /v1/registry/catalog/` -> Liste des répertoires Docker filtrés selon les ACLs
- `GET /v1/registry/<repo_name>/tags/list/` -> Tags d'un dépôt + liste des utilisateurs autorisés
- `GET /v1/registry/<repo_name>/manifests/<ref_name>/` -> Manifeste OCI/Docker (layers, taille, architecture)
- `DELETE /v1/registry/<repo_name>/manifests/<ref_name>/` -> Suppression d'un tag/manifeste
- `DELETE /v1/registry/<repo_name>/blobs/<digest>/` -> Suppression d'un blob/layer
- `GET/POST /v1/user/` & `GET/PATCH/DELETE /v1/user/<id>/` -> CRUD Utilisateurs
- `GET/POST /v1/aclentry/` & `DELETE /v1/aclentry/<id>/` -> Gestion des droits d'accès Docker

---

## 3. Nouveau Frontend : Architecture & UX (`web/`)

### 3.1 Initialisation du projet avec Bun, Vite & TypeScript
Le frontend sera logé dans le répertoire `web/` à la racine :

```bash
# 1. Création de l'application React + TypeScript avec Vite via Bun
bun create vite web --template react-ts

# 2. Positionnement
cd web

# 3. Installation des dépendances UI : DaisyUI & Tailwind
bun add -D daisyui@latest tailwindcss @tailwindcss/vite

# 4. Installation des dépendances applicatives
bun add @tanstack/react-query @tanstack/react-query-devtools
bun add axios zustand react-router
bun add lucide-react jdenticon
bun add i18next react-i18next i18next-browser-languagedetector
bun add zod react-hook-form @hookform/resolvers
bun add sonner  # Toasts ultra-propres et modernes
```

---

### 3.2 Structure de l'Arborescence `web/`

```text
web/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Avatar.tsx             # Avatar avec Jdenticon et fallback initiales
│   │   │   ├── Badge.tsx              # Badges de permissions (Pull, Push, Admin)
│   │   │   ├── ConfirmModal.tsx       # Modale générique DaisyUI
│   │   │   ├── CopyButton.tsx         # Bouton de copie avec feedback animé
│   │   │   ├── EmptyState.tsx         # État vide illustré
│   │   │   ├── SkeletonLoader.tsx     # Skeleton cards et tableaux
│   │   │   └── ThemeSelector.tsx      # Sélecteur de thèmes DaisyUI
│   │   ├── layout/
│   │   │   ├── Navbar.tsx             # Barre de navigation principale
│   │   │   ├── AnonymousNavbar.tsx    # Barre pour login / reset
│   │   │   ├── AppLayout.tsx          # Layout avec sidebar rétractable ou top nav
│   │   │   └── Breadcrumbs.tsx        # Fil d'Ariane dynamique
│   │   └── registry/
│   │       ├── DockerPullCommand.tsx  # Commande "docker pull" avec un clic
│   │       ├── LayerVisualizer.tsx    # Jauge de taille et inspection des layers
│   │       └── ArchitectureBadge.tsx  # Badges linux/amd64, arm64, etc.
│   ├── hooks/
│   │   ├── useDebounce.ts
│   │   └── useClipboard.ts
│   ├── lib/
│   │   ├── api.ts                     # Instance Axios + Fetch Adapter + Interceptors
│   │   ├── queryClient.ts             # Configuration TanStack Query
│   │   └── utils.ts                   # Formatage octets (B, KB, MB, GB), dates
│   ├── locales/
│   │   ├── en.json
│   │   ├── fr.json
│   │   └── it.json
│   ├── routes/
│   │   ├── AppRouter.tsx              # Définition des routes React Router v7
│   │   ├── ProtectedRoute.tsx         # Garde d'authentification
│   │   └── AdminRoute.tsx              # Garde réservée aux administrateurs
│   ├── services/                      # Appels API typés
│   │   ├── auth.service.ts
│   │   ├── catalog.service.ts
│   │   ├── manifest.service.ts
│   │   ├── users.service.ts
│   │   └── acl.service.ts
│   ├── stores/                        # Stores Zustand
│   │   ├── authStore.ts               # Token, utilisateur connecté, persistance
│   │   ├── themeStore.ts              # Gestion des thèmes DaisyUI
│   │   └── uiStore.ts                 # Filtres globaux, recherche, command palette
│   ├── types/                         # Interfaces TypeScript
│   │   ├── auth.types.ts
│   │   ├── registry.types.ts
│   │   ├── user.types.ts
│   │   └── acl.types.ts
│   ├── views/                         # Pages principales
│   │   ├── auth/
│   │   │   ├── LoginView.tsx
│   │   │   ├── ForgotPasswordView.tsx
│   │   │   └── ResetPasswordView.tsx
│   │   ├── catalog/
│   │   │   ├── CatalogView.tsx        # Liste et recherche des dépôts
│   │   │   ├── RepositoryView.tsx     # Détail d'un dépôt et ses tags
│   │   │   └── TagDetailView.tsx      # Inspection manifeste, layers, multi-arch
│   │   ├── users/
│   │   │   ├── UsersListView.tsx      # Gestion des utilisateurs
│   │   │   ├── UserCreateView.tsx     # Création utilisateur
│   │   │   └── UserDetailView.tsx     # Édition utilisateur & matrice ACL
│   │   └── profile/
│   │       └── ProfileView.tsx        # Mon profil et mes droits
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css                      # Configuration Tailwind & DaisyUI
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

---

### 3.3 Configuration DaisyUI & Tailwind

#### `web/src/index.css`
```css
@import "tailwindcss";
@plugin "daisyui" {
  themes: light --default, dark --prefersdark, corporate, synthwave, nord, dim;
}
```

DaisyUI permet d'obtenir immédiatement des boutons, badges, menus déroulants, modales accessibles et alertes élégantes sans boilerplate CSS.

---

### 3.4 Typage TypeScript & Schémas Modèles (`web/src/types/`)

```typescript
// types/registry.types.ts
export interface LayerInfo {
  digest: string;
  size: number;
}

export interface PlatformManifest {
  digest?: string;
  os: string;
  arch: string;
  layers: LayerInfo[];
}

export interface ManifestResponse {
  schemaVersion: number;
  mediaType?: string;
  manifests: PlatformManifest[];
}

export interface RepositoryUserACL {
  username: string;
  first_name?: string;
  last_name?: string;
  actions: "pull" | "push" | "pull,push" | "*";
}

export interface RepositoryTagsResponse {
  name: string;
  tags: string[];
  acl: RepositoryUserACL[];
}

export interface CatalogResponse {
  repositories: string[];
}

// types/user.types.ts
export interface ACLEntry {
  id: number;
  user: number;
  type: string;
  name: string;
  actions: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_active: boolean;
  acl?: ACLEntry[];
}
```

---

### 3.5 Client Axios avec Fetch Adapter & TanStack Query

#### Client API (`web/src/lib/api.ts`) :
```typescript
import axios from "axios";
import { useAuthStore } from "../stores/authStore";

export const api = axios.create({
  baseURL: "/v1",
  headers: {
    "Content-Type": "application/json",
  },
  adapter: "fetch", // Utilisation de l'adapter natif Fetch d'Axios
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);
```

#### Configuration React Query (`web/src/lib/queryClient.ts`) :
```typescript
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 minutes de cache par défaut
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

---

### 3.6 Gestion d'État avec Zustand

#### Store d'authentification (`web/src/stores/authStore.ts`) :
```typescript
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "../types/user.types";
import { api } from "../lib/api";

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: User) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
  fetchProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      setAuth: (token, user) => set({ token, user, isAuthenticated: true }),
      updateUser: (data) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : null,
        })),
      logout: () => {
        set({ token: null, user: null, isAuthenticated: false });
      },
      fetchProfile: async () => {
        const { token } = get();
        if (!token) return;
        try {
          const res = await api.get<User>("/me/");
          set({ user: res.data, isAuthenticated: true });
        } catch {
          get().logout();
        }
      },
    }),
    {
      name: "registryo-auth-storage",
      partialize: (state) => ({ token: state.token }),
    }
  )
);
```

---

### 3.7 Routage avec React Router v7

#### Structure des routes (`web/src/routes/AppRouter.tsx`) :
```typescript
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { ProtectedRoute } from "./ProtectedRoute";
import { AdminRoute } from "./AdminRoute";
import { AppLayout } from "../components/layout/AppLayout";
import { CatalogView } from "../views/catalog/CatalogView";
import { RepositoryView } from "../views/catalog/RepositoryView";
import { TagDetailView } from "../views/catalog/TagDetailView";
import { UsersListView } from "../views/users/UsersListView";
import { UserCreateView } from "../views/users/UserCreateView";
import { UserDetailView } from "../views/users/UserDetailView";
import { ProfileView } from "../views/profile/ProfileView";
import { LoginView } from "../views/auth/LoginView";
import { ForgotPasswordView } from "../views/auth/ForgotPasswordView";
import { ResetPasswordView } from "../views/auth/ResetPasswordView";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Routes Publiques */}
        <Route path="/login" element={<LoginView />} />
        <Route path="/forgot-password" element={<ForgotPasswordView />} />
        <Route path="/password-reset/:token" element={<ResetPasswordView />} />

        {/* Routes Protégées (Utilisateur connecté) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<CatalogView />} />
            <Route path="/repositories/*" element={<RepositoryView />} />
            <Route path="/repositories/:repoName/tag/:refName" element={<TagDetailView />} />
            <Route path="/me" element={<ProfileView />} />

            {/* Routes Staff / Admin */}
            <Route element={<AdminRoute />}>
              <Route path="/users" element={<UsersListView />} />
              <Route path="/users/new" element={<UserCreateView />} />
              <Route path="/users/:id" element={<UserDetailView />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

### 3.8 Expérience Utilisateur (UX) Modernisée & Points Forts

1. **Tableau de bord dynamique des dépôts** :
   - Vue grille avec cartes DaisyUI et vue tableau compacte commutable.
   - Recherche instantanée avec filtre textuel en temps réel (`useDebounce`).
   - Badges visuels automatiques pour les dépôts récemment poussés ou volumineux.
2. **Snippet interactif `docker pull`** :
   - Bloc de code DaisyUI avec commande prête à coller : `docker pull registry.domain.com/repo:tag`.
   - Bouton de copie en un clic avec animation de coche verte et notification toast Sonner.
3. **Inspecteur de layers et d'architectures OCI** :
   - Onglets par architecture (`linux/amd64`, `linux/arm64`, etc.).
   - Visualisation de la taille totale cumulée avec jauge de progression.
   - Liste des couches avec hash sha256 abrégé, taille formatée et actions de suppression sécurisées par modale de confirmation.
4. **Matrice de gestion des droits ACL** :
   - Ajout et suppression de règles ACL simplifiés avec sélecteurs de droits sous forme de badges cliquables (`Lecture`, `Écriture`, `Complet`).
   - Filtre glob intuitif (ex: `dev/*`, `prod/backend`, `*`).
5. **Thèmes & Accessibilité** :
   - Toggle thème sombre/clair/nord/dim instantané géré par DaisyUI et persisté dans `localStorage`.
   - Clavier navigation, focus states accessibles, et responsive design pensé mobile/tablette/desktop.

---

## 4. Modernisation du Dockerfile & Pipeline de Déploiement

Le Dockerfile racine actuel utilise Alpine 3.11 avec compilation C locale lente et Pip. Le nouveau Dockerfile multi-stage utilisera :
1. **Bun** pour builder le frontend `web/` en quelques secondes.
2. **`uv`** pour installer les dépendances Python backend sans compilation lourde.
3. Une image finale runtime ultra-légère.

### Dockerfile multi-stage moderne :
```dockerfile
# ==========================================
# STAGE 1: Build Frontend avec Bun
# ==========================================
FROM oven/bun:1.2-alpine AS frontend-builder
WORKDIR /app
COPY web/package.json web/bun.lockb* web/bun.lock* ./
RUN bun install --frozen-lockfile
COPY web/ ./
RUN bun run build

# ==========================================
# STAGE 2: Préparation Backend avec UV
# ==========================================
FROM ghcr.io/astral-sh/uv:python3.12-alpine AS backend-builder
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

# ==========================================
# STAGE 3: Image Runtime de Production
# ==========================================
FROM python:3.12-alpine
WORKDIR /code

RUN apk add --no-cache nginx curl

# Copie de l'environnement virtuel Python préparé par uv
COPY --from=backend-builder /root/.local /root/.local
COPY --from=backend-builder /app/.venv /code/.venv
ENV PATH="/code/.venv/bin:$PATH"

# Copie du backend
COPY backend /code

# Copie des assets statiques compilés du frontend vers Nginx
COPY --from=frontend-builder /app/dist /var/www

# Scripts de démarrage et configuration
COPY prod/start.sh /scripts/start.sh
COPY prod/setup.sh /scripts/bin/setup
COPY prod/nginx.conf /etc/nginx/http.d/default.conf

RUN mkdir -p /run/nginx /data /var/www/statik \
    && ln -sf /dev/stdout /var/log/nginx/access.log \
    && ln -sf /dev/stderr /var/log/nginx/error.log \
    && chmod +x /scripts/start.sh

ENV PATH="/scripts/bin:${PATH}"
EXPOSE 80 8080
CMD ["sh", "/scripts/start.sh"]
```

---

## 5. Feuille de Route d'Exécution (Phase par Phase)

### Étape 1 : Initialisation Backend avec `uv`
- [ ] Initialiser `pyproject.toml` dans `backend/`.
- [ ] Installer les dépendances avec `uv sync` (Django, DRF, lark, anymail, unfold).
- [ ] Vérifier la configuration dans `settings.py` et tester `uv run python manage.py check`.

### Étape 2 : Intégration de `django-unfold` (Tailwind Admin)
- [ ] Ajouter `unfold`, `unfold.contrib.filters` dans `INSTALLED_APPS` avant `django.contrib.admin`.
- [ ] Configurer `UNFOLD` (thème dark, navigation, icônes) dans `settings.py`.
- [ ] Enrichir `backend/main/admin.py` avec `unfold.admin.ModelAdmin`, `display_actions` badges et recherche.
- [ ] Valider l'accès à `/admin/`.

### Étape 3 : Échafaudage du nouveau Frontend `web/`
- [ ] Créer le projet `web/` via `bun create vite web --template react-ts`.
- [ ] Configurer DaisyUI (`bun add -D daisyui@latest tailwindcss @tailwindcss/vite`).
- [ ] Installer Zustand, TanStack Query, Axios, React Router (dernière version stable), Lucide Icons, Sonner.
- [ ] Configurer `vite.config.ts` avec proxy vers `http://localhost:8000` pour `/v1` et `/admin`.

### Étape 4 : Couche Données & Services Frontend
- [ ] Définir les types TypeScript complets (`types/*.ts`).
- [ ] Mettre en place `api.ts` (Axios avec Fetch adapter et intercepteurs de token).
- [ ] Créer le store d'authentification Zustand (`useAuthStore`) avec persistance `localStorage`.
- [ ] Écrire les hooks de requêtes TanStack Query (`useCatalog`, `useRepositoryTags`, `useManifest`, `useUsers`, `useUserDetail`).

### Étape 5 : Vues & Composants Utilisateurs
- [ ] Implémenter le layout principal (`AppLayout`, `Navbar` DaisyUI, `Breadcrumbs`, sélecteur de thème).
- [ ] Créer les vues d'authentification (`LoginView`, `ForgotPasswordView`, `ResetPasswordView`).
- [ ] Créer `CatalogView` (recherche avec debounce, toggle grille/tableau, cartes de dépôts).
- [ ] Créer `RepositoryView` (tags, badge d'utilisateurs autorisés).
- [ ] Créer `TagDetailView` (layers, tailles cumulées, snippet `docker pull`, suppression).
- [ ] Créer `UsersListView`, `UserCreateView`, et `UserDetailView` (matrice ACL interactive).

### Étape 6 : Tests & Validation
- [ ] Vérifier que les requêtes Docker d'authentification (`/v1/auth/`) et tokens JWT restent inchangées.
- [ ] Tester le login, la modification de mot de passe et la récupération.
- [ ] Tester les permissions ACL (un utilisateur sans droit `pull` ne doit pas voir le tag).
- [ ] Valider le build complet `bun run build`.

### Étape 7 : Finalisation Docker & Déploiement
- [ ] Mettre à jour `Dockerfile` vers le pipeline multi-stage Bun + `uv`.
- [ ] Valider le démarrage du conteneur en environnement local/staging.
- [ ] Documenter les commandes dans `README.md`.
