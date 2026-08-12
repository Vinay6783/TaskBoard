import React from 'react';
import { Settings, HelpCircle, Search, Plus } from 'lucide-react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onNewTask: () => void;
  taskCount: number;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onOpenSettings,
  onOpenHelp,
  onNewTask,
  taskCount,
  isCollapsed,
  setIsCollapsed,
}) => {
  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden flex justify-between items-center w-full px-4 h-16 z-30 bg-white border-b border-slate-200 sticky top-0 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 text-white font-bold flex items-center justify-center text-base shadow-xs">
            T
          </div>
          <div>
            <span className="text-base font-bold text-slate-900 tracking-tight block leading-tight">
              TaskBoard
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
            title="Settings"
          >
            <Settings size={18} />
          </button>
          <button
            onClick={onOpenHelp}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
            title="Help"
          >
            <HelpCircle size={18} />
          </button>
          <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center font-bold text-xs text-slate-700">
            AM
          </div>
        </div>
      </header>

      {/* Desktop Top Bar */}
      <header
        className={`hidden md:flex justify-between items-center px-8 h-16 z-20 bg-white border-b border-slate-200 fixed top-0 ${
          isCollapsed ? 'left-16' : 'left-64'
        } right-0 transition-all duration-300 ease-in-out shadow-xs`}
      >
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              TaskBoard 
            </h1>
            <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-xs font-medium rounded uppercase tracking-wider border border-slate-200">
              Private
            </span>
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded border border-indigo-100">
              {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick Search Input */}
          <div className="relative w-56 lg:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search tasks, tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-800 placeholder-slate-400 transition-colors"
            />
          </div>

          <button
            onClick={onNewTask}
            className="bg-indigo-600 text-white px-3.5 py-2 rounded-lg text-xs font-semibold shadow-xs hover:bg-indigo-700 transition-colors flex items-center gap-1.5"
          >
            <Plus size={15} />
            <span>Add Task</span>
          </button>

          <div className="h-5 w-px bg-slate-200 mx-1"></div>

          <button
            onClick={onOpenSettings}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
            title="Settings"
          >
            <Settings size={18} />
          </button>

          <button
            onClick={onOpenHelp}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
            title="Guide"
          >
            <HelpCircle size={18} />
          </button>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-xs">
              AM
            </div>
            <div className="text-xs hidden xl:block">
              <div className="font-semibold text-slate-900 leading-none">Alex Morgan</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Product Lead</div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};
