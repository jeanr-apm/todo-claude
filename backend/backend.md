# Backend — API REST Todo List

API REST en **Node.js / Express** qui gère une liste de tâches (todos) pour le frontend React du projet.

## Stack

- **Node.js** (modules ES, `"type": "module"`)
- **Express 4** : serveur HTTP et routage
- **cors** : autorise les appels depuis le frontend (Vite, autre port)
- **Stockage** : fichier JSON `data/todos.json` (pas de base de données)

## Fichiers

| Fichier | Rôle |
|---|---|
| `server.js` | Tout le code du serveur : configuration, persistance, routes |
| `data/todos.json` | Données persistées des tâches |
| `package.json` | Dépendances et scripts (`start`, `dev`) |
| `Dockerfile` | Image de production (`node:20-alpine`, utilisateur non-root, healthcheck) |
| `docker-compose.yml` | Lance le conteneur `express-backend` sur le port 5000, avec `./data` monté en volume |
| `.dockerignore` | Exclut `node_modules`, `.env`, fichiers Docker/Git de l'image |

## Modèle d'une tâche

```json
{
  "id": "1731... (timestamp)",
  "title": "Titre (obligatoire)",
  "description": "Texte libre",
  "category": "work | personal | shopping | health | ...",
  "priority": "low | medium | high",
  "completed": false,
  "dueDate": "AAAA-MM-JJ ou null",
  "createdAt": "ISO date",
  "completedAt": "ISO date ou null",
  "updatedAt": "ISO date (après modification)"
}
```

## Persistance

- `ensureDataStore()` crée le dossier `data/` et le fichier `todos.json` s'ils n'existent pas, en y écrivant 5 tâches d'exemple (`defaultTodos`).
- `readTodos()` / `writeTodos()` lisent et réécrivent le fichier entier de façon synchrone à chaque requête.

## Endpoints

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/todos` | Liste les tâches. Filtres en query : `status` (`active`/`completed`), `priority`, `category`, `search` (titre + description). Tri : non terminées d'abord, puis les plus récentes. |
| `GET` | `/api/todos/stats` | Statistiques : `total`, `completed`, `pending`, `overdue` (échéance dépassée), `highPriority` (non terminées), `completionRate` (%). |
| `POST` | `/api/todos` | Crée une tâche. `title` obligatoire (sinon 400). Valeurs par défaut : catégorie `personal`, priorité `medium`. Renvoie 201. |
| `PUT` | `/api/todos/:id` | Met à jour les champs fournis. Gère `completedAt` selon le changement d'état. 404 si introuvable. |
| `PATCH` | `/api/todos/:id/toggle` | Inverse l'état terminé / non terminé. |
| `DELETE` | `/api/todos/:id` | Supprime une tâche et la renvoie. |
| `DELETE` | `/api/todos/completed/clear` | Supprime toutes les tâches terminées et renvoie le nombre supprimé. |

Les messages d'erreur sont en français (`"Tâche non trouvée."`, `"Le titre est obligatoire."`).

## Mode production

Si `../frontend/dist` existe (après `npm run build` du frontend), le serveur :
- sert les fichiers statiques du frontend ;
- renvoie `index.html` pour toute route non-API (routing côté client) ;
- renvoie 404 JSON pour les routes `/api/...` inconnues.

## Lancement

```bash
# En local
npm install
npm run dev     # node --watch (redémarre à chaque modification)
npm start       # node server.js

# Avec Docker
docker compose up --build
```

Port par défaut : **5000** (configurable via la variable `PORT`).

## Points d'attention

- **Stockage fichier synchrone** : simple mais pas adapté à des écritures concurrentes ou à un gros volume.
- **Docker** : le contexte de build est `backend/`, donc `frontend/dist` n'est pas copié dans l'image. Dans le conteneur, seule l'API est servie.
- **Validation partielle** : `PUT` n'impose pas que `priority` soit `low`/`medium`/`high` (contrairement à `POST`), et un `title` non textuel provoquerait une erreur 500.
- **IDs** basés sur `Date.now()` : deux créations dans la même milliseconde pourraient avoir le même id.
