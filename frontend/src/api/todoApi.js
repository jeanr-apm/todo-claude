const API_BASE_URL = '/api/todos';

export const todoApi = {
  async getTodos(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.priority && filters.priority !== 'all') params.append('priority', filters.priority);
    if (filters.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters.due && filters.due !== 'all') params.append('due', filters.due);
    if (filters.sort && filters.sort !== 'default') params.append('sort', filters.sort);
    if (filters.search) params.append('search', filters.search);

    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${API_BASE_URL}${query}`);
    if (!res.ok) {
      throw new Error(`Erreur lors du chargement des tâches (${res.status})`);
    }
    return res.json();
  },

  async getStats() {
    const res = await fetch(`${API_BASE_URL}/stats`);
    if (!res.ok) {
      throw new Error(`Erreur lors de la récupération des statistiques (${res.status})`);
    }
    return res.json();
  },

  async createTodo(todoData) {
    const res = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(todoData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors de la création de la tâche');
    }
    return res.json();
  },

  async updateTodo(id, todoData) {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(todoData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors de la modification de la tâche');
    }
    return res.json();
  },

  async toggleTodo(id) {
    const res = await fetch(`${API_BASE_URL}/${id}/toggle`, {
      method: 'PATCH'
    });
    if (!res.ok) {
      throw new Error('Erreur lors du changement de statut');
    }
    return res.json();
  },

  async deleteTodo(id) {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      throw new Error('Erreur lors de la suppression');
    }
    return res.json();
  },

  async clearCompleted() {
    const res = await fetch(`${API_BASE_URL}/completed/clear`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      throw new Error('Erreur lors du nettoyage des tâches terminées');
    }
    return res.json();
  }
};
