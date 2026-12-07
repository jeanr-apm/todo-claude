import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fastify = Fastify({ logger: true });
const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'todos.json');

// Plugins (le corps JSON est parsé nativement par Fastify)
// Méthodes explicites : @fastify/cors n'autorise que GET,HEAD,POST par défaut
// (le package `cors` d'Express autorisait aussi PUT, PATCH et DELETE).
await fastify.register(cors, {
  methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE']
});

// Initial sample todos
const defaultTodos = [
  {
    id: "1",
    title: "Finaliser la configuration Tailwind CSS v3",
    description: "Vérifier que les directives Tailwind et les styles personnalisés fonctionnent parfaitement.",
    category: "work",
    priority: "high",
    completed: true,
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    completedAt: new Date().toISOString()
  },
  {
    id: "2",
    title: "Tester le script de build de production",
    description: "Exécuter 'npm run build' pour vérifier le bundle optimisé du frontend.",
    category: "work",
    priority: "medium",
    completed: false,
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    completedAt: null
  },
  {
    id: "3",
    title: "Faire les courses pour la semaine",
    description: "Fruits frais, légumes, café et céréales bio.",
    category: "shopping",
    priority: "low",
    completed: false,
    dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    completedAt: null
  },
  {
    id: "4",
    title: "Séance d'entraînement 45 min",
    description: "Cardio et renforcement musculaire.",
    category: "health",
    priority: "medium",
    completed: false,
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    completedAt: null
  }
];

// Helper to ensure data file exists
function ensureDataStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultTodos, null, 2), 'utf-8');
  }
}

function readTodos() {
  ensureDataStore();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    fastify.log.error({ err }, 'Error reading todos data file');
    return [];
  }
}

function writeTodos(todos) {
  ensureDataStore();
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), 'utf-8');
}

// --- Schémas de validation (JSON Schema, validés par Ajv via Fastify) ---

// Doit rester synchronisé avec CATEGORIES / PRIORITIES du frontend (FilterBar.jsx)
const CATEGORIES = ['work', 'personal', 'shopping', 'health', 'finance', 'other'];
const PRIORITIES = ['low', 'medium', 'high'];
const DUE_FILTERS = ['overdue', 'today', 'week', 'none'];
const SORTS = ['priority', 'dueDate', 'title'];
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

// Au moins un caractère non blanc (refuse "" et "   ")
const titleSchema = { type: 'string', pattern: '\\S', maxLength: 200 };
const descriptionSchema = { type: 'string', maxLength: 2000 };
const dueDateSchema = { type: ['string', 'null'], format: 'date' };

const idParamsSchema = {
  type: 'object',
  required: ['id'],
  properties: { id: { type: 'string', minLength: 1 } }
};

const listTodosSchema = {
  querystring: {
    type: 'object',
    properties: {
      status: { type: 'string', enum: ['all', 'active', 'completed'] },
      priority: { type: 'string', enum: ['all', ...PRIORITIES] },
      category: { type: 'string', enum: ['all', ...CATEGORIES] },
      search: { type: 'string', maxLength: 200 },
      due: { type: 'string', enum: ['all', ...DUE_FILTERS] },
      sort: { type: 'string', enum: ['default', ...SORTS] }
    }
  }
};

const createTodoSchema = {
  body: {
    type: 'object',
    required: ['title'],
    properties: {
      title: titleSchema,
      description: descriptionSchema,
      category: { type: 'string', enum: CATEGORIES },
      priority: { type: 'string', enum: PRIORITIES },
      dueDate: dueDateSchema
    }
  }
};

// Mise à jour partielle : aucun champ requis. Les champs inconnus
// (id, createdAt... renvoyés par le frontend) sont tolérés et ignorés.
const updateTodoSchema = {
  params: idParamsSchema,
  body: {
    type: 'object',
    properties: {
      title: titleSchema,
      description: descriptionSchema,
      category: { type: 'string', enum: CATEGORIES },
      priority: { type: 'string', enum: PRIORITIES },
      dueDate: dueDateSchema,
      completed: { type: 'boolean' }
    }
  }
};

const idOnlySchema = { params: idParamsSchema };

