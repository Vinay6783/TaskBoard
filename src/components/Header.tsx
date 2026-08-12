import React from 'react';
import { Settings, HelpCircle, Search, Calendar, LayoutGrid, BarChart2 } from 'lucide-react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  taskCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onOpenSettings,
  onOpenHelp,
  taskCount,
}) => {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'board':
        return 'Kanban Board';
      case 'planner':
        return 'Daily Planner';
      case 'analytics':
        return 'Consistency Analytics';
      case 'archive':
        return 'Archived Tasks';
      case 'trash':
        return 'Trash';
      default:
        return 'TaskBoard';
    }
  };

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden flex justify-between items-center w-full px-4 h-16 z-30 bg-[#faf9f5] border-b border-[#c4c7c7]/30 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-[#181919] text-[#faf9f5] font-serif font-bold flex items-center justify-center text-lg">
            T
          </div>
          <div>
            <span className="text-xl font-serif font-medium text-[#181919] tracking-tight">
              TaskBoard
            </span>
            <span className="text-[10px] text-[#444748] block -mt-1 font-sans">
              Analog Intent
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSettings}
            className="p-1.5 rounded hover:bg-[#e9e8e4] text-[#444748] hover:text-[#181919] transition-colors"
            title="Settings"
          >
            <Settings size={18} />
          </button>
          <button
            onClick={onOpenHelp}
            className="p-1.5 rounded hover:bg-[#e9e8e4] text-[#444748] hover:text-[#181919] transition-colors"
            title="Help & Guide"
          >
            <HelpCircle size={18} />
          </button>
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
            alt="User avatar"
            className="w-8 h-8 rounded-full object-cover ink-border"
          />
        </div>
      </header>

      {/* Desktop Top Bar */}
      <header className="hidden md:flex justify-between items-center px-8 h-20 z-20 bg-[#faf9f5] border-b border-[#c4c7c7]/30 fixed top-0 left-64 right-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-serif font-medium text-[#181919] tracking-tight">
              TaskBoard
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-[#efeeea] text-[#444748] ink-border font-sans font-medium">
              {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
            </span>
          </div>

          {/* Quick Search */}
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#747878]" size={15} />
            <input
              type="text"
              placeholder="Search tasks, tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f4f4f0] text-sm pl-8 pr-3 py-1.5 rounded border border-[#c4c7c7]/50 focus:outline-none focus:border-[#181919] text-[#1b1c1a] placeholder-[#747878] transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onOpenSettings}
            className="p-2 rounded hover:bg-[#e9e8e4] text-[#444748] hover:text-[#181919] transition-colors flex items-center gap-1.5 text-xs font-medium"
            title="Settings & Data"
          >
            <Settings size={18} />
            <span className="hidden lg:inline">Settings</span>
          </button>
          <button
            onClick={onOpenHelp}
            className="p-2 rounded hover:bg-[#e9e8e4] text-[#444748] hover:text-[#181919] transition-colors flex items-center gap-1.5 text-xs font-medium"
            title="Methodology Guide"
          >
            <HelpCircle size={18} />
            <span className="hidden lg:inline">Guide</span>
          </button>
          <div className="h-4 w-px bg-[#c4c7c7]/40"></div>
          <div className="flex items-center gap-2.5">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt="User avatar"
              className="w-8 h-8 rounded-full object-cover ink-border"
            />
            <div className="text-xs hidden xl:block">
              <div className="font-semibold text-[#181919]">Alex Morgan</div>
              <div className="text-[10px] text-[#444748]">Analog Intent</div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};
