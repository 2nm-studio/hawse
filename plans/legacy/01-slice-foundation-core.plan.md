# Tranche 1 : Socle Fondamental & Stack Moderne (Slice Foundation)

## 1. Objectifs de la Tranche
Cette première tranche établit les fondations techniques indispensables du projet, sans aucune régression fonctionnelle sur l'existant :
1. **Backend** : Passer à **Astral `uv`**, mettre à jour **Django 5.x** et **Django REST Framework** à leur dernière version stable, et déployer l'interface d'administration moderne Tailwind **`django-unfold`**.
2. **Frontend** : Échafauder le nouveau répertoire `web/` avec **Bun**, **Vite**, **TypeScript**, **DaisyUI v5** (Tailwind CSS v4), **Zustand**, **TanStack Query v5 + Axios (fetch adapter)** et **React Router (dernière version stable)**.
3. **Sécurité & Authentification** : Valider le flux de connexion, le stockage persistant du token JWT/Token DRF, et les gardes de navigation (`ProtectedRoute`, `AdminRoute`).

---

## 2. Spécification Backend

### 2.1 Configuration `backend/pyproject.toml`
Création du fichier de projet standardisé pour `uv` avec `django-unfold` :

```toml
[project]
name = "docker-registry-ui-backend"
version = "1.0.0"
description = "Docker Registry UI & Auth Token Service"
readme = "README.md"
requires-python = ">=3.11"
dependencies = [
    "django>=5.1,<5.3",
    "djangorestframework>=3.16.0",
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

### 2.2 Commandes d'initialisation Backend
```bash
cd backend
# Résolution et installation ultra-rapide des dépendances avec uv
uv sync
# Génération du lockfile déterministe
uv lock
# Test de cohérence Django
uv run python manage.py check
```

### 2.3 Intégration de `django-unfold` (Tailwind Admin) dans `settings.py`
Dans `backend/docker_registry_ui/settings.py` :
```python
from django.urls import reverse_lazy
from django.utils.translation import gettext_lazy as _

INSTALLED_APPS = [
    "unfold",  # Impératif : avant django.contrib.admin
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
    "DASHBOARD_CALLBACK": None,
    "THEME": "dark",  # Support natif dark/light Tailwind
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

Enrichissement de `backend/main/admin.py` avec les composants Unfold :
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

## 3. Spécification Frontend (`web/`)

### 3.1 Initialisation Bun & Dépendances
```bash
# 1. Échafaudage Vite avec template React + TypeScript
bun create vite web --template react-ts

cd web

# 2. Installation de DaisyUI et Tailwind
bun add -D daisyui@latest tailwindcss @tailwindcss/vite

# 3. Installation des dépendances cœur
bun add @tanstack/react-query @tanstack/react-query-devtools
bun add axios zustand react-router
bun add lucide-react jdenticon sonner
bun add zod react-hook-form @hookform/resolvers
```

### 3.2 Configuration Vite & DaisyUI
#### `web/vite.config.ts` :
```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    proxy: {
      "/v1": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
      "/admin": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
```

#### `web/src/index.css` :
```css
@import "tailwindcss";
@plugin "daisyui" {
  themes: light --default, dark --prefersdark, nord, corporate, dim;
}
```

---

### 3.3 Client Axios & Fetch Adapter (`web/src/lib/api.ts`)
```typescript
import axios from "axios";
import { useAuthStore } from "../stores/authStore";

export const api = axios.create({
  baseURL: "/v1",
  headers: {
    "Content-Type": "application/json",
  },
  adapter: "fetch", // Utilisation native du Fetch API Adapter dans Axios
});

// Injection automatique du token d'authentification DRF
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// Gestion globale des expirations 401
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

---

### 3.4 Store Zustand d'Authentification (`web/src/stores/authStore.ts`)
```typescript
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "../lib/api";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_active: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  fetchProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,

      setAuth: (token, user) => set({ token, user, isAuthenticated: true }),

      logout: () => {
        set({ token: null, user: null, isAuthenticated: false });
      },

      fetchProfile: async () => {
        const { token } = get();
        if (!token) return;
        set({ isLoading: true });
        try {
          const res = await api.get<User>("/me/");
          set({ user: res.data, isAuthenticated: true, isLoading: false });
        } catch {
          get().logout();
          set({ isLoading: false });
        }
      },
    }),
    {
      name: "registryo-auth",
      partialize: (state) => ({ token: state.token }),
    }
  )
);
```

---

### 3.5 Routage avec React Router v7 (`web/src/routes/AppRouter.tsx`)
```typescript
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router";
import { useAuthStore } from "../stores/authStore";
import { LoginView } from "../views/auth/LoginView";

function ProtectedRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

function AdminRoute() {
  const user = useAuthStore((s) => s.user);
  return user?.is_staff ? <Outlet /> : <Navigate to="/" replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginView />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<div className="p-8">Dashboard Initialisé</div>} />
          <Route element={<AdminRoute />}>
            <Route path="/users" element={<div className="p-8">Gestion Utilisateurs</div>} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## 4. Critères d'Acceptation de la Tranche 1
- [ ] Le backend démarre sans erreur via `uv run uvicorn docker_registry_ui.asgi:application --port 8000`.
- [ ] L'interface admin `http://localhost:8000/admin/` arbore le thème moderne Tailwind `django-unfold`.
- [ ] Le frontend `web/` compile sous Bun sans aucune erreur TypeScript (`bun run build`).
- [ ] Un utilisateur peut se connecter avec succès via l'endpoint `/v1/login/`, son token est stocké dans Zustand et persisté dans `localStorage`.
- [ ] En cas de rafraîchissement de la page, le store hydrate la session utilisateur via `/v1/me/`.
- [ ] Le sélecteur de thème DaisyUI permute instantanément entre le thème sombre (`dark`/`dim`) et le thème clair (`nord`/`light`).
