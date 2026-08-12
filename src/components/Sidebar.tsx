import React, { useState } from 'react';
import { LayoutGrid, Calendar, BarChart2, Archive, Trash2, Plus, PanelLeftClose, PanelLeft } from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onNewTask: () => void;
  activeCount: number;
  archiveCount: number;
  trashCount: number;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  onHoverChange?: (hovered: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onNewTask,
  activeCount,
  archiveCount,
  trashCount,
  isCollapsed,
  setIsCollapsed,
  onHoverChange,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHoverChange?.(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHoverChange?.(false);
  };

  // Expanded if cursor is over sidebar OR if manually expanded via button on smaller/medium screens
  const isExpanded = isHovered || !isCollapsed;

  return (
    <>
      {/* Desktop / Tablet Side Navigation */}
      <aside
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`hidden md:flex bg-slate-900 text-slate-300 left-0 top-0 h-full ${
          isExpanded ? 'w-64 shadow-2xl' : 'w-16'
        } border-r border-slate-800 flex-col py-6 z-40 fixed transition-all duration-300 ease-in-out overflow-hidden`}
      >
        {/* Brand Header & Toggle */}
        <div className={`px-4 mb-6 flex items-center ${isExpanded ? 'justify-between' : 'justify-center flex-col gap-3'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-lg bg-indigo-500 text-white font-bold flex items-center justify-center text-xl shadow-md shrink-0">
              T
            </div>
            {isExpanded && (
              <div className="overflow-hidden transition-all duration-200 whitespace-nowrap">
                <h1 className="text-lg font-bold text-white tracking-tight leading-none">
                  TaskBoard
                </h1>
                <p className="text-[10px] text-slate-400 mt-0.5 font-medium tracking-wider uppercase">
                  Workspace
                </p>
              </div>
            )}
          </div>

          {/* Toggle Button: Hidden on large screens (hover only), visible on smaller/medium screens (md to lg) */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors shrink-0"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        {/* New Task Button */}
        <div className="px-3 mb-6">
          <button
            onClick={onNewTask}
            className={`w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-semibold text-sm transition-all flex items-center justify-center shadow-sm ${
              isExpanded ? 'px-4 gap-2' : 'px-0'
            }`}
            title="Add Task"
          >
            <Plus size={18} className="shrink-0" />
            {isExpanded && <span className="whitespace-nowrap">Add Task</span>}
          </button>
        </div>

        {/* Navigation Items */}
        <ul className="flex-1 px-2 space-y-1.5 overflow-x-hidden">
          <li>
            <button
              onClick={() => setActiveTab('board')}
              className={`w-full flex items-center ${
                isExpanded ? 'justify-between px-3 py-2.5' : 'justify-center p-2.5'
              } rounded-lg text-sm font-medium transition-all ${
                activeTab === 'board'
                  ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
              title="Board"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <LayoutGrid size={20} className="shrink-0" />
                {isExpanded && <span className="whitespace-nowrap">Board</span>}
              </div>
              {isExpanded && (
                <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-400 font-bold shrink-0">
                  {activeCount}
                </span>
              )}
            </button>
          </li>

          <li>
            <button
              onClick={() => setActiveTab('planner')}
              className={`w-full flex items-center ${
                isExpanded ? 'justify-between px-3 py-2.5' : 'justify-center p-2.5'
              } rounded-lg text-sm font-medium transition-all ${
                activeTab === 'planner'
                  ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
              title="Daily Planner"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <Calendar size={20} className="shrink-0" />
                {isExpanded && <span className="whitespace-nowrap">Planner</span>}
              </div>
            </button>
          </li>

          <li>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center ${
                isExpanded ? 'justify-between px-3 py-2.5' : 'justify-center p-2.5'
              } rounded-lg text-sm font-medium transition-all ${
                activeTab === 'analytics'
                  ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
              title="Analytics"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <BarChart2 size={20} className="shrink-0" />
                {isExpanded && <span className="whitespace-nowrap">Analytics</span>}
              </div>
            </button>
          </li>
        </ul>

        {/* Archive & Trash Footer Links */}
        <div className="px-2 mt-auto pt-4 border-t border-slate-800 overflow-x-hidden">
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => setActiveTab('archive')}
                className={`w-full flex items-center ${
                  isExpanded ? 'justify-between px-3 py-2' : 'justify-center p-2.5'
                } rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'archive'
                    ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
                title="Archive"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <Archive size={18} className="shrink-0" />
                  {isExpanded && <span className="whitespace-nowrap">Archive</span>}
                </div>
                {isExpanded && archiveCount > 0 && (
                  <span className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 shrink-0">
                    {archiveCount}
                  </span>
                )}
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('trash')}
                className={`w-full flex items-center ${
                  isExpanded ? 'justify-between px-3 py-2' : 'justify-center p-2.5'
                } rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'trash'
                    ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
                title="Trash"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <Trash2 size={18} className="shrink-0" />
                  {isExpanded && <span className="whitespace-nowrap">Trash</span>}
                </div>
                {isExpanded && trashCount > 0 && (
                  <span className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 shrink-0">
                    {trashCount}
                  </span>
                )}
              </button>
            </li>
          </ul>
        </div>
      </aside>

      {/* Bottom Mobile Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 h-16 z-50 grid grid-cols-5 items-center px-1 shadow-lg">
        <button
          onClick={() => setActiveTab('board')}
          className={`flex flex-col items-center justify-center py-1 w-full ${
            activeTab === 'board' ? 'text-indigo-400 font-bold border-t-2 border-indigo-500' : 'text-slate-400'
          }`}
        >
          <LayoutGrid size={18} />
          <span className="text-[10px] mt-0.5">Board</span>
        </button>

        <button
          onClick={() => setActiveTab('planner')}
          className={`flex flex-col items-center justify-center py-1 w-full ${
            activeTab === 'planner' ? 'text-indigo-400 font-bold border-t-2 border-indigo-500' : 'text-slate-400'
          }`}
        >
          <Calendar size={18} />
          <span className="text-[10px] mt-0.5">Planner</span>
        </button>

        <div className="flex items-center justify-center w-full">
          <button
            onClick={onNewTask}
            className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-lg -mt-6 border-4 border-slate-900 transition-transform"
            title="New Task"
          >
            <Plus size={22} className="stroke-[2.5]" />
          </button>
        </div>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex flex-col items-center justify-center py-1 w-full ${
            activeTab === 'analytics' ? 'text-indigo-400 font-bold border-t-2 border-indigo-500' : 'text-slate-400'
          }`}
        >
          <BarChart2 size={18} />
          <span className="text-[10px] mt-0.5">Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('archive')}
          className={`flex flex-col items-center justify-center py-1 w-full ${
            activeTab === 'archive' ? 'text-indigo-400 font-bold border-t-2 border-indigo-500' : 'text-slate-400'
          }`}
        >
          <Archive size={18} />
          <span className="text-[10px] mt-0.5">Archive</span>
        </button>
      </nav>
    </>
  );
};
