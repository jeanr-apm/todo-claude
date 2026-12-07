import React from 'react';
import { CheckSquare, Plus, RefreshCw, Server, Sparkles } from 'lucide-react';

export default function Navbar({ onOpenNewTask, onRefresh, isLoading, serverStatus }) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/20">
            <CheckSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                Liste des tâches
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Fullstack
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">React • Tailwind CSS • Backend Express</p>
          </div>
        </div>

        {/* Status and Action Buttons */}
        <div className="flex items-center gap-3">
          {/* Server status indicator */}
          <div 
            id="server-status-indicator" 
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-900 border border-slate-800 text-slate-300"
            title={serverStatus === 'online' ? 'Connecté au serveur backend' : 'Connexion au backend impossible'}
          >
            <span className={`w-2 h-2 rounded-full ${serverStatus === 'online' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-rose-500 animate-ping'}`} />
            <span className="hidden md:inline">API</span>
            <span className="capitalize">{serverStatus === 'online' ? 'En ligne' : 'Déconnecté'}</span>
          </div>

          {/* Refresh button */}
          <button
            id="btn-refresh"
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-800 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            title="Actualiser les données"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          {/* Add Task Button */}
          <button
            id="btn-add-task-header"
            onClick={onOpenNewTask}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white font-medium text-sm shadow-md shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 hover:shadow-indigo-500/50"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Nouvelle Tâche</span>
          </button>
        </div>
      </div>
    </header>
  );
}
