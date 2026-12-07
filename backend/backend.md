# Backend — API REST Todo List

API REST en **Node.js / Fastify** qui gère une liste de tâches (todos) pour le frontend React du projet.

> Référence détaillée des endpoints, règles de validation et messages d'erreur : [`docs/API.md`](../docs/API.md).

## Stack

- **Node.js** (modules ES, `"type": "module"`, `await` au niveau supérieur)
- **Fastify 5** : serveur HTTP, routage, parsing JSON natif, logs (`logger: true`)
- **@fastify/cors** : autorise les appels depuis le frontend. Les méthodes sont listées explicitement (`GET, HEAD, PUT, PATCH, POST, DELETE`) car le plugin n'autorise que `GET, HEAD, POST` par défaut.
- **@fastify/static** : sert le frontend buildé en production
- **Validation** : JSON Schema sur chaque route (validé par Ajv, intégré à Fastify)
- **Stockage** : fichier JSON `data/todos.json` (pas de base de données)

## Fichiers

| Fichier | Rôle |
|---|---|
| `server.js` | Tout le code du serveur : configuration, persistance, schémas, routes |
| `data/todos.json` | Données persistées des tâches |
| `package.json` | Dépendances et scripts (`start`, `dev`) |
| `Dockerfile` | Image de production (`node:20-alpine`, utilisateur non-root, healthcheck) |
| `docker-compose.yml` | Lance le conteneur `express-backend` (ancien nom conservé) sur le port 5000, avec `./data` monté en volume |
| `.dockerignore` | Exclut `node_modules`, `.env`, fichiers Docker/Git de l'image |

## Modèle d'une tâche

```json
{
  "id": "1731... (timestamp, toujours une string)",
  "title": "Titre (obligatoire, 200 caractères max)",
  "description": "Texte libre (2000 caractères max)",
  "category": "work | personal | shopping | health | finance | other",
  "priority": "low | medium | high",
  "completed": false,
  "dueDate": "AAAA-MM-JJ ou null",
  "createdAt": "ISO date",
  "completedAt": "ISO date ou null",
  "updatedAt": "ISO date (absent tant que la tâche n'a pas été modifiée)"
}
```

Les listes `CATEGORIES` et `PRIORITIES` de `server.js` doivent rester alignées sur celles de `frontend/src/components/FilterBar.jsx`.

## Persistance

- `ensureDataStore()` crée le dossier `data/` et le fichier `todos.json` s'ils n'existent pas, en y écrivant 4 tâches d'exemple (`defaultTodos`).
- `readTodos()` / `writeTodos()` lisent et réécrivent le fichier entier de façon synchrone à chaque requête. Si le fichier est illisible, `readTodos()` journalise l'erreur et renvoie `[]`.

## Validation et erreurs

- Chaque route déclare un schéma (`listTodosSchema`, `createTodoSchema`, `updateTodoSchema`, `idOnlySchema`) qui valide le corps, la query string et/ou les paramètres. Une valeur hors liste, une date mal formée ou un texte trop long renvoie `400`.
- Le titre doit contenir au moins un caractère non blanc (`pattern: '\\S'`). Le titre et la description sont trimés à l'enregistrement.
- Pour `PUT`, aucun champ n'est requis (mise à jour partielle). Les champs inconnus (`id`, `createdAt`...) sont tolérés et ignorés.
- `fastify.setErrorHandler` renvoie toutes les erreurs au format `{ "error": "message en français" }` :
  - erreurs de validation : `formatValidationError()` traduit la première erreur Ajv (ex. `"Le titre est obligatoire."`, `"Valeur invalide pour \"category\". Valeurs acceptées : ..."`) ;
  - erreurs 4xx (JSON mal formé...) : message d'origine ;
  - erreurs 500 : `"Erreur interne du serveur."`, le détail est uniquement journalisé.
- `404` d'une tâche introuvable : `{ "error": "Tâche non trouvée." }`.

## Endpoints

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/todos` | Liste les tâches. Filtres en query : `status` (`all`/`active`/`completed`), `priority`, `category`, `search` (titre + description, insensible à la casse), `due` (`overdue`/`today`/`week`/`none`). Tri : non terminées d'abord, puis selon `sort` (`default` = plus récentes, `priority`, `dueDate`, `title`). |
| `GET` | `/api/todos/stats` | Statistiques sur toutes les tâches : `total`, `completed`, `pending`, `overdue` (échéance dépassée), `highPriority` (non terminées), `completionRate` (%). |
| `POST` | `/api/todos` | Crée une tâche (ajoutée en tête). `title` obligatoire. Valeurs par défaut : catégorie `personal`, priorité `medium`, `dueDate` `null`. Renvoie 201. |
| `PUT` | `/api/todos/:id` | Met à jour les champs fournis. Gère `completedAt` selon le changement d'état et met à jour `updatedAt`. 404 si introuvable. |
| `PATCH` | `/api/todos/:id/toggle` | Inverse l'état terminé / non terminé. Aucun corps attendu (un `Content-Type: application/json` avec un corps vide provoque un 400). |
| `DELETE` | `/api/todos/:id` | Supprime une tâche et la renvoie (`{ message, deleted }`). |
| `DELETE` | `/api/todos/completed/clear` | Supprime toutes les tâches terminées et renvoie `{ message, deletedCount }`. |

## Mode production

Si `../frontend/dist` existe (après `npm run build` du frontend), le serveur :
- sert les fichiers statiques du frontend via `@fastify/static` ;
- renvoie `index.html` pour toute requête `GET`/`HEAD` non-API (routing côté client) ;
- renvoie `404 { "error": "Endpoint API non trouvé" }` pour les routes `/api/...` inconnues et les autres méthodes.

Sans `frontend/dist`, une route inconnue renvoie le 404 par défaut de Fastify (`{ statusCode, error, message }`).

## Lancement

```bash
# En local
npm install
npm run dev     # node --watch (redémarre à chaque modification)
npm start       # node server.js

# Avec Docker
docker compose up --build
```

Port par défaut : **5000** (configurable via la variable `PORT`). Le serveur écoute sur `0.0.0.0`.

## Points d'attention

- **Stockage fichier synchrone** : simple mais pas adapté à des écritures concurrentes ou à un gros volume.
- **Docker** : le contexte de build est `backend/`, donc `frontend/dist` n'est pas copié dans l'image. Dans le conteneur, seule l'API est servie.
- **IDs** basés sur `Date.now()` : deux créations dans la même milliseconde pourraient avoir le même id.
- **Stats en UTC** : `overdue` compare `dueDate` à la date du jour UTC du serveur.
