# API REST — Todo App

Référence des endpoints exposés par le backend (`backend/server.js`, Fastify 5), destinée à l'agent frontend.

## Informations générales

| Élément | Valeur |
|---|---|
| URL de base (dev) | `http://localhost:5000` (port configurable via la variable `PORT`) |
| Préfixe | `/api/todos` |
| Format | JSON (`Content-Type: application/json` obligatoire pour les requêtes avec corps) |
| Authentification | Aucune |
| CORS | Toutes origines ; méthodes `GET, HEAD, PUT, PATCH, POST, DELETE` |
| Validation | JSON Schema sur le corps, la query string et les paramètres (erreur `400` sinon) |
| Stockage | Fichier `backend/data/todos.json` (pas de base de données) |

## Modèle `Todo`

```json
{
  "id": "1732350000000",
  "title": "Faire les courses",
  "description": "Fruits, légumes, café",
  "category": "shopping",
  "priority": "medium",
  "completed": false,
  "dueDate": "2026-11-25",
  "createdAt": "2026-11-23T09:00:00.000Z",
  "completedAt": null,
  "updatedAt": "2026-11-23T10:00:00.000Z"
}
```

| Champ | Type | Notes |
|---|---|---|
| `id` | `string` | Généré par le serveur (`Date.now()` en chaîne). **Toujours une string**, jamais un nombre. |
| `title` | `string` | Obligatoire, au moins un caractère non blanc, 200 caractères max, trimé. |
| `description` | `string` | `""` par défaut, 2000 caractères max, trimé. |
| `category` | `string` | Défaut `"personal"`. Valeurs acceptées : `work`, `personal`, `shopping`, `health`, `finance`, `other`. |
| `priority` | `"low" \| "medium" \| "high"` | Défaut `"medium"`. |
| `completed` | `boolean` | `false` à la création. |
| `dueDate` | `string \| null` | Date valide au format `YYYY-MM-DD`, ou `null`. |
| `createdAt` | `string` | ISO 8601, généré par le serveur. |
| `completedAt` | `string \| null` | ISO 8601, géré par le serveur selon `completed`. |
| `updatedAt` | `string` | ISO 8601. **Absent** tant que la tâche n'a jamais été modifiée. |

## Format des erreurs

Toutes les erreurs renvoient le même format :

```json
{ "error": "Message lisible en français" }
```

