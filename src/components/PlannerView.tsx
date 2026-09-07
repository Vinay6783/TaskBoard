import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  X,
  Timer,
  Check,
  Edit3,
  GripHorizontal,
  Sparkles,
  History,
  CalendarDays,
  ListTodo,
  Filter,
  Layers,
  Columns3,
  Search,
  CheckSquare,
} from 'lucide-react';
import { Task, DailySchedule, TimeSlot, Board, Column, Stage } from '../types';

export type CalendarViewMode = 'day' | 'week' | 'month' | 'year';

interface PlannerViewProps {
  selectedDate: string; // YYYY-MM-DD
  onDateChange: (newDate: string) => void;
  schedule: DailySchedule;
  schedulesMap?: Record<string, DailySchedule>;
  tasks: Task[];
  boards?: Board[];
  currentBoardId?: string;
  columns?: Column[];
  onUpdateSlot: (dateStr: string, updatedSlot: TimeSlot) => void;
  onSaveSlot?: (dateStr: string, slot: TimeSlot) => void;
  onAssignTaskToSlot: (dateStr: string, slotId: string, taskId: string) => void;
  onClearSlot: (dateStr: string, slotId: string) => void;
  onCustomTitleSlot?: (dateStr: string, slotId: string, customTitle: string, category?: string) => void;
  onAddSlot?: (dateStr: string, timeStr: string, customTitle?: string, category?: string) => void;
  onDeleteSlot?: (dateStr: string, slotId: string) => void;
  onEditSlotTime?: (dateStr: string, slotId: string, newTimeLabel: string) => void;
  onResetDay?: (dateStr: string) => void;
  onOpenTaskModal: (task?: Task) => void;
}

// 60 pixels per hour = 1 px per minute, 30 px for 30 minutes
const HOUR_HEIGHT = 60;
const HOURS_COUNT = 24; // 00:00 to 24:00

// Helper functions for time parsing and formatting
function parseTimeToMinutes(timeStr?: string): number {
  if (!timeStr) return 540; // 9:00 AM default
  const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 540;
  let hrs = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const ampm = match[3]?.toUpperCase();
  if (ampm === 'PM' && hrs < 12) hrs += 12;
  if (ampm === 'AM' && hrs === 12) hrs = 0;
  return hrs * 60 + mins;
}

function minutesToTimeStr(mins: number): string {
  const normalized = ((mins % 1440) + 1440) % 1440;
  let hrs = Math.floor(normalized / 60);
  const m = normalized % 60;
  const ampm = hrs >= 12 ? 'PM' : 'AM';
  hrs = hrs % 12;
  if (hrs === 0) hrs = 12;
  return `${hrs.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${ampm}`;
}

function minutesToDisplayRange(startMins: number, endMins: number): string {
  const dur = Math.max(15, endMins - startMins);
  const startStr = minutesToTimeStr(startMins);
  const endStr = minutesToTimeStr(endMins);
  const durText = dur >= 60 ? `${(dur / 60).toFixed(dur % 60 === 0 ? 0 : 1)}h` : `${dur}m`;
  return `${startStr} - ${endStr} (${durText})`;
}

// Normalize any slot (even if old schema)
function normalizeSlot(slot: TimeSlot): TimeSlot & {
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  startTime: string;
  endTime: string;
} {
  let start = slot.startMinutes;
  let end = slot.endMinutes;
  let dur = slot.durationMinutes;

  if (start === undefined) {
    start = parseTimeToMinutes(slot.startTime || slot.time);
  }
  if (dur === undefined) {
    if (end !== undefined) {
      dur = Math.max(15, end - start);
    } else {
      // Default duration is 30 mins
      dur = 30;
    }
  }
  if (end === undefined) {
    end = start + dur;
  }

  const startTimeStr = slot.startTime || minutesToTimeStr(start);
  const endTimeStr = slot.endTime || minutesToTimeStr(end);
  const timeLabel = minutesToDisplayRange(start, end);

  return {
    ...slot,
    startMinutes: start,
    endMinutes: end,
    durationMinutes: dur,
    startTime: startTimeStr,
    endTime: endTimeStr,
    time: timeLabel,
  };
}

