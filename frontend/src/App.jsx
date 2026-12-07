import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import TodoStats from './components/TodoStats';
import FilterBar from './components/FilterBar';
import TodoList from './components/TodoList';
import TodoModal from './components/TodoModal';
import ConfirmModal from './components/ConfirmModal';
import Toast from './components/Toast';
import { todoApi } from './api/todoApi';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
    completionRate: 0
  });
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    category: 'all',
    due: 'all',
    sort: 'default',
    search: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [serverStatus, setServerStatus] = useState('online');

  // Modals state
  const [modalState, setModalState] = useState({ isOpen: false, data: null });
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    action: null
  });

  // Toast state
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Fetch todos & stats
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [todosData, statsData] = await Promise.all([
        todoApi.getTodos(filters),
        todoApi.getStats()
      ]);
      setTodos(todosData);
      setStats(statsData);
      setServerStatus('online');
    } catch (err) {
      console.error('Erreur de chargement:', err);
      setServerStatus('offline');
      showToast('Impossible de joindre le serveur backend.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Toggle todo
  const handleToggle = async (id) => {
    try {
      const updated = await todoApi.toggleTodo(id);
      // Optimistic state update
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? updated : t))
      );
      // Refresh stats
      const newStats = await todoApi.getStats();
      setStats(newStats);

      showToast(
        updated.completed
          ? 'Tâche marquée comme terminée ! 🎉'
          : 'Tâche remise en cours.',
        'info'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Save todo (Create or Edit)
  const handleSaveTodo = async (todoData) => {
    try {
      if (todoData.id) {
        await todoApi.updateTodo(todoData.id, todoData);
        showToast('Tâche mise à jour avec succès.', 'success');
      } else {
        await todoApi.createTodo(todoData);
        showToast('Nouvelle tâche créée avec succès ! ✨', 'success');
      }
      setModalState({ isOpen: false, data: null });
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Delete single todo trigger
  const handleDeleteTrigger = (todo) => {
    setConfirmModal({
      isOpen: true,
      title: 'Supprimer cette tâche ?',
      message: `Êtes-vous sûr de vouloir supprimer définitivement "${todo.title}" ?`,
      action: async () => {
        try {
          await todoApi.deleteTodo(todo.id);
          showToast('Tâche supprimée avec succès.', 'info');
          setConfirmModal({ isOpen: false, title: '', message: '', action: null });
          fetchData();
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    });
  };

  // Clear completed trigger
  const handleClearCompletedTrigger = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Purger les tâches terminées ?',
      message: 'Toutes les tâches cochées comme terminées seront supprimées définitivement.',
      action: async () => {
        try {
          const res = await todoApi.clearCompleted();
          showToast(res.message, 'info');
          setConfirmModal({ isOpen: false, title: '', message: '', action: null });
          fetchData();
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    });
  };

  // Count active filters
  const activeFilterCount =
    (filters.status !== 'all' ? 1 : 0) +
    (filters.priority !== 'all' ? 1 : 0) +
    (filters.category !== 'all' ? 1 : 0) +
    (filters.due !== 'all' ? 1 : 0) +
    (filters.search ? 1 : 0);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
      {/* Navbar */}
      <Navbar
        onOpenNewTask={() => setModalState({ isOpen: true, data: null })}
        onRefresh={fetchData}
        isLoading={isLoading}
        serverStatus={serverStatus}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Offline Banner if backend is not reachable */}
        {serverStatus === 'offline' && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span>Le serveur backend (port 5000) semble inaccessible. Assurez-vous qu'il est bien démarré.</span>
            </div>
            <button
              onClick={fetchData}
              className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 rounded-lg text-xs font-semibold text-rose-200 transition-colors"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Hero & Statistics */}
        <TodoStats stats={stats} />

        {/* Filter Bar */}
        <FilterBar
          filters={filters}
          onFilterChange={setFilters}
          completedCount={stats.completed}
          onClearCompleted={handleClearCompletedTrigger}
        />

        {/* Todo List */}
        <TodoList
          todos={todos}
          isLoading={isLoading}
          onToggle={handleToggle}
          onEdit={(todo) => setModalState({ isOpen: true, data: todo })}
          onDelete={handleDeleteTrigger}
          onOpenNewTask={() => setModalState({ isOpen: true, data: null })}
          activeFilterCount={activeFilterCount}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <p>Liste des tâches • Architecture Fullstack React + Tailwind CSS + Node Express REST</p>
      </footer>

      {/* Modal: Create/Edit Task */}
      <TodoModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ isOpen: false, data: null })}
        onSave={handleSaveTodo}
        initialData={modalState.data}
      />

      {/* Modal: Confirm Action */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={confirmModal.action}
        onCancel={() => setConfirmModal({ isOpen: false, title: '', message: '', action: null })}
      />

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}
