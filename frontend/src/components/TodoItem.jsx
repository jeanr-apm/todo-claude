import React from 'react';
import { Check, Edit2, Trash2, Calendar, AlertCircle } from 'lucide-react';
import { CATEGORIES } from './FilterBar';

export default function TodoItem({
  todo,
  onToggle,
  onEdit,
  onDelete
}) {
  const { id, title, description, category, priority, completed, dueDate } = todo;

  // Find category meta
  const categoryMeta = CATEGORIES.find(c => c.id === category) || CATEGORIES[6];

  // Check if overdue
  const today = new Date().toISOString().split('T')[0];
  const isOverdue = !completed && dueDate && dueDate < today;
  const isDueToday = !completed && dueDate && dueDate === today;

  // Format date readable
  const formattedDueDate = dueDate ? new Date(dueDate).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short'
  }) : null;

  const priorityStyles = {
    high: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    low: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
  };

  const priorityLabels = {
    high: 'Haute',
    medium: 'Moyenne',
    low: 'Basse'
  };

  return (
    <div
      id={`todo-item-${id}`}
      className={`group relative p-4 rounded-2xl border transition-all duration-200 ${
        completed
          ? 'bg-slate-900/40 border-slate-800/60 opacity-70'
          : 'glass-card border-slate-800/90 hover:border-slate-700 hover:shadow-lg hover:shadow-indigo-950/20'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Toggle Checkbox */}
        <button
          id={`todo-toggle-${id}`}
          onClick={() => onToggle(id)}
          className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
            completed
              ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-400/50'
              : 'border-2 border-slate-700 hover:border-indigo-400 bg-slate-900/80 hover:bg-slate-800'
          }`}
          title={completed ? 'Marquer comme non terminée' : 'Marquer comme terminée'}
        >
          {completed && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3
              className={`text-sm sm:text-base font-semibold leading-snug break-words transition-all ${
                completed ? 'line-through text-slate-500' : 'text-slate-100'
              }`}
            >
              {title}
            </h3>
          </div>

          {description && (
            <p
              className={`text-xs sm:text-sm mb-3 line-clamp-2 transition-all ${
                completed ? 'line-through text-slate-600' : 'text-slate-400'
              }`}
            >
              {description}
            </p>
          )}

          {/* Badges / Metadata Footer */}
          <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
            {/* Category Badge */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium border ${categoryMeta.color || 'bg-slate-800 text-slate-300 border-slate-700'}`}
            >
              <span>{categoryMeta.icon}</span>
              <span>{categoryMeta.label}</span>
            </span>

            {/* Priority Badge */}
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full font-medium border ${priorityStyles[priority] || priorityStyles.medium}`}
            >
              • {priorityLabels[priority] || 'Moyenne'}
            </span>

            {/* Due Date Badge */}
            {dueDate && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium border ${
                  isOverdue
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/30 font-semibold'
                    : isDueToday
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/30 font-semibold'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
                title={isOverdue ? 'En retard !' : isDueToday ? "Aujourd'hui" : `Échéance: ${dueDate}`}
              >
                {isOverdue ? (
                  <AlertCircle className="w-3 h-3 text-rose-400" />
                ) : (
                  <Calendar className="w-3 h-3 text-slate-400" />
                )}
                <span>
                  {isDueToday ? "Aujourd'hui" : isOverdue ? `En retard (${formattedDueDate})` : formattedDueDate}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            id={`todo-edit-${id}`}
            onClick={() => onEdit(todo)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
            title="Modifier la tâche"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            id={`todo-delete-${id}`}
            onClick={() => onDelete(todo)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
            title="Supprimer la tâche"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