| Code | Cas |
|---|---|
| `400` | Validation échouée (corps, query string ou paramètres) ou JSON mal formé |
| `404` | Tâche introuvable |
| `500` | Erreur interne : `{ "error": "Erreur interne du serveur." }` (le détail n'apparaît que dans les logs serveur) |

Exemples de messages de validation (`400`) :

| Cas | Message |
|---|---|
| `title` absent, vide ou ne contenant que des espaces | `Le titre est obligatoire.` |
| Valeur hors liste (`category`, `priority`, `status`) | `Valeur invalide pour "category". Valeurs acceptées : work, personal, ...` |
| `dueDate` mal formée | `Le champ "dueDate" doit être une date au format AAAA-MM-JJ.` |
| Texte trop long | `Le champ "description" ne doit pas dépasser 2000 caractères.` |
| Corps absent ou qui n'est pas un objet | `Le corps de la requête doit être un objet JSON.` |

> Côté frontend : afficher `body.error`.

> En dev (frontend non buildé), une route inexistante renvoie encore le 404 par défaut de Fastify : `{ "statusCode": 404, "error": "Not Found", "message": "..." }`.

---

## Endpoints

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/todos` | Lister les tâches (filtres + recherche) |
| `GET` | `/api/todos/stats` | Statistiques globales |
| `POST` | `/api/todos` | Créer une tâche |
| `PUT` | `/api/todos/:id` | Modifier une tâche (mise à jour partielle) |
| `PATCH` | `/api/todos/:id/toggle` | Basculer terminé / non terminé |
| `DELETE` | `/api/todos/:id` | Supprimer une tâche |
| `DELETE` | `/api/todos/completed/clear` | Supprimer toutes les tâches terminées |

---

### `GET /api/todos`

Liste les tâches, avec filtres optionnels en query string.

**Query params (tous optionnels)**

| Param | Valeurs | Effet |
|---|---|---|
| `status` | `all` \| `active` \| `completed` | `active` = non terminées, `completed` = terminées. |
| `priority` | `all` \| `low` \| `medium` \| `high` | Filtre par priorité exacte. |
| `category` | `all` \| `work` \| `personal` \| `shopping` \| `health` \| `finance` \| `other` | Filtre par catégorie exacte. |
| `search` | texte (200 caractères max) | Recherche insensible à la casse dans `title` et `description`. |
| `due` | `all` \| `overdue` \| `today` \| `week` \| `none` | Filtre par échéance (date UTC du serveur). `overdue` = non terminées avec `dueDate` strictement antérieure à aujourd'hui (même règle que `stats.overdue`) ; `today` = `dueDate` égale à aujourd'hui ; `week` = `dueDate` entre aujourd'hui et aujourd'hui + 6 jours inclus ; `none` = sans `dueDate`. |
| `sort` | `default` \| `priority` \| `dueDate` \| `title` | Ordre de la liste (voir **Tri**). |

Une valeur hors liste renvoie `400`.

**Tri** : tâches non terminées d'abord dans tous les cas, puis selon `sort` :

- `default` (ou absent) : `createdAt` décroissant (plus récentes en premier) ;
- `priority` : `high`, puis `medium`, puis `low` ; à égalité, plus récentes en premier ;
- `dueDate` : échéance la plus proche en premier, tâches sans échéance à la fin ;
- `title` : ordre alphabétique (français, insensible à la casse et aux accents).

**Exemple**

```http
GET /api/todos?status=active&priority=high&search=courses
GET /api/todos?due=week&sort=dueDate
```

**Réponses**

- `200` : `Todo[]` (tableau, éventuellement vide).
- `400` : paramètre de filtre invalide.

---

### `GET /api/todos/stats`

Statistiques calculées sur **toutes** les tâches (les filtres ne s'appliquent pas).

**Réponse `200`**

```json
{
  "total": 4,
  "completed": 1,
  "pending": 3,
  "overdue": 0,
  "highPriority": 0,
  "completionRate": 25
}
```

| Champ | Description |
|---|---|
| `total` | Nombre total de tâches |
| `completed` | Tâches terminées |
| `pending` | Tâches non terminées |
| `overdue` | Non terminées avec `dueDate` strictement antérieure à aujourd'hui (date UTC du serveur) |
| `highPriority` | Non terminées avec `priority === "high"` |
| `completionRate` | Pourcentage entier (0–100) |

---

### `POST /api/todos`

Crée une tâche. Elle est ajoutée en tête de liste.

**Corps**

```json
{
  "title": "Faire les courses",
  "description": "Fruits, légumes",
  "category": "shopping",
  "priority": "low",
  "dueDate": "2026-11-25"
}
```

| Champ | Requis | Règles |
|---|---|---|
| `title` | **oui** | Au moins un caractère non blanc, 200 caractères max. |
| `description` | non | Défaut `""`. 2000 caractères max. |
| `category` | non | Défaut `"personal"`. Doit faire partie des valeurs acceptées. |
| `priority` | non | Défaut `"medium"`. `low`, `medium` ou `high`. |
| `dueDate` | non | Défaut `null`. `YYYY-MM-DD` ou `null`. |

Les autres champs envoyés (`id`, `completed`, `createdAt`, ...) sont ignorés.

**Réponses**

- `201` : le `Todo` créé.
- `400` : validation échouée (ex. `{ "error": "Le titre est obligatoire." }`).

---

### `PUT /api/todos/:id`

Met à jour une tâche. Malgré la méthode `PUT`, la mise à jour est **partielle** : seuls les champs fournis sont modifiés.

**Corps** (obligatoire et doit être un objet JSON ; tous les champs sont optionnels, `{}` est accepté)

```json
{
  "title": "Nouveau titre",
  "description": "Nouvelle description",
  "category": "work",
  "priority": "high",
  "dueDate": "2026-12-01",
  "completed": true
}
```

| Champ | Règles |
|---|---|
| `title`, `description` | Mêmes règles qu'à la création (un titre vide est refusé). |
| `category`, `priority` | Mêmes valeurs acceptées qu'à la création. |
| `dueDate` | `YYYY-MM-DD`, ou `null` pour effacer la date. |
| `completed` | Booléen. `completedAt` est mis à jour automatiquement. |

Les champs non listés (`id`, `createdAt`, `completedAt`, ...) sont tolérés et ignorés : on peut renvoyer l'objet `Todo` complet après modification.

`updatedAt` est mis à jour à chaque appel.

**Réponses**

- `200` : le `Todo` mis à jour.
- `400` : validation échouée ou corps absent.
- `404` : `{ "error": "Tâche non trouvée." }`

---

### `PATCH /api/todos/:id/toggle`

Inverse `completed`. Aucun corps requis (ne pas envoyer de `Content-Type: application/json` avec un corps vide, sinon le serveur répond `400`).

**Réponses**

- `200` : le `Todo` mis à jour (`completedAt` renseigné ou remis à `null`).
- `404` : `{ "error": "Tâche non trouvée." }`

---

### `DELETE /api/todos/:id`

Supprime une tâche.

**Réponses**

- `200`
  ```json
  { "message": "Tâche supprimée avec succès", "deleted": { /* Todo supprimé */ } }
  ```
- `404` : `{ "error": "Tâche non trouvée." }`

---

### `DELETE /api/todos/completed/clear`

Supprime toutes les tâches terminées.

**Réponse `200`**

```json
{ "message": "2 tâche(s) terminée(s) supprimée(s)", "deletedCount": 2 }
```

Renvoie `deletedCount: 0` s'il n'y avait rien à supprimer (jamais d'erreur).

---

## Notes pour l'intégration frontend

- **Valider côté client** avec les mêmes règles (titre non vide, listes de valeurs, format de date) pour éviter les `400`. Les listes `CATEGORIES` / `PRIORITIES` du backend doivent rester alignées sur celles de `frontend/src/components/FilterBar.jsx`.
- **Rafraîchir les stats** après chaque création, modification, bascule ou suppression : elles ne sont pas incluses dans les autres réponses.
- **Requêtes sans corps** (`GET`, `DELETE`, `PATCH .../toggle`) : ne pas définir `Content-Type: application/json`.
- **Comparaison des IDs** : toujours en string (`todo.id === id`).
- **Production** : si `frontend/dist` existe, le backend sert le frontend sur la même origine ; toute route `/api/*` inconnue renvoie alors `404 { "error": "Endpoint API non trouvé" }`. En dev, utiliser l'URL de base ou un proxy Vite vers `http://localhost:5000`.
