# Tranche 3 : Artefacts OCI v1.1, CNCF Distribution & Gouvernance (Slice OCI & Governance)

## 1. Objectifs de la Tranche
Cette tranche implémente le support complet des spécifications de **[CNCF Distribution](https://distribution.github.io/distribution/)** et d'**OCI Distribution Spec v1.1** :
- **Pagination Haute Performance de Distribution** : Support des requêtes paginées avec curseur (`/v2/_catalog?n=<limit>&last=<last_repo>` et `/v2/<name>/tags/list?n=<limit>&last=<last_tag>`) permettant d'afficher des milliers de dépôts et tags sans ralentissement via scroll infini ou virtualisation de liste.
- **Classification d'Artefacts OCI** : Prise en charge des images conteneurs, des charts Helm (`application/vnd.cncf.helm.chart.content.v1.tar+gzip`), des binaires WebAssembly (`application/vnd.wasm.image.layer.v1+wasm`), et des poids de modèles IA (GGUF, Safetensors).
- **API Referrers & Sécurité Supply Chain** : Découverte automatique des signatures (Cosign, Notary), des SBOMs (SPDX, CycloneDX) et des attestations de provenance liées au manifeste parent via `/v2/<name>/referrers/<digest>`.
- **Réception des Webhooks d'Événements Distribution** : Récepteur d'événements HTTP ([Distribution Notifications](https://distribution.github.io/distribution/recipes/notifications/)) alimentant un journal d'audit en temps réel des actions `push`, `pull` et `delete`.
- **Télémétrie du Garbage Collector (GC)** : Visualisation des layers orphelins prêts pour le nettoyage disque `registry garbage-collect`.
- **Gouvernance Visuelle & Testeur d'ACL en Direct** : Testeur interactif de motifs globaux (`apps/staging-*`) avec aperçu instantané des dépôts ciblés, et générateur de tokens d'accès CI/CD dédiés (GitHub Actions, GitLab CI, Kubernetes `imagePullSecrets`).

---

## 2. Architecture & Nouvelles Fonctionnalités CNCF Distribution

```mermaid
flowchart TD
    subgraph RegistryEngine["CNCF Distribution v3 Engine (distribution.github.io)"]
        CatalogAPI["Catalog & Tags Paginated API (?n=&last=)"]
        ReferrersAPI["Referrers API (/v2/.../referrers/<digest>)"]
        BlobsEngine["Blob Storage & Garbage Collector"]
        WebhookSink["Notification Event Emitter (push, pull, delete)"]
    end

    subgraph BackendProxy["Backend Registryo (/v1/)"]
        AuditReceiver["Récepteur d'Événements Webhook (/v1/registry/events/)"]
        TokenAuth["Token Auth Server (Www-Authenticate Bearer)"]
        ReferrersProxy["Proxy Referrers & Attestations"]
    end

    subgraph FrontendUI["Frontend web/"]
        VirtualizedCatalog["Catalogue Virtualisé avec Pagination Curseur"]
        SupplyChainBadge["Panneau Supply Chain (Cosign, SBOM, SLSA)"]
        LiveGlobTester["Testeur d'ACL Glob en Temps Réel"]
        ActivityFeed["Flux d'Activité en Direct (Audit Logs)"]
    end

    WebhookSink -- "Notification HTTP POST" --> AuditReceiver
    CatalogAPI -- "Pagination cursor" --> VirtualizedCatalog
    ReferrersAPI --> ReferrersProxy --> SupplyChainBadge
    TokenAuth --> RegistryEngine
    AuditReceiver --> ActivityFeed
```

---

## 3. Spécification Technique & Composants

### 3.1 Détection et Classification des Artefacts OCI
Dans `web/src/types/registry.types.ts` et les composants de badges :
- **Images Conteneurs** : `application/vnd.docker.distribution.manifest.v2+json`, `application/vnd.oci.image.manifest.v1+json`.
- **Charts Helm** : `application/vnd.cncf.helm.chart.content.v1.tar+gzip`.
- **Modules Wasm** : `application/vnd.wasm.image.layer.v1+wasm`.
- **Modèles IA & Poids** : Artefacts tagués contenant `.gguf`, `.safetensors`, `.onnx`.
- **Signatures & SBOMs (Referrers API)** : `application/vnd.dev.cosign.simplesigning.v1+json`, `application/spdx+json`.

L'interface affiche un badge coloré distinctif indiquant la nature exacte de l'artefact.

---

### 3.2 Inspecteur Graphique des Couches (`LayerVisualizer.tsx`)
Affiche une représentation interactive de la taille de chaque couche :
```tsx
import { LayerInfo } from "../../types/registry.types";
import { formatBytes } from "../../lib/utils";

interface LayerVisualizerProps {
  layers: LayerInfo[];
  onDeleteLayer?: (digest: string) => void;
}

export function LayerVisualizer({ layers, onDeleteLayer }: LayerVisualizerProps) {
  const totalSize = layers.reduce((acc, l) => acc + l.size, 0);

  return (
    <div className="space-y-4">
      {/* Barre de répartition visuelle */}
      <div className="w-full h-4 bg-base-300 rounded-full overflow-hidden flex shadow-inner">
        {layers.map((layer, index) => {
          const percentage = ((layer.size / totalSize) * 100).toFixed(1);
          const hue = (index * 45) % 360;
          return (
            <div
              key={layer.digest}
              style={{
                width: `${percentage}%`,
                backgroundColor: `hsl(${hue}, 70%, 50%)`,
              }}
              title={`Layer ${index + 1}: ${formatBytes(layer.size)} (${percentage}%)`}
              className="h-full hover:opacity-80 transition-opacity cursor-pointer"
            />
          );
        })}
      </div>

      {/* Liste des layers avec détails */}
      <div className="overflow-x-auto border border-base-content/10 rounded-xl">
        <table className="table table-sm w-full">
          <thead>
            <tr>
              <th>#</th>
              <th>Digest SHA256</th>
              <th className="text-right">Taille</th>
              <th className="text-right">Proportion</th>
              {onDeleteLayer && <th className="text-right">Action</th>}
            </tr>
          </thead>
          <tbody>
            {layers.map((layer, idx) => {
              const proportion = ((layer.size / totalSize) * 100).toFixed(1);
              return (
                <tr key={layer.digest} className="hover">
                  <td className="font-mono text-xs opacity-60">{idx + 1}</td>
                  <td className="font-mono text-xs truncate max-w-xs" title={layer.digest}>
                    {layer.digest.replace("sha256:", "").slice(0, 16)}...
                  </td>
                  <td className="text-right font-mono text-xs font-semibold">
                    {formatBytes(layer.size)}
                  </td>
                  <td className="text-right text-xs">
                    <span className="badge badge-sm badge-ghost">{proportion}%</span>
                  </td>
                  {onDeleteLayer && (
                    <td className="text-right">
                      <button
                        onClick={() => onDeleteLayer(layer.digest)}
                        className="btn btn-ghost btn-xs text-error"
                      >
                        Supprimer
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

---

### 3.3 Testeur Interactif d'ACL Glob en Temps Réel (`LiveGlobTester.tsx`)
Lorsqu'un administrateur configure des droits d'accès pour un utilisateur ou un compte de service, il saisit un motif (ex: `apps/*`, `finance/data-*`).

Le composant interroge le catalogue en local et affiche **en direct** :
1. Les dépôts qui **matchent** le motif (surlignés en vert).
2. Les dépôts qui **ne matchent pas** (grisés).
3. Des suggestions de motifs préconfigurés (`Tout le registre : *`, `Dossier spécifique : team-a/*`).

---

### 3.4 Générateur de Tokens CI/CD & Service Accounts (`CITokenModal.tsx`)
Permet de générer en un clic des identifiants restreints et éphémères pour les pipelines d'intégration continue :
- Sélection du périmètre : `Lecture seule (pull)`, `Écriture seule (push)`, ou `Complet (pull, push)`.
- Sélection des dépôts ciblés (motif glob validé).
- Choix de la durée de validité (24h, 7 jours, 30 jours, 1 an).
- Export direct prêt à l'emploi :
  - **Secret GitHub Actions** : Snippet `docker/login-action@v3`.
  - **Kubernetes Secret** : Commande `kubectl create secret docker-registry regcred ...`.
  - **Variables GitLab CI** : Bloc YAML `.gitlab-ci.yml`.

---

## 4. Évolution Backend Associée

Pour supporter ces fonctionnalités avancées sans rupture :
1. **Endpoint de Résolution de Referrers OCI** :
   Ajout de la vue proxy `GET /v1/registry/<repo_name>/referrers/<digest>/` interrogeant le registre OCI v1.1.
2. **Endpoint de Pagination Distribution (`_catalog` & `tags/list`)** :
   Support des paramètres `n` (limite) et `last` (curseur) dans `CatalogView` et `TagsView` avec transmission directe des en-têtes `Link: <...>; rel="next"`.
3. **Récepteur de Notifications & Webhooks Distribution** :
   Ajout de `POST /v1/registry/events/` pour ingérer les notifications CNCF Distribution (`push`, `pull`, `delete`) et alimenter le flux d'activité en temps réel.
4. **Endpoint de Génération de Token CI/CD** :
   Ajout de `POST /v1/tokens/create-scoped/` permettant aux administrateurs de créer un token DRF ou JWT Docker avec date d'expiration (`expires_at`) et ACLs restreintes attachées.

---

## 5. Critères d'Acceptation de la Tranche 3
- [ ] L'inspecteur de tag affiche des onglets pour chaque architecture et identifie correctement le type d'artefact OCI (image, helm, wasm).
- [ ] Les attestations de sécurité et signatures liées sont résolues via l'API Referrers OCI v1.1.
- [ ] La jauge et le tableau de répartition des couches permettent de repérer immédiatement la couche la plus volumineuse d'une image.
- [ ] La pagination par curseur (`n` et `last`) fonctionne sans latence sur les registres volumineux.
- [ ] Le récepteur de notifications ingère les webhooks Distribution et met à jour le flux d'activité.
- [ ] Le testeur de motif glob affiche en temps réel les dépôts correspondants lors de la saisie par l'administrateur.
- [ ] Un token de service CI/CD peut être généré et testé avec succès pour un `docker pull` ou `docker push` restreint à un périmètre précis.
