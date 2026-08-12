import React from 'react';
import { LayoutGrid, Calendar, BarChart2, Archive, Trash2, Plus, PanelLeftClose, PanelLeft, ChevronRight } from 'lucide-react';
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
}) => {
  return (
    <>
      {/* Desktop Side Navigation */}
      <aside
        className={`hidden md:flex bg-slate-900 text-slate-300 left-0 top-0 h-full ${
          isCollapsed ? 'w-16' : 'w-64'
        } border-r border-slate-800 flex-col py-6 z-40 fixed transition-all duration-300 ease-in-out`}
      >
        {/* Brand Header & Toggle */}
        <div className={`px-4 mb-6 flex items-center ${isCollapsed ? 'justify-center flex-col gap-3' : 'justify-between'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500 text-white font-bold flex items-center justify-center text-xl shadow-md shrink-0">
              T
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden transition-all duration-200">
                <h1 className="text-lg font-bold text-white tracking-tight leading-none">
                  TaskBoard
                </h1>
                <p className="text-[10px] text-slate-400 mt-0.5 font-medium tracking-wider uppercase">
                  Marketing Web
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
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
              isCollapsed ? 'px-0' : 'px-4 gap-2'
            }`}
            title="Add Task"
          >
            <Plus size={18} />
            {!isCollapsed && <span>Add Task</span>}
          </button>
        </div>

        {/* Navigation Items */}
        <ul className="flex-1 px-2 space-y-1.5">
          <li>
            <button
              onClick={() => setActiveTab('board')}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
              } rounded-lg text-sm font-medium transition-all ${
                activeTab === 'board'
                  ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
              title="Board"
            >
              <div className="flex items-center gap-3">
                <LayoutGrid size={20} />
                {!isCollapsed && <span>Board</span>}
              </div>
              {!isCollapsed && (
                <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-400 font-bold">
                  {activeCount}
                </span>
              )}
            </button>
          </li>

          <li>
            <button
              onClick={() => setActiveTab('planner')}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
              } rounded-lg text-sm font-medium transition-all ${
                activeTab === 'planner'
                  ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
              title="Daily Planner"
            >
              <div className="flex items-center gap-3">
                <Calendar size={20} />
                {!isCollapsed && <span>Planner</span>}
              </div>
            </button>
          </li>

          <li>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
              } rounded-lg text-sm font-medium transition-all ${
                activeTab === 'analytics'
                  ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
              title="Analytics"
            >
              <div className="flex items-center gap-3">
                <BarChart2 size={20} />
                {!isCollapsed && <span>Analytics</span>}
              </div>
            </button>
          </li>
        </ul>

        {/* Archive & Trash Footer Links */}
        <div className="px-2 mt-auto pt-4 border-t border-slate-800">
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => setActiveTab('archive')}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2'
                } rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'archive'
                    ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
                title="Archive"
              >
                <div className="flex items-center gap-3">
                  <Archive size={18} />
                  {!isCollapsed && <span>Archive</span>}
                </div>
                {!isCollapsed && archiveCount > 0 && (
                  <span className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
                    {archiveCount}
                  </span>
                )}
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('trash')}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2'
                } rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'trash'
                    ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
                title="Trash"
              >
                <div className="flex items-center gap-3">
                  <Trash2 size={18} />
                  {!isCollapsed && <span>Trash</span>}
                </div>
                {!isCollapsed && trashCount > 0 && (
                  <span className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
                    {trashCount}
                  </span>
                )}
              </button>
            </li>
          </ul>
        </div>
      </aside>

      {/* Bottom Mobile Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 h-16 z-50 flex justify-around items-center px-2 shadow-lg">
        <button
          onClick={() => setActiveTab('board')}
          className={`flex flex-col items-center justify-center py-1 px-3 ${
            activeTab === 'board' ? 'text-indigo-400 font-bold border-t-2 border-indigo-500' : 'text-slate-400'
          }`}
        >
          <LayoutGrid size={18} />
          <span className="text-[10px] mt-1">Board</span>
        </button>

        <button
          onClick={() => setActiveTab('planner')}
          className={`flex flex-col items-center justify-center py-1 px-3 ${
            activeTab === 'planner' ? 'text-indigo-400 font-bold border-t-2 border-indigo-500' : 'text-slate-400'
          }`}
        >
          <Calendar size={18} />
          <span className="text-[10px] mt-1">Planner</span>
        </button>

        <button
          onClick={onNewTask}
          className="bg-indigo-600 text-white p-2.5 rounded-full -mt-5 shadow-md border-2 border-slate-900"
          title="New Task"
        >
          <Plus size={20} />
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex flex-col items-center justify-center py-1 px-3 ${
            activeTab === 'analytics' ? 'text-indigo-400 font-bold border-t-2 border-indigo-500' : 'text-slate-400'
          }`}
        >
          <BarChart2 size={18} />
          <span className="text-[10px] mt-1">Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('archive')}
          className={`flex flex-col items-center justify-center py-1 px-3 ${
            activeTab === 'archive' ? 'text-indigo-400 font-bold border-t-2 border-indigo-500' : 'text-slate-400'
          }`}
        >
          <Archive size={18} />
          <span className="text-[10px] mt-1">Archive</span>
        </button>
      </nav>
    </>
  );
};
