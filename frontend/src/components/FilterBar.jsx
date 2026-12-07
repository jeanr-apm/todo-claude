import React from 'react';
import { Search, X, Filter, Trash2, ArrowUpDown } from 'lucide-react';

export const CATEGORIES = [
  { id: 'all', label: 'Toutes les catégories', icon: '📂' },
  { id: 'work', label: 'Travail', icon: '💼', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  { id: 'personal', label: 'Personnel', icon: '👤', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  { id: 'shopping', label: 'Courses', icon: '🛒', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  { id: 'health', label: 'Santé & Sport', icon: '🏃', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
  { id: 'finance', label: 'Finances', icon: '💰', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  { id: 'other', label: 'Autre', icon: '📌', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' }
];

export const PRIORITIES = [
  { id: 'all', label: 'Toutes priorités' },
  { id: 'high', label: 'Haute', color: 'text-rose-400' },
  { id: 'medium', label: 'Moyenne', color: 'text-amber-400' },
  { id: 'low', label: 'Basse', color: 'text-blue-400' }
];

export const DUE_FILTERS = [
  { id: 'all', label: 'Toutes échéances' },
  { id: 'overdue', label: 'En retard' },
  { id: 'today', label: "Aujourd'hui" },
  { id: 'week', label: '7 prochains jours' },
  { id: 'none', label: 'Sans échéance' }
];

export const SORT_OPTIONS = [
  { id: 'default', label: 'Plus récentes' },
  { id: 'priority', label: 'Priorité' },
  { id: 'dueDate', label: 'Échéance' },
  { id: 'title', label: 'Titre (A→Z)' }
];

const selectClassName =
  'bg-slate-900 border border-slate-800 text-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer';

export default function FilterBar({
  filters,
  onFilterChange,
  completedCount,
  onClearCompleted
}) {
  return (
    <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-4">
      {/* Top row: Search input + Clear Completed Button */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            id="search-tasks-input"
            type="text"
            placeholder="Rechercher par titre ou mot-clé..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            className="w-full pl-10 pr-9 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ ...filters, search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5"
              title="Effacer la recherche"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {completedCount > 0 && (
          <button
            id="btn-clear-completed"
            onClick={onClearCompleted}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all active:scale-95 whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Purger terminées ({completedCount})</span>
          </button>
        )}
      </div>

      {/* Bottom row: Status Tabs, Category & Priority Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
        {/* Status segment pills */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
          {[
            { id: 'all', label: 'Toutes' },
            { id: 'active', label: 'À faire' },
            { id: 'completed', label: 'Terminées' }
          ].map((tab) => (
            <button
              key={tab.id}
              id={`filter-status-${tab.id}`}
              onClick={() => onFilterChange({ ...filters, status: tab.id })}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                filters.status === tab.id
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dropdowns */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Category Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <select
              id="filter-category-select"
              value={filters.category}
              onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
              className={selectClassName}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-slate-900 text-slate-100">
                  {cat.icon} {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <select
              id="filter-priority-select"
              value={filters.priority}
              onChange={(e) => onFilterChange({ ...filters, priority: e.target.value })}
              className={selectClassName}
            >
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100">
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Due Date Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <select
              id="filter-due-select"
              aria-label="Filtrer par échéance"
              value={filters.due}
              onChange={(e) => onFilterChange({ ...filters, due: e.target.value })}
              className={selectClassName}
            >
              {DUE_FILTERS.map((d) => (
                <option key={d.id} value={d.id} className="bg-slate-900 text-slate-100">
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <select
              id="sort-select"
              aria-label="Trier les tâches"
              value={filters.sort}
              onChange={(e) => onFilterChange({ ...filters, sort: e.target.value })}
              className={selectClassName}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id} className="bg-slate-900 text-slate-100">
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
