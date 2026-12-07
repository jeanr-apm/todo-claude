import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe("Test d'intégration : filtre par échéance et tri", () => {
  const overdueTodo = {
    id: '1',
    title: 'Tâche en retard',
    description: '',
    category: 'work',
    priority: 'high',
    completed: false,
    dueDate: '2020-01-01',
    createdAt: '2026-01-01T10:00:00.000Z',
    completedAt: null
  };
  const futureTodo = {
    id: '2',
    title: 'Tâche future',
    description: '',
    category: 'personal',
    priority: 'low',
    completed: false,
    dueDate: '2099-12-31',
    createdAt: '2026-01-02T10:00:00.000Z',
    completedAt: null
  };

  const stats = { total: 2, completed: 0, pending: 2, overdue: 1, completionRate: 0 };

  let listUrls;

  beforeEach(() => {
    vi.restoreAllMocks();
    listUrls = [];

    // Mock global fetch : simule GET /api/todos (avec le filtre due) et GET /api/todos/stats
    global.fetch = vi.fn().mockImplementation((url, options = {}) => {
      const urlStr = url.toString();
      const method = (options.method || 'GET').toUpperCase();

      if (urlStr.includes('/api/todos/stats') && method === 'GET') {
        return Promise.resolve({ ok: true, status: 200, json: async () => stats });
      }

      if (urlStr.includes('/api/todos') && method === 'GET') {
        listUrls.push(urlStr);
        const params = new URLSearchParams(urlStr.split('?')[1] || '');
        const todos = params.get('due') === 'overdue' ? [overdueTodo] : [overdueTodo, futureTodo];
        return Promise.resolve({ ok: true, status: 200, json: async () => todos });
      }

      return Promise.reject(new Error(`Route non simulée : ${method} ${urlStr}`));
    });
  });

  it("n'envoie ni due ni sort par défaut", async () => {
    render(<App />);

    await screen.findByText('Tâche future');
    expect(listUrls[0]).not.toMatch(/due=/);
    expect(listUrls[0]).not.toMatch(/sort=/);
  });

  it('filtre les tâches en retard via le paramètre due', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Tâche future');

    await user.selectOptions(screen.getByLabelText('Filtrer par échéance'), 'overdue');

    await waitFor(() => {
      expect(listUrls.at(-1)).toContain('due=overdue');
    });
    await waitFor(() => {
      expect(screen.queryByText('Tâche future')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Tâche en retard')).toBeInTheDocument();
  });

  it('envoie le tri choisi via le paramètre sort', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Tâche future');

    await user.selectOptions(screen.getByLabelText('Trier les tâches'), 'priority');

    await waitFor(() => {
      expect(listUrls.at(-1)).toContain('sort=priority');
    });
  });
});
