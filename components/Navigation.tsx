import React from 'react';
import { LayoutDashboard, PenTool, ShieldCheck, BrainCircuit, Rocket } from 'lucide-react';
import { ViewState } from '../types';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'OUTLINER', label: 'Strategy Engine', icon: BrainCircuit, color: 'text-blue-400' },
    { id: 'WRITER', label: 'Narrative Architect', icon: PenTool, color: 'text-purple-400' },
    { id: 'COMPLIANCE', label: 'Compliance Officer', icon: ShieldCheck, color: 'text-emerald-400' },
    { id: 'DASHBOARD', label: 'Budget Builder', icon: LayoutDashboard, color: 'text-amber-400' },
  ];

  return (
    <nav className="w-64 bg-zinc-900 border-r border-zinc-800 h-screen flex flex-col">
      <div className="p-6 flex items-center gap-3 border-b border-zinc-800">
        <Rocket className="w-8 h-8 text-indigo-500" />
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">GrantMind.ai</h1>
          <p className="text-xs text-zinc-500">Proposal Architect</p>
        </div>
      </div>
      
      <div className="flex-1 py-6 space-y-2 px-4">
        {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id as ViewState)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  isActive 
                    ? 'bg-zinc-800 text-white shadow-lg shadow-black/20' 
                    : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? item.color : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
        })}
      </div>

      <div className="p-6 border-t border-zinc-800">
        <div className="bg-zinc-800/50 rounded-lg p-3 text-xs text-zinc-500">
          <p className="font-semibold text-zinc-400 mb-1">System Status</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Gemini 2.0 Active
          </div>
        </div>
      </div>
    </nav>
  );
};