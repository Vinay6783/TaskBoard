import React, { useState } from 'react';
import { LayoutGrid, Calendar, BarChart2, Archive, Trash2, Plus, Folder, ChevronRight, Layers } from 'lucide-react';
import { ActiveTab, Board } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onNewTask: () => void;
  onAddWorkspace?: () => void;
  boards?: Board[];
  currentBoardId?: string;
  onSelectBoard?: (boardId: string) => void;
  onDeleteBoard?: (boardId: string) => void;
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
  onAddWorkspace,
  boards = [],
  currentBoardId,
  onSelectBoard,
  onDeleteBoard,
  activeCount,
  archiveCount,
  trashCount,
  isCollapsed,
  setIsCollapsed,
  onHoverChange,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isWorkspacesOpen, setIsWorkspacesOpen] = useState(true);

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
        {/* Brand Header */}
        <div className="px-3 mb-6 flex items-center justify-start h-10">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-xl shadow-md shrink-0">
              T
            </div>
            {isExpanded && (
              <div className="overflow-hidden transition-all duration-200 whitespace-nowrap">
                <h1 className="text-base font-bold text-white tracking-tight leading-none">
                  TaskBoard
                </h1>
                <p className="text-[10px] text-slate-400 mt-1 font-medium tracking-wider uppercase leading-none">
                  Workspaces Hub
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Add Workspace Action */}
        <div className="px-3 mb-4">
          <button
            onClick={onAddWorkspace}
            className={`w-full bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white py-2 rounded-xl font-semibold text-xs transition-all flex items-center justify-center shadow-sm ${
              isExpanded ? 'px-3 gap-2' : 'px-0 py-2.5'
            }`}
            title="Add Workspace"
          >
            <Plus size={16} className="shrink-0" />
            {isExpanded && <span className="whitespace-nowrap">Add Workspace</span>}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 px-2 space-y-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
          {/* Workspaces Section */}
          <div>
            <button
              onClick={() => {
                setActiveTab('board');
                setIsWorkspacesOpen(!isWorkspacesOpen);
              }}
              className={`w-full flex items-center ${
                isExpanded ? 'justify-between px-3 py-2' : 'justify-center p-2.5'
              } rounded-lg text-sm font-medium transition-all ${
                activeTab === 'board'
                  ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
              title="Workspaces"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <LayoutGrid size={18} className="shrink-0 text-indigo-400" />
                {isExpanded && <span className="whitespace-nowrap font-bold text-slate-200">Workspaces</span>}
              </div>
              {isExpanded && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded-full text-indigo-300 font-semibold shrink-0">
                    {boards.length}
                  </span>
                  <ChevronRight
                    size={14}
                    className={`text-slate-400 transition-transform duration-200 ${
                      isWorkspacesOpen ? 'rotate-90' : ''
                    }`}
                  />
                </div>
              )}
            </button>

            {/* Nested Workspaces List */}
            {isExpanded && isWorkspacesOpen && (
              <div className="ml-3 pl-2.5 my-1 border-l border-slate-800/80 space-y-1">
                {boards.map((b) => {
                  const isActive = activeTab === 'board' && currentBoardId === b.id;
                  const stagesCount = b.stages?.length || b.columns?.length || 4;
                  return (
                    <div
                      key={b.id}
                      className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600/20 text-indigo-300 font-semibold border-l-2 border-indigo-500'
                          : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                      }`}
                      onClick={() => {
                        onSelectBoard?.(b.id);
                        setActiveTab('board');
                      }}
                    >
                      <div className="flex items-center gap-2 overflow-hidden pr-1">
                        <Folder size={14} className={isActive ? 'text-indigo-400 shrink-0' : 'text-slate-500 shrink-0'} />
                        <span className="truncate max-w-[120px]" title={b.title}>
                          {b.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-[10px] text-slate-500 font-mono">
                          {stagesCount}s
                        </span>
                        {boards.length > 1 && onDeleteBoard && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Delete workspace "${b.title}"?`)) {
                                onDeleteBoard(b.id);
                              }
                            }}
                            className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-500 hover:text-rose-400 transition-opacity"
                            title="Delete workspace"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2 my-1 border-t border-slate-800/60" />

          {/* Planner */}
          <button
            onClick={() => setActiveTab('planner')}
            className={`w-full flex items-center ${
              isExpanded ? 'justify-between px-3 py-2' : 'justify-center p-2.5'
            } rounded-lg text-sm font-medium transition-all ${
              activeTab === 'planner'
                ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
            title="Daily Planner"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <Calendar size={18} className="shrink-0" />
              {isExpanded && <span className="whitespace-nowrap">Planner</span>}
            </div>
          </button>

          {/* Analytics */}
          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center ${
              isExpanded ? 'justify-between px-3 py-2' : 'justify-center p-2.5'
            } rounded-lg text-sm font-medium transition-all ${
              activeTab === 'analytics'
                ? 'bg-indigo-500/10 text-indigo-400 font-semibold'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
            title="Analytics"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <BarChart2 size={18} className="shrink-0" />
              {isExpanded && <span className="whitespace-nowrap">Analytics</span>}
            </div>
          </button>
        </div>

        {/* Archive & Trash Footer Links */}
        <div className="px-2 mt-auto pt-3 border-t border-slate-800 overflow-x-hidden">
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
          <span className="text-[10px] mt-0.5">Workspaces</span>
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