// Category Google-Calendar style color mapping
const CATEGORY_STYLES: Record<string, { bg: string; border: string; text: string; lightBg: string }> = {
  'Deep Work': {
    bg: 'bg-[#1a73e8]',
    border: 'border-[#1557b0]',
    text: 'text-white',
    lightBg: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  'Meeting': {
    bg: 'bg-[#8e24aa]',
    border: 'border-[#7b1fa2]',
    text: 'text-white',
    lightBg: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  'Planning': {
    bg: 'bg-[#0b8043]',
    border: 'border-[#096937]',
    text: 'text-white',
    lightBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  'Admin & Ops': {
    bg: 'bg-[#e37400]',
    border: 'border-[#b05a00]',
    text: 'text-white',
    lightBg: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  'Break & Reset': {
    bg: 'bg-[#d93025]',
    border: 'border-[#b3261e]',
    text: 'text-white',
    lightBg: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

function getCategoryStyle(category?: string) {
  if (category && CATEGORY_STYLES[category]) {
    return CATEGORY_STYLES[category];
  }
  return {
    bg: 'bg-[#1a73e8]',
    border: 'border-[#1557b0]',
    text: 'text-white',
    lightBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  };
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  selectedDate,
  onDateChange,
  schedule,
  schedulesMap = {},
  tasks,
  boards = [],
  currentBoardId,
  columns = [],
  onUpdateSlot,
  onSaveSlot,
  onAssignTaskToSlot,
  onClearSlot,
  onAddSlot,
  onDeleteSlot,
  onResetDay,
  onOpenTaskModal,
}) => {
  // Calendar view mode: 'day' | 'week' | 'month' | 'year'
  const [viewMode, setViewMode] = useState<CalendarViewMode>('day');

  // Filters for the Tasks drawer
  const [selectedBoardFilter, setSelectedBoardFilter] = useState<string>('all');
  const [selectedStageFilter, setSelectedStageFilter] = useState<string>('all');
  const [taskSearchQuery, setTaskSearchQuery] = useState<string>('');

  // Active slot for Focus Timer (Pomodoro 25 min)
  const [activeSlotIdForTimer, setActiveSlotIdForTimer] = useState<string | null>(null);
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Edit / Details Modal state for a clicked time block
  const [selectedSlotForEdit, setSelectedSlotForEdit] = useState<{
    dateStr: string;
    slot: ReturnType<typeof normalizeSlot>;
  } | null>(null);

  // Form states for the modal
  const [editTitle, setEditTitle] = useState<string>('');
  const [editCategory, setEditCategory] = useState<string>('Deep Work');
  const [editStartMinutes, setEditStartMinutes] = useState<number>(540);
  const [editEndMinutes, setEditEndMinutes] = useState<number>(570);
  const [editTaskId, setEditTaskId] = useState<string>('');

  // Sidebar backlog visibility
  const [showBacklog, setShowBacklog] = useState<boolean>(true);

  // Interactive Resizing state (pulling the block down)
  const [resizingInfo, setResizingInfo] = useState<{
    slotId: string;
    dateStr: string;
    startMinutes: number;
    initialEndMinutes: number;
    initialClientY: number;
    currentEndMinutes: number;
  } | null>(null);

  // Scroll container ref for auto-scrolling to 8:00 AM on initial load
  const timeGridContainerRef = useRef<HTMLDivElement | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const isToday = selectedDate === todayStr;

  // Auto-scroll to 8:00 AM on mount
  useEffect(() => {
    if (timeGridContainerRef.current) {
      // 8:00 AM is 8 * 60 = 480 minutes -> 480px - 40px buffer
      timeGridContainerRef.current.scrollTop = 440;
    }
  }, [viewMode]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      if (activeSlotIdForTimer) {
        const slot = schedule.slots.find((s) => s.id === activeSlotIdForTimer);
        if (slot) {
          onUpdateSlot(selectedDate, { ...slot, completed: true });
        }
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds, activeSlotIdForTimer, schedule.slots, onUpdateSlot, selectedDate]);

  // Window pointer listeners for smooth block drag-resizing
  useEffect(() => {
    if (!resizingInfo) return;

    const handlePointerMove = (e: PointerEvent) => {
      const deltaY = e.clientY - resizingInfo.initialClientY;
      // snap to 15-minute increments
      const deltaMinutes = Math.round(deltaY / (HOUR_HEIGHT / 60) / 15) * 15;
      const minEnd = resizingInfo.startMinutes + 15;
      const newEnd = Math.max(minEnd, Math.min(1440, resizingInfo.initialEndMinutes + deltaMinutes));

      setResizingInfo((prev) => (prev ? { ...prev, currentEndMinutes: newEnd } : null));
    };

    const handlePointerUp = () => {
      if (resizingInfo) {
        const { dateStr, slotId, startMinutes, currentEndMinutes } = resizingInfo;
        const targetSched = schedulesMap[dateStr] || schedule;
        const targetSlot = targetSched.slots.find((s) => s.id === slotId);
        if (targetSlot) {
          const duration = currentEndMinutes - startMinutes;
          const updatedSlot: TimeSlot = {
            ...targetSlot,
            startMinutes,
            endMinutes: currentEndMinutes,
            durationMinutes: duration,
            startTime: minutesToTimeStr(startMinutes),
            endTime: minutesToTimeStr(currentEndMinutes),
            time: minutesToDisplayRange(startMinutes, currentEndMinutes),
          };

          if (onSaveSlot) {
            onSaveSlot(dateStr, updatedSlot);
          } else {
            onUpdateSlot(dateStr, updatedSlot);
          }
        }
      }
      setResizingInfo(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [resizingInfo, schedule, schedulesMap, onSaveSlot, onUpdateSlot]);

  // Helper to open edit modal
  const handleOpenEditModal = (dateStr: string, rawSlot: TimeSlot) => {
    const norm = normalizeSlot(rawSlot);
    setSelectedSlotForEdit({ dateStr, slot: norm });
    setEditTitle(norm.customTitle || (norm.taskId ? tasks.find((t) => t.id === norm.taskId)?.title || '' : ''));
    setEditCategory(norm.category || 'Deep Work');
    setEditStartMinutes(norm.startMinutes);
    setEditEndMinutes(norm.endMinutes);
    setEditTaskId(norm.taskId || '');
  };

  // Helper to save from modal
  const handleSaveModalSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlotForEdit) return;
    const { dateStr, slot } = selectedSlotForEdit;

    const safeEnd = Math.max(editStartMinutes + 15, editEndMinutes);
    const duration = safeEnd - editStartMinutes;

    const updatedSlot: TimeSlot = {
      ...slot,
      customTitle: editTitle.trim() || undefined,
      category: editCategory,
      taskId: editTaskId || undefined,
      startMinutes: editStartMinutes,
      endMinutes: safeEnd,
      durationMinutes: duration,
      startTime: minutesToTimeStr(editStartMinutes),
      endTime: minutesToTimeStr(safeEnd),
      time: minutesToDisplayRange(editStartMinutes, safeEnd),
    };

    if (onSaveSlot) {
      onSaveSlot(dateStr, updatedSlot);
    } else {
      onUpdateSlot(dateStr, updatedSlot);
    }

    setSelectedSlotForEdit(null);
  };

  // Helper to create a new 30-minute block on click in a time column
  const handleCreateBlockAtTime = (dateStr: string, clickedMinutes: number) => {
    // Snap to nearest 30 mins
    const startMins = Math.floor(clickedMinutes / 30) * 30;
    const endMins = Math.min(1440, startMins + 30); // Default 30 min duration
    const duration = endMins - startMins;

    const newSlot: TimeSlot = {
      id: `slot_${dateStr}_${Date.now()}`,
      time: minutesToDisplayRange(startMins, endMins),
      startTime: minutesToTimeStr(startMins),
      endTime: minutesToTimeStr(endMins),
      startMinutes: startMins,
      endMinutes: endMins,
      durationMinutes: duration,
      customTitle: 'Focus Session',
      category: 'Deep Work',
      completed: false,
    };

    if (onSaveSlot) {
      onSaveSlot(dateStr, newSlot);
    } else if (onAddSlot) {
      onAddSlot(dateStr, newSlot.time, newSlot.customTitle, newSlot.category);
    }

    // Immediately open editor for quick customization
    handleOpenEditModal(dateStr, newSlot);
  };

  // Date Navigation Helpers
  const parseDateParts = (dStr: string) => {
    const parts = dStr.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  };

  const handlePrev = () => {
    const d = parseDateParts(selectedDate);
    if (viewMode === 'day') {
      d.setDate(d.getDate() - 1);
    } else if (viewMode === 'week') {
      d.setDate(d.getDate() - 7);
    } else if (viewMode === 'month') {
      d.setMonth(d.getMonth() - 1);
    } else if (viewMode === 'year') {
      d.setFullYear(d.getFullYear() - 1);
    }
    onDateChange(d.toISOString().split('T')[0]);
  };

  const handleNext = () => {
    const d = parseDateParts(selectedDate);
    if (viewMode === 'day') {
      d.setDate(d.getDate() + 1);
    } else if (viewMode === 'week') {
      d.setDate(d.getDate() + 7);
    } else if (viewMode === 'month') {
      d.setMonth(d.getMonth() + 1);
    } else if (viewMode === 'year') {
      d.setFullYear(d.getFullYear() + 1);
    }
    onDateChange(d.toISOString().split('T')[0]);
  };

  const handleJumpToday = () => {
    onDateChange(todayStr);
  };

  // Header Title generation
  const activeDateObj = parseDateParts(selectedDate);
  const formattedHeaderTitle = (() => {
    if (viewMode === 'day') {
      return activeDateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    }
    if (viewMode === 'week') {
      // Find start of week (Sunday)
      const dayOfWeek = activeDateObj.getDay();
      const sunday = new Date(activeDateObj);
      sunday.setDate(activeDateObj.getDate() - dayOfWeek);
      const saturday = new Date(sunday);
      saturday.setDate(sunday.getDate() + 6);

      const startMonth = sunday.toLocaleDateString('en-US', { month: 'short' });
      const endMonth = saturday.toLocaleDateString('en-US', { month: 'short' });
      const year = saturday.getFullYear();

      if (startMonth === endMonth) {
        return `${startMonth} ${sunday.getDate()} – ${saturday.getDate()}, ${year}`;
      }
      return `${startMonth} ${sunday.getDate()} – ${endMonth} ${saturday.getDate()}, ${year}`;
    }
    if (viewMode === 'month') {
      return activeDateObj.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
    }
    if (viewMode === 'year') {
      return `${activeDateObj.getFullYear()}`;
    }
    return selectedDate;
  })();

  // Week View Days Calculation (Sunday to Saturday)
  const weekDays = (() => {
    const days: { dateStr: string; dayName: string; dayNum: number; isToday: boolean; isSelected: boolean }[] = [];
    const dayOfWeek = activeDateObj.getDay();
    const sunday = new Date(activeDateObj);
    sunday.setDate(activeDateObj.getDate() - dayOfWeek);

    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      const dStr = d.toISOString().split('T')[0];
      days.push({
        dateStr: dStr,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        isToday: dStr === todayStr,
        isSelected: dStr === selectedDate,
      });
    }
    return days;
  })();

  // Month View Days Calculation
  const monthDays = (() => {
    const year = activeDateObj.getFullYear();
    const month = activeDateObj.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days: { dateStr: string; dayNum: number; inCurrentMonth: boolean; isToday: boolean; isSelected: boolean }[] = [];

    // Preceding days from previous month to fill first week
    const startDayOfWeek = firstDay.getDay(); // 0 is Sunday
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      const dStr = d.toISOString().split('T')[0];
      days.push({
        dateStr: dStr,
        dayNum: d.getDate(),
        inCurrentMonth: false,
        isToday: dStr === todayStr,
        isSelected: dStr === selectedDate,
      });
    }

    // Days in current month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const d = new Date(year, month, i);
      const dStr = d.toISOString().split('T')[0];
      days.push({
        dateStr: dStr,
        dayNum: i,
        inCurrentMonth: true,
        isToday: dStr === todayStr,
        isSelected: dStr === selectedDate,
      });
    }

    // Trailing days from next month to fill grid (multiple of 7)
    const totalSlots = Math.ceil(days.length / 7) * 7;
    const remaining = totalSlots - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      const dStr = d.toISOString().split('T')[0];
      days.push({
        dateStr: dStr,
        dayNum: i,
        inCurrentMonth: false,
        isToday: dStr === todayStr,
        isSelected: dStr === selectedDate,
      });
    }

    return days;
  })();

  // Available Stages/Columns based on selected board
  const activeBoard = boards.find((b) => b.id === (selectedBoardFilter === 'all' ? (currentBoardId || boards[0]?.id) : selectedBoardFilter));
  const availableStages: Column[] = selectedBoardFilter === 'all'
    ? (columns.length > 0 ? columns : (activeBoard?.stages || activeBoard?.columns || []))
    : (activeBoard?.stages || activeBoard?.columns || []);

  // Filtered Tasks for the Tasks drawer based on board, stage, and search
  const filteredTasks = tasks.filter((t) => {
    if (t.archived || t.trashed) return false;
    
    // Filter by stage
    if (selectedStageFilter !== 'all') {
      if (t.columnId !== selectedStageFilter) return false;
    }
    
    // Filter by board (if board filter is not 'all', match stages belonging to that board)
    if (selectedBoardFilter !== 'all') {
      const boardStages = activeBoard?.stages || activeBoard?.columns || [];
      const boardStageIds = new Set(boardStages.map((s) => s.id));
      if (!boardStageIds.has(t.columnId)) {
        return false;
      }
    }
    
    // Filter by search query
    if (taskSearchQuery.trim()) {
      const q = taskSearchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchCat = t.category.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      if (!matchTitle && !matchCat && !matchDesc) return false;
    }

    return true;
  });

  // Keep unscheduledTasks as alias or filtered list for header count
  const unscheduledTasks = filteredTasks;

  // Current day slots
  const activeDaySchedule = schedulesMap[selectedDate] || schedule;
  const normalizedActiveSlots = activeDaySchedule.slots.map(normalizeSlot);

  // Completion metrics
  const completedCount = normalizedActiveSlots.filter((s) => s.completed).length;
  const totalCount = normalizedActiveSlots.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4 pb-12 animate-in fade-in duration-150">
      {/* ========================================================================= */}
      {/* GOOGLE CALENDAR STYLE HEADER BAR */}
      {/* ========================================================================= */}
      <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Left: Today, Arrows, Date Range Display */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleJumpToday}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs active:scale-95"
          >
            Today
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600 transition-colors"
              title="Previous"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600 transition-colors"
              title="Next"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <h2 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight ml-1">
            {formattedHeaderTitle}
          </h2>

          {/* Date Picker Input */}
          <div className="relative flex items-center ml-1">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="opacity-0 absolute inset-0 w-8 cursor-pointer"
              title="Pick a specific date"
            />
            <div className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer pointer-events-none">
              <CalendarDays size={18} />
            </div>
          </div>
        </div>

        {/* Right: Quick "+ Create", View Switcher (Day/Week/Month/Year), Backlog Toggle */}
        <div className="flex items-center gap-2.5">
          {/* Quick Create Button */}
          <button
            onClick={() => handleCreateBlockAtTime(selectedDate, 540)} // 9:00 AM default
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-xs active:scale-95"
            title="Create a 30-minute block"
          >
            <Plus size={15} />
            <span>Create</span>
          </button>

          {/* View Switcher: Day | Week | Month | Year */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            {(['day', 'week', 'month', 'year'] as CalendarViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize transition-all ${
                  viewMode === mode
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Toggle Tasks Drawer */}
          <button
            onClick={() => setShowBacklog(!showBacklog)}
            className={`p-2 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              showBacklog
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            title="Toggle Tasks Drawer"
          >
            <ListTodo size={16} />
            <span className="hidden sm:inline">Tasks</span>
            <span className="text-[10px] bg-indigo-200/80 text-indigo-900 px-1.5 py-0.2 rounded-full font-bold">
              {unscheduledTasks.length}
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ACTIVE POMODORO FOCUS TIMER (IF ACTIVE) */}
      {/* ========================================================================= */}
      {activeSlotIdForTimer && (
        <div className="bg-[#181919] text-[#faf9f5] rounded-xl p-4 shadow-md flex flex-wrap items-center justify-between gap-4 border border-slate-800 animate-in slide-in-from-top-2 duration-150">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#2d2d2d] flex items-center justify-center font-mono font-bold text-lg text-[#e0e5cc] border border-[#e0e5cc]/30">
              {Math.floor(timerSeconds / 60)
                .toString()
                .padStart(2, '0')}
              :{(timerSeconds % 60).toString().padStart(2, '0')}
            </div>
            <div>
              <div className="text-[10px] font-bold text-[#e0e5cc] uppercase tracking-wider">
                Focus Session (25m)
              </div>
              <div className="font-semibold text-sm text-white">
                {schedule.slots.find((s) => s.id === activeSlotIdForTimer)?.customTitle || 'Current Focus Block'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className="px-3 py-1.5 rounded-lg bg-[#e0e5cc] text-[#191d0e] text-xs font-bold hover:bg-[#c4c9b1] transition-colors flex items-center gap-1"
            >
              {isTimerRunning ? <Pause size={13} /> : <Play size={13} />}
              <span>{isTimerRunning ? 'Pause' : 'Resume'}</span>
            </button>
            <button
              onClick={() => {
                setIsTimerRunning(false);
                setTimerSeconds(25 * 60);
              }}
              className="p-1.5 rounded-lg bg-[#2d2d2d] text-[#e3e2df] hover:text-white"
              title="Reset timer"
            >
              <RotateCcw size={14} />
            </button>
            <button
              onClick={() => {
                const slot = schedule.slots.find((s) => s.id === activeSlotIdForTimer);
                if (slot) onUpdateSlot(selectedDate, { ...slot, completed: true });
                setActiveSlotIdForTimer(null);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#5c614d] text-white text-xs font-semibold hover:bg-[#444937]"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MAIN CONTENT AREA: CALENDAR VIEW + OPTIONAL BACKLOG */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Calendar Core (Occupies 8 or 12 Cols depending on Backlog toggle) */}
        <div className={showBacklog ? 'lg:col-span-8' : 'lg:col-span-12'}>
          {/* ----------------------------------------------------------------------- */}
          {/* 1. DAY VIEW: Google Calendar Hourly Grid with pull-down resize */}
          {/* ----------------------------------------------------------------------- */}
          {viewMode === 'day' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              {/* Day Header Info */}
              <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                    {activeDateObj.getDate()}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      {activeDateObj.toLocaleDateString('en-US', { weekday: 'long' })}
                    </span>
                    <p className="text-[11px] text-slate-500">
                      {completionPercentage}% completed ({completedCount}/{totalCount} scheduled blocks)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-medium italic hidden sm:inline">
                    Click any hour slot to add a 30m block. Pull bottom edge down to resize!
                  </span>
                  {onResetDay && (
                    <button
                      onClick={() => {
                        if (confirm(`Clear and reset all blocks for ${selectedDate}?`)) {
                          onResetDay(selectedDate);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition-colors"
                      title="Reset day blocks"
                    >
                      <RotateCcw size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Time Grid Container */}
              <div
                ref={timeGridContainerRef}
                className="overflow-y-auto max-h-[700px] relative select-none custom-scrollbar"
                style={{ height: '700px' }}
              >
                <div
                  className="relative grid grid-cols-[64px_1fr]"
                  style={{ height: `${HOURS_COUNT * HOUR_HEIGHT}px` }}
                >
                  {/* Left Column: Hour Gutters */}
                  <div className="border-r border-slate-200/80 bg-slate-50/40 text-[11px] font-mono font-medium text-slate-400">
                    {Array.from({ length: HOURS_COUNT }).map((_, hour) => {
                      const displayHour = hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`;
                      return (
                        <div
                          key={hour}
                          className="h-[60px] relative text-right pr-2 pt-0.5"
                          style={{ height: `${HOUR_HEIGHT}px` }}
                        >
                          <span className="-translate-y-2.5 inline-block">{displayHour}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column: Interactive Schedule Grid */}
                  <div className="relative bg-white">
                    {/* Hour and 30-min horizontal guidelines */}
                    {Array.from({ length: HOURS_COUNT }).map((_, hour) => (
                      <div
                        key={hour}
                        className="w-full border-b border-slate-200/80 flex flex-col justify-end"
                        style={{ height: `${HOUR_HEIGHT}px` }}
                      >
                        {/* 30-minute subtle dashed divider */}
                        <div
                          className="w-full border-b border-dashed border-slate-100 h-1/2 cursor-pointer hover:bg-indigo-50/40 transition-colors"
                          onClick={() => handleCreateBlockAtTime(selectedDate, hour * 60)}
                          title={`Click to add 30m block at ${hour === 0 ? '12:00 AM' : hour <= 12 ? `${hour}:00 AM` : `${hour - 12}:00 PM`}`}
                        />
                        <div
                          className="w-full h-1/2 cursor-pointer hover:bg-indigo-50/40 transition-colors"
                          onClick={() => handleCreateBlockAtTime(selectedDate, hour * 60 + 30)}
                          title={`Click to add 30m block at ${hour === 0 ? '12:30 AM' : hour <= 12 ? `${hour}:30 AM` : `${hour - 12}:30 PM`}`}
                        />
                      </div>
                    ))}

                    {/* Red Current Time Line if viewing Today */}
                    {isToday && (() => {
                      const now = new Date();
                      const currentMins = now.getHours() * 60 + now.getMinutes();
                      const currentTop = currentMins * (HOUR_HEIGHT / 60);
                      return (
                        <div
                          className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
                          style={{ top: `${currentTop}px` }}
                        >
                          <div className="w-2.5 h-2.5 rounded-full bg-rose-500 -ml-1.5 ring-2 ring-white" />
                          <div className="w-full border-b-2 border-rose-500" />
                        </div>
                      );
                    })()}

                    {/* Rendered Time Blocks */}
                    {normalizedActiveSlots.map((slot) => {
                      const isResizingThis = resizingInfo?.slotId === slot.id;
                      const activeEndMins = isResizingThis ? resizingInfo.currentEndMinutes : slot.endMinutes;
                      const activeDuration = Math.max(15, activeEndMins - slot.startMinutes);

                      const topPx = slot.startMinutes * (HOUR_HEIGHT / 60);
                      const heightPx = Math.max(26, activeDuration * (HOUR_HEIGHT / 60));

                      const assignedTask = slot.taskId ? tasks.find((t) => t.id === slot.taskId) : null;
                      const catStyle = getCategoryStyle(slot.category);

                      return (
                        <div
                          key={slot.id}
                          className={`absolute left-2 right-4 rounded-xl shadow-xs border transition-shadow overflow-hidden group cursor-pointer ${
                            catStyle.bg
                          } ${catStyle.border} ${catStyle.text} ${
                            slot.completed ? 'opacity-65 line-through' : ''
                          }`}
                          style={{
                            top: `${topPx}px`,
                            height: `${heightPx}px`,
                            zIndex: isResizingThis ? 30 : 10,
                          }}
                          onClick={() => handleOpenEditModal(selectedDate, slot)}
                        >
                          {/* Top row: Checkbox, Title & Category, Duration */}
                          <div className="px-2.5 py-1.5 flex items-start justify-between gap-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onUpdateSlot(selectedDate, { ...slot, completed: !slot.completed });
                                }}
                                className="text-white/80 hover:text-white shrink-0 hover:scale-110 transition-transform"
                                title={slot.completed ? 'Mark incomplete' : 'Mark complete'}
                              >
                                {slot.completed ? (
                                  <CheckCircle2 size={16} className="text-white fill-white/20" />
                                ) : (
                                  <Circle size={16} className="text-white/70" />
                                )}
                              </button>

                              <div className="min-w-0">
                                <div className="font-bold text-xs truncate leading-tight">
                                  {assignedTask?.title || slot.customTitle || 'Focus Session'}
                                </div>
                                <div className="text-[10px] text-white/80 font-mono flex items-center gap-1.5 mt-0.5">
                                  <span>
                                    {minutesToTimeStr(slot.startMinutes)} – {minutesToTimeStr(activeEndMins)}
                                  </span>
                                  <span>({activeDuration}m)</span>
                                </div>
                              </div>
                            </div>

                            {/* Quick Action Icons */}
                            <div
                              className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0 transition-opacity"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                onClick={() => {
                                  setActiveSlotIdForTimer(slot.id);
                                  setTimerSeconds(25 * 60);
                                  setIsTimerRunning(true);
                                }}
                                className="p-1 hover:bg-white/20 rounded-md text-white transition-colors"
                                title="Start 25m Focus Session"
                              >
                                <Timer size={13} />
                              </button>
                              <button
                                onClick={() => handleOpenEditModal(selectedDate, slot)}
                                className="p-1 hover:bg-white/20 rounded-md text-white transition-colors"
                                title="Edit end time and details"
                              >
                                <Edit3 size={13} />
                              </button>
                              {onDeleteSlot && (
                                <button
                                  onClick={() => onDeleteSlot(selectedDate, slot.id)}
                                  className="p-1 hover:bg-rose-600/80 rounded-md text-white transition-colors"
                                  title="Delete block"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* PULL DOWN RESIZE HANDLE AT THE BOTTOM */}
                          <div
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              (e.target as HTMLElement).setPointerCapture(e.pointerId);
                              setResizingInfo({
                                slotId: slot.id,
                                dateStr: selectedDate,
                                startMinutes: slot.startMinutes,
                                initialEndMinutes: slot.endMinutes,
                                initialClientY: e.clientY,
                                currentEndMinutes: slot.endMinutes,
                              });
                            }}
                            className="absolute bottom-0 left-0 right-0 h-3.5 bg-black/10 hover:bg-black/25 cursor-ns-resize flex items-center justify-center text-white/70 transition-colors"
                            title="Drag down to extend end time"
                          >
                            <GripHorizontal size={12} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* 2. WEEK VIEW: Google Calendar 7-Day Columns with click & pull-down */}
          {/* ----------------------------------------------------------------------- */}
          {viewMode === 'week' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              {/* Day Headers Row */}
              <div className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-slate-200 bg-slate-50/70">
                <div className="p-2 border-r border-slate-200" />
                {weekDays.map((wd) => (
                  <div
                    key={wd.dateStr}
                    onClick={() => {
                      onDateChange(wd.dateStr);
                      setViewMode('day');
                    }}
                    className={`py-2 px-1 text-center border-r border-slate-200 cursor-pointer hover:bg-indigo-50/40 transition-colors ${
                      wd.isSelected ? 'bg-indigo-50/60' : ''
                    }`}
                  >
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {wd.dayName}
                    </div>
                    <div
                      className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center text-xs font-bold mt-0.5 ${
                        wd.isToday
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : wd.isSelected
                          ? 'bg-slate-200 text-slate-900'
                          : 'text-slate-800'
                      }`}
                    >
                      {wd.dayNum}
                    </div>
                  </div>
                ))}
              </div>

              {/* Scrollable Week Grid */}
              <div
                ref={timeGridContainerRef}
                className="overflow-y-auto max-h-[650px] relative select-none custom-scrollbar"
                style={{ height: '650px' }}
              >
                <div
                  className="grid grid-cols-[56px_repeat(7,1fr)] relative"
                  style={{ height: `${HOURS_COUNT * HOUR_HEIGHT}px` }}
                >
                  {/* Left Column: Hours */}
                  <div className="border-r border-slate-200 bg-slate-50/40 text-[10px] font-mono text-slate-400">
                    {Array.from({ length: HOURS_COUNT }).map((_, hour) => (
                      <div
                        key={hour}
                        className="relative text-right pr-1 pt-0.5"
                        style={{ height: `${HOUR_HEIGHT}px` }}
                      >
                        <span className="-translate-y-2 inline-block">
                          {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* 7 Columns for Each Weekday */}
                  {weekDays.map((wd) => {
                    const daySched = schedulesMap[wd.dateStr] || (wd.dateStr === selectedDate ? schedule : { date: wd.dateStr, slots: [] });
                    const slots = daySched.slots.map(normalizeSlot);

                    return (
                      <div
                        key={wd.dateStr}
                        className={`relative border-r border-slate-200/80 ${
                          wd.isToday ? 'bg-blue-50/10' : 'bg-white'
                        }`}
                      >
                        {/* Hour background lines & click triggers */}
                        {Array.from({ length: HOURS_COUNT }).map((_, hour) => (
                          <div
                            key={hour}
                            className="w-full border-b border-slate-100 flex flex-col justify-end"
                            style={{ height: `${HOUR_HEIGHT}px` }}
                          >
                            <div
                              className="w-full h-1/2 border-b border-slate-50 hover:bg-indigo-50/40 cursor-pointer"
                              onClick={() => handleCreateBlockAtTime(wd.dateStr, hour * 60)}
                            />
                            <div
                              className="w-full h-1/2 hover:bg-indigo-50/40 cursor-pointer"
                              onClick={() => handleCreateBlockAtTime(wd.dateStr, hour * 60 + 30)}
                            />
                          </div>
                        ))}

                        {/* Slots for this day */}
                        {slots.map((slot) => {
                          const isResizingThis = resizingInfo?.slotId === slot.id;
                          const activeEndMins = isResizingThis ? resizingInfo.currentEndMinutes : slot.endMinutes;
                          const activeDuration = Math.max(15, activeEndMins - slot.startMinutes);

                          const topPx = slot.startMinutes * (HOUR_HEIGHT / 60);
                          const heightPx = Math.max(24, activeDuration * (HOUR_HEIGHT / 60));
                          const catStyle = getCategoryStyle(slot.category);

                          return (
                            <div
                              key={slot.id}
                              className={`absolute left-0.5 right-0.5 rounded-lg shadow-2xs border overflow-hidden p-1 cursor-pointer transition-shadow ${
                                catStyle.bg
                              } ${catStyle.border} ${catStyle.text} ${
                                slot.completed ? 'opacity-65 line-through' : ''
                              }`}
                              style={{
                                top: `${topPx}px`,
                                height: `${heightPx}px`,
                                zIndex: isResizingThis ? 30 : 10,
                              }}
                              onClick={() => handleOpenEditModal(wd.dateStr, slot)}
                            >
                              <div className="font-bold text-[10px] truncate leading-tight">
                                {slot.customTitle || (slot.taskId ? tasks.find((t) => t.id === slot.taskId)?.title : 'Focus')}
                              </div>
                              <div className="text-[9px] text-white/80 font-mono truncate">
                                {minutesToTimeStr(slot.startMinutes)}
                              </div>

                              {/* Pull down handle */}
                              <div
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  (e.target as HTMLElement).setPointerCapture(e.pointerId);
                                  setResizingInfo({
                                    slotId: slot.id,
                                    dateStr: wd.dateStr,
                                    startMinutes: slot.startMinutes,
                                    initialEndMinutes: slot.endMinutes,
                                    initialClientY: e.clientY,
                                    currentEndMinutes: slot.endMinutes,
                                  });
                                }}
                                className="absolute bottom-0 left-0 right-0 h-2.5 bg-black/15 hover:bg-black/30 cursor-ns-resize flex items-center justify-center"
                                title="Drag down to resize"
                              />
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* 3. MONTH VIEW: Google Calendar 7x5/6 Grid */}
          {/* ----------------------------------------------------------------------- */}
          {viewMode === 'month' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              {/* Weekday labels */}
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center py-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
                <span>Sun</span>
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
              </div>

              {/* Month day grid */}
              <div className="grid grid-cols-7 border-collapse">
                {monthDays.map((md, idx) => {
                  const daySched = schedulesMap[md.dateStr] || (md.dateStr === selectedDate ? schedule : { date: md.dateStr, slots: [] });
                  const slots = daySched.slots.map(normalizeSlot);

                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        onDateChange(md.dateStr);
                        setViewMode('day');
                      }}
                      className={`min-h-[110px] p-1.5 border-b border-r border-slate-200/80 transition-colors flex flex-col justify-between cursor-pointer group ${
                        !md.inCurrentMonth
                          ? 'bg-slate-50/50 text-slate-400'
                          : md.isSelected
                          ? 'bg-indigo-50/30'
                          : 'bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            md.isToday
                              ? 'bg-indigo-600 text-white shadow-2xs'
                              : md.inCurrentMonth
                              ? 'text-slate-800'
                              : 'text-slate-400'
                          }`}
                        >
                          {md.dayNum}
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCreateBlockAtTime(md.dateStr, 540);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-indigo-600 rounded-md transition-opacity"
                          title="Add block"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      {/* Chips of scheduled slots */}
                      <div className="space-y-1 mt-1 flex-1 overflow-hidden">
                        {slots.slice(0, 3).map((s) => {
                          const catStyle = getCategoryStyle(s.category);
                          return (
                            <div
                              key={s.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEditModal(md.dateStr, s);
                              }}
                              className={`text-[10px] px-1.5 py-0.5 rounded font-semibold truncate border ${
                                catStyle.bg
                              } ${catStyle.text} ${catStyle.border} ${
                                s.completed ? 'opacity-60 line-through' : ''
                              }`}
                            >
                              {s.startTime?.split(' ')[0]} {s.customTitle || (s.taskId ? tasks.find((t) => t.id === s.taskId)?.title : 'Block')}
                            </div>
                          );
                        })}
                        {slots.length > 3 && (
                          <div className="text-[9px] font-bold text-slate-500 pl-1">
                            +{slots.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* 4. YEAR VIEW: 12-Month Calendar Overview */}
          {/* ----------------------------------------------------------------------- */}
          {viewMode === 'year' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.from({ length: 12 }).map((_, mIdx) => {
                  const y = activeDateObj.getFullYear();
                  const first = new Date(y, mIdx, 1);
                  const last = new Date(y, mIdx + 1, 0);
                  const monthName = first.toLocaleDateString('en-US', { month: 'long' });
                  const startDay = first.getDay();

                  return (
                    <div
                      key={mIdx}
                      className="p-3 bg-slate-50/50 rounded-xl border border-slate-200/80 hover:border-indigo-300 transition-colors"
                    >
                      <h4 className="font-bold text-xs text-slate-900 mb-2">{monthName}</h4>
                      <div className="grid grid-cols-7 text-[10px] text-slate-400 font-bold text-center mb-1">
                        <span>S</span>
                        <span>M</span>
                        <span>T</span>
                        <span>W</span>
                        <span>T</span>
                        <span>F</span>
                        <span>S</span>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-[10px] text-center">
                        {Array.from({ length: startDay }).map((_, i) => (
                          <div key={`empty-${i}`} />
                        ))}
                        {Array.from({ length: last.getDate() }).map((_, dIdx) => {
                          const dayNum = dIdx + 1;
                          const dStr = `${y}-${(mIdx + 1).toString().padStart(2, '0')}-${dayNum
                            .toString()
                            .padStart(2, '0')}`;
                          const isCurToday = dStr === todayStr;
                          const hasSlots = (schedulesMap[dStr]?.slots.length || 0) > 0;

                          return (
                            <button
                              key={dayNum}
                              onClick={() => {
                                onDateChange(dStr);
                                setViewMode('day');
                              }}
                              className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center font-medium transition-all ${
                                isCurToday
                                  ? 'bg-indigo-600 text-white font-bold'
                                  : hasSlots
                                  ? 'bg-indigo-100 text-indigo-900 font-bold'
                                  : 'text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {dayNum}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ======================================================================= */}
        {/* TASKS DRAWER / SIDEBAR (RIGHT 4 COLS) */}
        {/* ======================================================================= */}
        {showBacklog && (
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3.5 sticky top-24">
              {/* Header with Title 'Tasks' and count */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ListTodo size={18} className="text-indigo-600" />
                  <h3 className="font-bold text-base text-slate-900">Tasks</h3>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
                </span>
              </div>

              {/* Filters Section: Board & Stage */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-2">
                  {/* Board Filter */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Layers size={11} className="text-indigo-500" />
                      Board
                    </label>
                    <select
                      value={selectedBoardFilter}
                      onChange={(e) => {
                        setSelectedBoardFilter(e.target.value);
                        setSelectedStageFilter('all'); // reset stage filter when board changes
                      }}
                      className="w-full text-xs font-medium px-2 py-1.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1.5 focus:ring-indigo-500 transition-colors"
                    >
                      <option value="all">All Boards</option>
                      {boards.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Stage Filter */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Columns3 size={11} className="text-indigo-500" />
                      Stage
                    </label>
                    <select
                      value={selectedStageFilter}
                      onChange={(e) => setSelectedStageFilter(e.target.value)}
                      className="w-full text-xs font-medium px-2 py-1.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1.5 focus:ring-indigo-500 transition-colors"
                    >
                      <option value="all">All Stages</option>
                      {availableStages.map((stage) => (
                        <option key={stage.id} value={stage.id}>
                          {stage.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quick Search */}
                <div className="relative">
                  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={taskSearchQuery}
                    onChange={(e) => setTaskSearchQuery(e.target.value)}
                    placeholder="Search tasks..."
                    className="w-full text-xs pl-7 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                  />
                  {taskSearchQuery && (
                    <button
                      onClick={() => setTaskSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Click <strong>+ Slot</strong> to schedule onto <strong>{selectedDate}</strong> at default 30-minute blocks!
              </p>

              {/* Tasks List */}
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1 custom-scrollbar">
                {filteredTasks.length === 0 ? (
                  <div className="p-5 text-center text-xs text-slate-400 italic bg-slate-50 rounded-xl border border-slate-200/60">
                    No tasks match the selected filters!
                  </div>
                ) : (
                  filteredTasks.map((t) => {
                    const taskStage = availableStages.find((s) => s.id === t.columnId);
                    return (
                      <div
                        key={t.id}
                        className="p-3 bg-slate-50/70 hover:bg-white rounded-xl border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9px] font-bold uppercase bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded-md">
                              {t.category}
                            </span>
                            {taskStage && (
                              <span
                                className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md border"
                                style={{
                                  backgroundColor: taskStage.color ? `${taskStage.color}15` : '#f1f5f9',
                                  borderColor: taskStage.color ? `${taskStage.color}40` : '#cbd5e1',
                                  color: taskStage.color || '#475569',
                                }}
                              >
                                {taskStage.title}
                              </span>
                            )}
                          </div>
                          <h5 className="font-semibold text-xs text-slate-900 truncate">
                            {t.title}
                          </h5>
                          <span className="text-[10px] text-slate-500">Est. {t.estimatedHours}h</span>
                        </div>

                        <button
                          onClick={() => {
                            // Find earliest free slot or append at 9 AM / next hour
                            const currentSlots = (schedulesMap[selectedDate] || schedule).slots.map(normalizeSlot);
                            let startM = 540; // 9:00 AM
                            if (currentSlots.length > 0) {
                              const maxEnd = Math.max(...currentSlots.map((s) => s.endMinutes));
                              if (maxEnd < 1380) startM = maxEnd;
                            }
                            const endM = startM + 30; // 30m default

                            const newSlot: TimeSlot = {
                              id: `slot_${selectedDate}_${Date.now()}`,
                              taskId: t.id,
                              customTitle: t.title,
                              category: t.category,
                              startTime: minutesToTimeStr(startM),
                              endTime: minutesToTimeStr(endM),
                              startMinutes: startM,
                              endMinutes: endM,
                              durationMinutes: 30,
                              time: minutesToDisplayRange(startM, endM),
                              completed: false,
                            };

                            if (onSaveSlot) {
                              onSaveSlot(selectedDate, newSlot);
                            } else if (onAddSlot) {
                              onAddSlot(selectedDate, newSlot.time, t.title, t.category);
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700 shrink-0 shadow-2xs active:scale-95 transition-all flex items-center gap-1"
                          title={`Schedule onto ${selectedDate}`}
                        >
                          <Plus size={12} />
                          <span>Slot</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              <button
                onClick={() => onOpenTaskModal()}
                className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-xl font-semibold text-xs border border-slate-200 transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
              >
                <Plus size={14} className="text-indigo-600" /> New Task
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* EVENT DETAILS / EDIT END TIME MODAL */}
      {/* ========================================================================= */}
      {selectedSlotForEdit && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <Clock size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Edit Time Slot</h3>
                  <p className="text-xs text-slate-500">
                    Set end time, duration, and activity for {selectedSlotForEdit.dateStr}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedSlotForEdit(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveModalSlot} className="space-y-4">
              {/* Title Input */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Activity Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="e.g. Deep Work, Architecture Design, Standup"
                  className="text-xs w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Start & End Time Controls */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Start Time</label>
                  <select
                    value={editStartMinutes}
                    onChange={(e) => {
                      const newStart = parseInt(e.target.value, 10);
                      setEditStartMinutes(newStart);
                      if (editEndMinutes <= newStart) {
                        setEditEndMinutes(newStart + 30);
                      }
                    }}
                    className="text-xs w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-mono font-semibold focus:outline-none"
                  >
                    {Array.from({ length: 48 }).map((_, idx) => {
                      const mins = idx * 30;
                      return (
                        <option key={mins} value={mins}>
                          {minutesToTimeStr(mins)}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">End Time (Adjust block)</label>
                  <select
                    value={editEndMinutes}
                    onChange={(e) => setEditEndMinutes(parseInt(e.target.value, 10))}
                    className="text-xs w-full px-2.5 py-2 rounded-xl border border-indigo-300 bg-indigo-50/40 text-indigo-950 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {Array.from({ length: 48 }).map((_, idx) => {
                      const mins = (idx + 1) * 30;
                      if (mins <= editStartMinutes) return null;
                      return (
                        <option key={mins} value={mins}>
                          {minutesToTimeStr(mins)} ({mins - editStartMinutes}m)
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Quick Duration Preset Chips */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Quick Duration Presets:</label>
                <div className="flex flex-wrap gap-1.5">
                  {[15, 30, 45, 60, 90, 120].map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setEditEndMinutes(editStartMinutes + dur)}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-all ${
                        editEndMinutes - editStartMinutes === dur
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {dur >= 60 ? `${dur / 60}h` : `${dur}m`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category selector */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.keys(CATEGORY_STYLES).map((cat) => {
                    const style = CATEGORY_STYLES[cat];
                    const isSelected = editCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setEditCategory(cat)}
                        className={`text-xs px-2.5 py-1.5 rounded-xl border text-left font-medium flex items-center gap-2 transition-all ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-2xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${style.bg}`} />
                        <span>{cat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Assign Backlog Task */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Assign from Backlog (Optional)</label>
                <select
                  value={editTaskId}
                  onChange={(e) => {
                    const tId = e.target.value;
                    setEditTaskId(tId);
                    if (tId) {
                      const matched = tasks.find((t) => t.id === tId);
                      if (matched) {
                        setEditTitle(matched.title);
                        setEditCategory(matched.category);
                      }
                    }
                  }}
                  className="text-xs w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none"
                >
                  <option value="">None (Custom Activity)</option>
                  {tasks
                    .filter((t) => !t.archived && !t.trashed)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        [{t.category}] {t.title}
                      </option>
                    ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                {onDeleteSlot ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteSlot(selectedSlotForEdit.dateStr, selectedSlotForEdit.slot.id);
                      setSelectedSlotForEdit(null);
                    }}
                    className="text-xs text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl font-semibold transition-colors flex items-center gap-1"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSlotForEdit(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