// Traduit la première erreur Ajv en message français
function formatValidationError(error) {
  const [first] = error.validation;
  const field = first.instancePath.replace(/^\//, '') || first.params?.missingProperty;

  if (field === 'title' && ['required', 'pattern', 'type'].includes(first.keyword)) {
    return 'Le titre est obligatoire.';
  }
  switch (first.keyword) {
    case 'required':
      return `Le champ "${field}" est obligatoire.`;
    case 'enum':
      return `Valeur invalide pour "${field}". Valeurs acceptées : ${first.params.allowedValues.join(', ')}.`;
    case 'format':
      return `Le champ "${field}" doit être une date au format AAAA-MM-JJ.`;
    case 'maxLength':
      return `Le champ "${field}" ne doit pas dépasser ${first.params.limit} caractères.`;
    case 'type':
      return field
        ? `Le champ "${field}" doit être de type ${first.params.type}.`
        : 'Le corps de la requête doit être un objet JSON.';
    default:
      return `Données invalides : ${error.message}`;
  }
}

// Format d'erreur uniforme { error } attendu par le frontend (todoApi.js lit err.error)
fastify.setErrorHandler((error, request, reply) => {
  if (error.validation) {
    return reply.code(400).send({ error: formatValidationError(error) });
  }
  const statusCode = error.statusCode && error.statusCode < 500 ? error.statusCode : 500;
  if (statusCode === 500) {
    request.log.error(error);
    return reply.code(500).send({ error: 'Erreur interne du serveur.' });
  }
  return reply.code(statusCode).send({ error: error.message });
});

// REST API Endpoints

// GET /api/todos - List todos with filtering and search
fastify.get('/api/todos', { schema: listTodosSchema }, async (request, reply) => {
  let todos = readTodos();
  const { status, priority, category, search, due, sort } = request.query;

  if (status === 'active') {
    todos = todos.filter(t => !t.completed);
  } else if (status === 'completed') {
    todos = todos.filter(t => t.completed);
  }

  if (priority && priority !== 'all') {
    todos = todos.filter(t => t.priority === priority);
  }

  if (category && category !== 'all') {
    todos = todos.filter(t => t.category === category);
  }

  if (search && search.trim() !== '') {
    const term = search.toLowerCase();
    todos = todos.filter(t => 
      t.title.toLowerCase().includes(term) || 
      (t.description && t.description.toLowerCase().includes(term))
    );
  }

  if (due && due !== 'all') {
    // Dates en UTC, comme /stats et le frontend ; les dates YYYY-MM-DD se comparent comme des chaînes
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const weekEnd = new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    if (due === 'overdue') {
      todos = todos.filter(t => !t.completed && t.dueDate && t.dueDate < today);
    } else if (due === 'today') {
      todos = todos.filter(t => t.dueDate === today);
    } else if (due === 'week') {
      todos = todos.filter(t => t.dueDate && t.dueDate >= today && t.dueDate <= weekEnd);
    } else if (due === 'none') {
      todos = todos.filter(t => !t.dueDate);
    }
  }

  const byCreatedDesc = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
  const comparators = {
    priority: (a, b) => (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3) || byCreatedDesc(a, b),
    dueDate: (a, b) => {
      if (a.dueDate === b.dueDate || (!a.dueDate && !b.dueDate)) return byCreatedDesc(a, b);
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate < b.dueDate ? -1 : 1;
    },
    title: (a, b) => a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' }) || byCreatedDesc(a, b)
  };
  const compare = comparators[sort] || byCreatedDesc;

  // Tâches non terminées d'abord, puis selon le tri demandé (par défaut : plus récentes d'abord)
  todos.sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    return compare(a, b);
  });

  return todos;
});

// GET /api/todos/stats - Statistics
fastify.get('/api/todos/stats', async (request, reply) => {
  const todos = readTodos();
  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const pending = total - completed;
  const today = new Date().toISOString().split('T')[0];
  const overdue = todos.filter(t => !t.completed && t.dueDate && t.dueDate < today).length;
  const highPriority = todos.filter(t => !t.completed && t.priority === 'high').length;

  return {
    total,
    completed,
    pending,
    overdue,
    highPriority,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
  };
});

