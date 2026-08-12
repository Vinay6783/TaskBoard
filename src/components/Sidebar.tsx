import React from 'react';
import { LayoutGrid, Calendar, BarChart2, Archive, Trash2, Plus } from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onNewTask: () => void;
  activeCount: number;
  archiveCount: number;
  trashCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onNewTask,
  activeCount,
  archiveCount,
  trashCount,
}) => {
  return (
    <>
      {/* Desktop Side Navigation */}
      <nav className="hidden md:flex bg-[#f4f4f0] left-0 top-0 h-full w-64 border-r border-[#c4c7c7]/30 flex-col py-8 z-40 fixed">
        {/* Brand Header */}
        <div className="px-6 mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-[#181919] text-[#faf9f5] font-serif font-bold flex items-center justify-center text-xl ink-border paper-shadow">
            T
          </div>
          <div>
            <h1 className="text-2xl font-serif font-medium text-[#181919] leading-none">
              TaskBoard
            </h1>
            <p className="text-xs font-sans text-[#444748] mt-1 font-medium tracking-wider uppercase">
              Analog Intent
            </p>
          </div>
        </div>

        {/* New Task Button */}
        <div className="px-4 mb-6">
          <button
            onClick={onNewTask}
            className="w-full bg-[#2d2d2d] text-[#ffffff] py-2.5 px-4 rounded font-semibold text-sm hover:bg-[#181919] active:scale-[0.99] transition-all flex items-center justify-center gap-2 paper-shadow"
          >
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>

        {/* Navigation Items */}
        <ul className="flex-1 px-3 space-y-1">
          <li>
            <button
              onClick={() => setActiveTab('board')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-sm font-medium transition-all ${
                activeTab === 'board'
                  ? 'text-[#181919] border-r-2 border-[#181919] bg-[#e3e2df]/60 font-semibold'
                  : 'text-[#444748] hover:bg-[#e9e8e4] hover:text-[#181919]'
              }`}
            >
              <div className="flex items-center gap-3">
                <LayoutGrid size={18} />
                <span>Board</span>
              </div>
              <span className="text-xs bg-[#efeeea] px-1.5 py-0.5 rounded-full text-[#444748]">
                {activeCount}
              </span>
            </button>
          </li>

          <li>
            <button
              onClick={() => setActiveTab('planner')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-sm font-medium transition-all ${
                activeTab === 'planner'
                  ? 'text-[#181919] border-r-2 border-[#181919] bg-[#e3e2df]/60 font-semibold'
                  : 'text-[#444748] hover:bg-[#e9e8e4] hover:text-[#181919]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Calendar size={18} />
                <span>Planner</span>
              </div>
            </button>
          </li>

          <li>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-sm font-medium transition-all ${
                activeTab === 'analytics'
                  ? 'text-[#181919] border-r-2 border-[#181919] bg-[#e3e2df]/60 font-semibold'
                  : 'text-[#444748] hover:bg-[#e9e8e4] hover:text-[#181919]'
              }`}
            >
              <div className="flex items-center gap-3">
                <BarChart2 size={18} />
                <span>Analytics</span>
              </div>
            </button>
          </li>
        </ul>

        {/* Archive & Trash Footer Links */}
        <div className="px-3 mt-auto pt-6 border-t border-[#c4c7c7]/30 mx-3">
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => setActiveTab('archive')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm font-medium transition-all ${
                  activeTab === 'archive'
                    ? 'text-[#181919] bg-[#e3e2df]/60 font-semibold'
                    : 'text-[#444748] hover:bg-[#e9e8e4] hover:text-[#181919]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Archive size={18} />
                  <span>Archive</span>
                </div>
                {archiveCount > 0 && (
                  <span className="text-xs bg-[#efeeea] px-1.5 py-0.5 rounded text-[#444748]">
                    {archiveCount}
                  </span>
                )}
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('trash')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm font-medium transition-all ${
                  activeTab === 'trash'
                    ? 'text-[#181919] bg-[#e3e2df]/60 font-semibold'
                    : 'text-[#444748] hover:bg-[#e9e8e4] hover:text-[#181919]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Trash2 size={18} />
                  <span>Trash</span>
                </div>
                {trashCount > 0 && (
                  <span className="text-xs bg-[#efeeea] px-1.5 py-0.5 rounded text-[#444748]">
                    {trashCount}
                  </span>
                )}
              </button>
            </li>
          </ul>
        </div>
      </nav>

      {/* Bottom Mobile Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-[#f4f4f0] border-t border-[#c4c7c7]/30 h-16 z-50 flex justify-around items-center px-2 shadow-lg">
        <button
          onClick={() => setActiveTab('board')}
          className={`flex flex-col items-center justify-center py-1 px-3 ${
            activeTab === 'board' ? 'text-[#181919] font-bold border-t-2 border-[#181919]' : 'text-[#444748]'
          }`}
        >
          <LayoutGrid size={18} />
          <span className="text-[10px] mt-1 font-sans">Board</span>
        </button>

        <button
          onClick={() => setActiveTab('planner')}
          className={`flex flex-col items-center justify-center py-1 px-3 ${
            activeTab === 'planner' ? 'text-[#181919] font-bold border-t-2 border-[#181919]' : 'text-[#444748]'
          }`}
        >
          <Calendar size={18} />
          <span className="text-[10px] mt-1 font-sans">Planner</span>
        </button>

        <button
          onClick={onNewTask}
          className="bg-[#2d2d2d] text-white p-2.5 rounded-full -mt-5 shadow-md border-2 border-[#faf9f5]"
          title="New Task"
        >
          <Plus size={20} />
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex flex-col items-center justify-center py-1 px-3 ${
            activeTab === 'analytics' ? 'text-[#181919] font-bold border-t-2 border-[#181919]' : 'text-[#444748]'
          }`}
        >
          <BarChart2 size={18} />
          <span className="text-[10px] mt-1 font-sans">Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('archive')}
          className={`flex flex-col items-center justify-center py-1 px-3 ${
            activeTab === 'archive' ? 'text-[#181919] font-bold border-t-2 border-[#181919]' : 'text-[#444748]'
          }`}
        >
          <Archive size={18} />
          <span className="text-[10px] mt-1 font-sans">Archive</span>
        </button>
      </nav>
    </>
  );
};
