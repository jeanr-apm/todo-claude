import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, Layers } from 'lucide-react';

export default function TodoStats({ stats }) {
  const {
    total = 0,
    completed = 0,
    pending = 0,
    overdue = 0,
    completionRate = 0
  } = stats || {};

  return (
    <div className="space-y-4">
      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Tasks */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800/80 hover:border-slate-700/80 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Total des Tâches</span>
            <div className="p-2 rounded-xl bg-slate-800/80 text-indigo-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {total}
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800/80 hover:border-slate-700/80 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">À Faire</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-amber-400">
            {pending}
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800/80 hover:border-slate-700/80 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Terminées</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-emerald-400">
              {completed}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              ({completionRate}%)
            </span>
          </div>
        </div>

        {/* Overdue Tasks */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800/80 hover:border-slate-700/80 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">En Retard</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-rose-400">
            {overdue}
          </div>
        </div>
      </div>

      {/* Progress Bar Container */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800/80">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-300 font-medium flex items-center gap-1.5">
            Progression globale
          </span>
          <span className="font-semibold text-indigo-400">{completionRate}% terminé</span>
        </div>
        <div className="w-full h-2.5 bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 rounded-full transition-all duration-700 ease-out shadow-[0_0_12px_rgba(99,102,241,0.5)]"
            style={{ width: `${Math.max(completionRate, total === 0 ? 0 : 3)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
