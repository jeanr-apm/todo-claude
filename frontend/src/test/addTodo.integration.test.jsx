import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('Test d\'intégration : Ajout d\'une tâche (Todo)', () => {
  const initialTodos = [
    {
      id: '1',
      title: 'Tâche existante de test',
      description: 'Description initiale',
      category: 'work',
      priority: 'medium',
      completed: false,
      dueDate: '2026-10-30',
      createdAt: new Date().toISOString(),
      completedAt: null
    }
  ];

  const initialStats = {
    total: 1,
    completed: 0,
    pending: 1,
    overdue: 0,
    completionRate: 0
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('permet à l\'utilisateur d\'ouvrir le modal, saisir les informations et ajouter une nouvelle tâche avec succès', async () => {
    const user = userEvent.setup();

    let todosState = [...initialTodos];
    let statsState = { ...initialStats };

    const newlyCreatedTodo = {
      id: '2',
      title: 'Apprendre les tests d\'intégration',
      description: 'Configurer Vitest et React Testing Library',
      category: 'work',
      priority: 'high',
      completed: false,
      dueDate: '2026-11-15',
      createdAt: new Date().toISOString(),
      completedAt: null
    };

    // Mock global fetch pour simuler le backend REST Express
    const fetchMock = vi.fn().mockImplementation((url, options = {}) => {
      const urlStr = url.toString();
      const method = (options.method || 'GET').toUpperCase();

      if (urlStr.includes('/api/todos/stats') && method === 'GET') {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => statsState
        });
      }

      if (urlStr.includes('/api/todos') && method === 'GET') {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => todosState
        });
      }

      if (urlStr.endsWith('/api/todos') && method === 'POST') {
        const body = JSON.parse(options.body);
        expect(body.title).toBe('Apprendre les tests d\'intégration');
        expect(body.description).toBe('Configurer Vitest et React Testing Library');
        expect(body.category).toBe('work');
        expect(body.priority).toBe('high');

        // Mettre à jour l'état simulé du serveur
        todosState = [newlyCreatedTodo, ...todosState];
        statsState = {
          total: 2,
          completed: 0,
          pending: 2,
          overdue: 0,
          completionRate: 0
        };

        return Promise.resolve({
          ok: true,
          status: 201,
          json: async () => newlyCreatedTodo
        });
      }

      return Promise.reject(new Error(`Unhandled request: ${method} ${urlStr}`));
    });

    global.fetch = fetchMock;

    // 1. Rendu du composant principal App
    render(<App />);

    // Attendre le chargement initial de la liste existante
    expect(await screen.findByText('Tâche existante de test')).toBeInTheDocument();

    // 2. Cliquer sur le bouton "Nouvelle Tâche" dans la barre de navigation
    const addTaskBtn = screen.getByRole('button', { name: /nouvelle tâche/i });
    await user.click(addTaskBtn);

    // 3. Vérifier que la modale de création s'est ouverte
    expect(screen.getByRole('heading', { name: /créer une nouvelle tâche/i })).toBeInTheDocument();

    // 4. Remplir le champ Titre
    const titleInput = screen.getByLabelText(/titre de la tâche/i);
    await user.type(titleInput, 'Apprendre les tests d\'intégration');

    // 5. Remplir le champ Description
    const descInput = screen.getByLabelText(/description/i);
    await user.type(descInput, 'Configurer Vitest et React Testing Library');

    // 6. Sélectionner la catégorie "Travail"
    const workCategoryBtn = screen.getByRole('button', { name: /travail/i });
    await user.click(workCategoryBtn);

    // 7. Sélectionner la priorité "Haute"
    const highPriorityBtn = screen.getByRole('button', { name: /^haute$/i });
    await user.click(highPriorityBtn);

    // 8. Remplir la date d'échéance
    const dateInput = screen.getByLabelText(/date d'échéance/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2026-11-15');

    // 9. Soumettre le formulaire en cliquant sur "Créer la tâche"
    const submitBtn = screen.getByRole('button', { name: /créer la tâche/i });
    await user.click(submitBtn);

    // 10. Vérifier que l'appel POST a bien été exécuté
    await waitFor(() => {
      const postCall = fetchMock.mock.calls.find(
        ([callUrl, callOptions]) =>
          callUrl.toString().endsWith('/api/todos') &&
          callOptions?.method?.toUpperCase() === 'POST'
      );
      expect(postCall).toBeDefined();
    });

    // 11. Vérifier que la modale est désormais fermée
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: /créer une nouvelle tâche/i })).not.toBeInTheDocument();
    });

    // 12. Vérifier l'apparition de la notification Toast de succès
    expect(await screen.findByText(/nouvelle tâche créée avec succès/i)).toBeInTheDocument();

    // 13. Vérifier que la nouvelle tâche est visible dans la TodoList
    expect(await screen.findByText('Apprendre les tests d\'intégration')).toBeInTheDocument();
    expect(screen.getByText('Configurer Vitest et React Testing Library')).toBeInTheDocument();
  });

  it('bloque la création et affiche une erreur si le titre est vide', async () => {
    const user = userEvent.setup();

    const fetchMock = vi.fn().mockImplementation((url, options = {}) => {
      const urlStr = url.toString();
      const method = (options.method || 'GET').toUpperCase();

      if (urlStr.includes('/api/todos/stats')) {
        return Promise.resolve({ ok: true, status: 200, json: async () => initialStats });
      }
      if (urlStr.includes('/api/todos') && method === 'GET') {
        return Promise.resolve({ ok: true, status: 200, json: async () => initialTodos });
      }
      return Promise.reject(new Error(`Unexpected call: ${method} ${urlStr}`));
    });

    global.fetch = fetchMock;

    render(<App />);
    expect(await screen.findByText('Tâche existante de test')).toBeInTheDocument();

    // Ouvrir la modale
    const addTaskBtn = screen.getByRole('button', { name: /nouvelle tâche/i });
    await user.click(addTaskBtn);

    expect(screen.getByRole('heading', { name: /créer une nouvelle tâche/i })).toBeInTheDocument();

    // Le champ titre possède l'attribut HTML5 required
    const titleInput = screen.getByLabelText(/titre de la tâche/i);
    expect(titleInput).toBeRequired();

    // Tenter de soumettre avec uniquement des espaces pour déclencher la validation applicative
    await user.type(titleInput, '   ');
    const submitBtn = screen.getByRole('button', { name: /créer la tâche/i });
    await user.click(submitBtn);

    // Message d'erreur attendu
    expect(screen.getByText('Veuillez saisir un titre pour la tâche.')).toBeInTheDocument();

    // Aucun appel POST vers /api/todos ne doit avoir été déclenché
    const postCalls = fetchMock.mock.calls.filter(
      ([callUrl, callOptions]) =>
        callUrl.toString().endsWith('/api/todos') &&
        callOptions?.method?.toUpperCase() === 'POST'
    );
    expect(postCalls.length).toBe(0);

    // La modale reste ouverte pour corriger la saisie
    expect(screen.getByRole('heading', { name: /créer une nouvelle tâche/i })).toBeInTheDocument();
  });

  it('permet d\'annuler la création sans modifier les tâches', async () => {
    const user = userEvent.setup();

    const fetchMock = vi.fn().mockImplementation((url, options = {}) => {
      const urlStr = url.toString();
      const method = (options.method || 'GET').toUpperCase();

      if (urlStr.includes('/api/todos/stats')) {
        return Promise.resolve({ ok: true, status: 200, json: async () => initialStats });
      }
      if (urlStr.includes('/api/todos') && method === 'GET') {
        return Promise.resolve({ ok: true, status: 200, json: async () => initialTodos });
      }
      return Promise.reject(new Error(`Unexpected call: ${method} ${urlStr}`));
    });

    global.fetch = fetchMock;

    render(<App />);
    expect(await screen.findByText('Tâche existante de test')).toBeInTheDocument();

    // Ouvrir la modale
    const addTaskBtn = screen.getByRole('button', { name: /nouvelle tâche/i });
    await user.click(addTaskBtn);

    // Saisir un titre
    const titleInput = screen.getByLabelText(/titre de la tâche/i);
    await user.type(titleInput, 'Tâche annulée');

    // Cliquer sur Annuler
    const cancelBtn = screen.getByRole('button', { name: /annuler/i });
    await user.click(cancelBtn);

    // Vérifier que la modale est fermée
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: /créer une nouvelle tâche/i })).not.toBeInTheDocument();
    });

    // Aucun appel POST
    const postCalls = fetchMock.mock.calls.filter(
      ([callUrl, callOptions]) =>
        callUrl.toString().endsWith('/api/todos') &&
        callOptions?.method?.toUpperCase() === 'POST'
    );
    expect(postCalls.length).toBe(0);

    // La tâche annulée n'apparaît pas
    expect(screen.queryByText('Tâche annulée')).not.toBeInTheDocument();
  });

  it('affiche un toast d\'erreur si le serveur backend échoue lors de la création', async () => {
    const user = userEvent.setup();

    const fetchMock = vi.fn().mockImplementation((url, options = {}) => {
      const urlStr = url.toString();
      const method = (options.method || 'GET').toUpperCase();

      if (urlStr.includes('/api/todos/stats')) {
        return Promise.resolve({ ok: true, status: 200, json: async () => initialStats });
      }
      if (urlStr.includes('/api/todos') && method === 'GET') {
        return Promise.resolve({ ok: true, status: 200, json: async () => initialTodos });
      }
      if (urlStr.endsWith('/api/todos') && method === 'POST') {
        return Promise.resolve({
          ok: false,
          status: 500,
          json: async () => ({ error: 'Erreur interne du serveur lors de la sauvegarde.' })
        });
      }
      return Promise.reject(new Error(`Unexpected call: ${method} ${urlStr}`));
    });

    global.fetch = fetchMock;

    render(<App />);
    expect(await screen.findByText('Tâche existante de test')).toBeInTheDocument();

    // Ouvrir la modale
    const addTaskBtn = screen.getByRole('button', { name: /nouvelle tâche/i });
    await user.click(addTaskBtn);

    // Saisir un titre
    const titleInput = screen.getByLabelText(/titre de la tâche/i);
    await user.type(titleInput, 'Tâche avec erreur');

    // Valider
    const submitBtn = screen.getByRole('button', { name: /créer la tâche/i });
    await user.click(submitBtn);

    // Vérifier l'apparition du message d'erreur dans le Toast
    expect(
      await screen.findByText('Erreur interne du serveur lors de la sauvegarde.')
    ).toBeInTheDocument();
  });
});
