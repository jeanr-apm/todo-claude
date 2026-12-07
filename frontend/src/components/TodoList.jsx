import React from 'react';
import TodoItem from './TodoItem';
import { ClipboardList, PlusCircle } from 'lucide-react';

export default function TodoList({
  todos,
  isLoading,
  onToggle,
  onEdit,
  onDelete,
  onOpenNewTask,
  activeFilterCount
}) {
  if (isLoading && todos.length === 0) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse flex items-start gap-4">
            <div className="w-6 h-6 rounded-lg bg-slate-800" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-800 rounded w-1/3" />
              <div className="h-3 bg-slate-800/60 rounded w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className="glass-card p-12 rounded-3xl border border-slate-800/80 text-center flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
          <ClipboardList className="w-8 h-8" />
        </div>
        <div className="max-w-sm space-y-1">
          <h3 className="text-base font-semibold text-white">
            Aucune tâche trouvée
          </h3>
          <p className="text-xs text-slate-400">
            {activeFilterCount > 0
              ? 'Aucune tâche ne correspond à vos filtres de recherche. Essayez de réinitialiser les filtres.'
              : 'Votre liste est vide ! Ajoutez votre première tâche pour démarrer votre journée.'}
          </p>
        </div>
        <button
          id="btn-empty-add-task"
          onClick={onOpenNewTask}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Créer une tâche</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          {todos.length} {todos.length > 1 ? 'tâches' : 'tâche'}
        </span>
      </div>

      <div className="space-y-2.5">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