// POST /api/todos - Create new todo
fastify.post('/api/todos', { schema: createTodoSchema }, async (request, reply) => {
  const { title, description, category, priority, dueDate } = request.body;

  if (!title || !title.trim()) {
    reply.code(400);
    return { error: 'Le titre est obligatoire.' };
  }

  const todos = readTodos();
  const newTodo = {
    id: Date.now().toString(),
    title: title.trim(),
    description: (description || '').trim(),
    category: category || 'personal',
    priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
    completed: false,
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
    completedAt: null
  };

  todos.unshift(newTodo);
  writeTodos(todos);

  reply.code(201);
  return newTodo;
});

// PUT /api/todos/:id - Update todo
fastify.put('/api/todos/:id', { schema: updateTodoSchema }, async (request, reply) => {
  const { id } = request.params;
  const { title, description, category, priority, dueDate, completed } = request.body;

  const todos = readTodos();
  const index = todos.findIndex(t => t.id === id);

  if (index === -1) {
    reply.code(404);
    return { error: 'Tâche non trouvée.' };
  }

  const existing = todos[index];
  const isNowCompleted = typeof completed === 'boolean' ? completed : existing.completed;

  const updatedTodo = {
    ...existing,
    title: title !== undefined ? title.trim() : existing.title,
    description: description !== undefined ? description.trim() : existing.description,
    category: category || existing.category,
    priority: priority || existing.priority,
    dueDate: dueDate !== undefined ? dueDate : existing.dueDate,
    completed: isNowCompleted,
    completedAt: isNowCompleted && !existing.completed 
      ? new Date().toISOString() 
      : (!isNowCompleted ? null : existing.completedAt),
    updatedAt: new Date().toISOString()
  };

  todos[index] = updatedTodo;
  writeTodos(todos);

  return updatedTodo;
});

// PATCH /api/todos/:id/toggle - Toggle complete
fastify.patch('/api/todos/:id/toggle', { schema: idOnlySchema }, async (request, reply) => {
  const { id } = request.params;
  const todos = readTodos();
  const index = todos.findIndex(t => t.id === id);

  if (index === -1) {
    reply.code(404);
    return { error: 'Tâche non trouvée.' };
  }

  const existing = todos[index];
  const newCompleted = !existing.completed;

  todos[index] = {
    ...existing,
    completed: newCompleted,
    completedAt: newCompleted ? new Date().toISOString() : null,
    updatedAt: new Date().toISOString()
  };

  writeTodos(todos);
  return todos[index];
});

// DELETE /api/todos/:id - Delete todo
fastify.delete('/api/todos/:id', { schema: idOnlySchema }, async (request, reply) => {
  const { id } = request.params;
  let todos = readTodos();
  const index = todos.findIndex(t => t.id === id);

  if (index === -1) {
    reply.code(404);
    return { error: 'Tâche non trouvée.' };
  }

  const removed = todos.splice(index, 1)[0];
  writeTodos(todos);

  return { message: 'Tâche supprimée avec succès', deleted: removed };
});

// DELETE /api/todos/completed/clear - Clear completed
fastify.delete('/api/todos/completed/clear', async (request, reply) => {
  const todos = readTodos();
  const activeTodos = todos.filter(t => !t.completed);
  const deletedCount = todos.length - activeTodos.length;

  writeTodos(activeTodos);
  return { message: `${deletedCount} tâche(s) terminée(s) supprimée(s)`, deletedCount };
});

// Production: serve built frontend static files
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  await fastify.register(fastifyStatic, { root: frontendDist });
  // Fallback SPA : toute route GET non-API renvoie index.html
  fastify.setNotFoundHandler((request, reply) => {
    const isPageRequest = request.method === 'GET' || request.method === 'HEAD';
    if (request.url.startsWith('/api') || !isPageRequest) {
      return reply.code(404).send({ error: 'Endpoint API non trouvé' });
    }
    return reply.sendFile('index.html');
  });
}

try {
  await fastify.listen({ port: Number(PORT), host: '0.0.0.0' });
  fastify.log.info(
    `Serveur Backend démarré sur http://localhost:${PORT} | API disponible sur http://localhost:${PORT}/api/todos | Démarré le ${new Date().toLocaleString('fr-FR')}`
  );
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
