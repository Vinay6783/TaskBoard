import React from 'react';
import { X, BookOpen, LayoutGrid, Calendar, BarChart2, CheckCircle2 } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#181919]/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#ffffff] w-full max-w-lg rounded-lg ink-border paper-shadow flex flex-col overflow-hidden max-h-[85vh]">
        <div className="flex justify-between items-center p-5 border-b border-[#c4c7c7]/30 bg-[#faf9f5]">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-[#181919]" />
            <h3 className="text-xl font-serif font-semibold text-[#181919]">
              TaskBoard Methodology
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[#e9e8e4] text-[#747878] hover:text-[#181919]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-[#1b1c1a] leading-relaxed">
          {/* Section 1 */}
          <div className="space-y-2">
            <h4 className="font-serif font-semibold text-base text-[#181919] flex items-center gap-2">
              <LayoutGrid size={16} className="text-[#5c614d]" /> 1. Visual Kanban Board
            </h4>
            <p className="text-xs text-[#444748]">
              Move task slips between Backlog, Pending, In Progress, and Done stages. Assign priority (Urgent, High, Medium, Low), due dates, and checklist subtasks to maintain clarity.
            </p>
          </div>

          {/* Section 2 */}
          <div className="space-y-2">
            <h4 className="font-serif font-semibold text-base text-[#181919] flex items-center gap-2">
              <Calendar size={16} className="text-[#5c614d]" /> 2. Daily Planner & Time Slots
            </h4>
            <p className="text-xs text-[#444748]">
              Replace paper notebook time-blocking by assigning pending tasks to hourly slots (08:00 AM to 05:00 PM). Use the integrated 25-minute Pomodoro timer for focused deep work sprints.
            </p>
          </div>

          {/* Section 3 */}
          <div className="space-y-2">
            <h4 className="font-serif font-semibold text-base text-[#181919] flex items-center gap-2">
              <BarChart2 size={16} className="text-[#5c614d]" /> 3. Consistency Analytics
            </h4>
            <p className="text-xs text-[#444748]">
              Track your 30-day consistency score (based on completed vs planned blocks), consecutive day streak momentum, completion trend chart, and focus distribution breakdown.
            </p>
          </div>

          {/* Section 4 */}
          <div className="p-3 bg-[#f4f4f0] rounded ink-border text-xs text-[#444748] space-y-1">
            <div className="font-semibold text-[#181919]">Tactile Journalism Philosophy</div>
            <div>
              Designed with EB Garamond serif typography and paper-tone contrast to eliminate digital fatigue and encourage mindful execution.
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#faf9f5] border-t border-[#c4c7c7]/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#2d2d2d] text-white text-xs font-semibold rounded hover:bg-[#181919]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
