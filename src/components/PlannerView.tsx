import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, CheckCircle2, Circle, Clock, Play, Pause, RotateCcw, Plus, Tag, ArrowRight } from 'lucide-react';
import { Task, DailySchedule, TimeSlot } from '../types';

interface PlannerViewProps {
  schedule: DailySchedule;
  tasks: Task[];
  onUpdateSlot: (updatedSlot: TimeSlot) => void;
  onAssignTaskToSlot: (slotId: string, taskId: string) => void;
  onClearSlot: (slotId: string) => void;
  onOpenTaskModal: (task?: Task) => void;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  schedule,
  tasks,
  onUpdateSlot,
  onAssignTaskToSlot,
  onClearSlot,
  onOpenTaskModal,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(
    schedule.date || new Date().toISOString().split('T')[0]
  );
  const [activeSlotIdForTimer, setActiveSlotIdForTimer] = useState<string | null>(null);
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60); // 25 minutes pomodoro
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [assigningSlotId, setAssigningSlotId] = useState<string | null>(null);

  // Unscheduled tasks (pending or backlog)
  const unscheduledTasks = tasks.filter(
    (t) => !t.archived && !t.trashed && t.columnId !== 'done'
  );

  // Focus timer tick effect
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
          onUpdateSlot({ ...slot, completed: true });
        }
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds, activeSlotIdForTimer, schedule.slots, onUpdateSlot]);

  const startTimerForSlot = (slotId: string) => {
    setActiveSlotIdForTimer(slotId);
    setTimerSeconds(25 * 60);
    setIsTimerRunning(true);
  };

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(25 * 60);
  };

  const formatTimerTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const completedCount = schedule.slots.filter((s) => s.completed).length;
  const totalCount = schedule.slots.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Daily Planner & Time-Blocking
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Digital time blocking agenda for intent-driven focus and schedule management.
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
          <button
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() - 1);
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className="p-1 rounded hover:bg-slate-100 text-slate-600 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Calendar size={14} className="text-indigo-600" />
            <span>{selectedDate}</span>
          </div>
          <button
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() + 1);
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className="p-1 rounded hover:bg-slate-100 text-slate-600 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Focus Timer Bar (if active) */}
      {activeSlotIdForTimer && (
        <div className="bg-[#181919] text-[#faf9f5] rounded-lg p-5 paper-shadow flex flex-wrap items-center justify-between gap-4 animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#2d2d2d] flex items-center justify-center font-mono font-bold text-xl text-[#e0e5cc] border border-[#e0e5cc]/30">
              {formatTimerTime(timerSeconds)}
            </div>
            <div>
              <div className="text-xs font-semibold text-[#e0e5cc] uppercase tracking-wider">
                Active Focus Session (25 Min)
              </div>
              <div className="font-serif font-medium text-lg">
                {schedule.slots.find((s) => s.id === activeSlotIdForTimer)?.customTitle || 'Focus Task'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTimer}
              className="px-4 py-2 rounded bg-[#e0e5cc] text-[#191d0e] text-xs font-bold hover:bg-[#c4c9b1] transition-colors flex items-center gap-1.5"
            >
              {isTimerRunning ? <Pause size={14} /> : <Play size={14} />}
              <span>{isTimerRunning ? 'Pause' : 'Start Focus'}</span>
            </button>
            <button
              onClick={resetTimer}
              className="p-2 rounded bg-[#2d2d2d] text-[#e3e2df] hover:text-white"
              title="Reset timer"
            >
              <RotateCcw size={16} />
            </button>
            <button
              onClick={() => {
                const slot = schedule.slots.find((s) => s.id === activeSlotIdForTimer);
                if (slot) onUpdateSlot({ ...slot, completed: true });
                setActiveSlotIdForTimer(null);
              }}
              className="px-3 py-2 rounded bg-[#5c614d] text-white text-xs font-semibold hover:bg-[#444937]"
            >
              Mark Complete
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Agenda vs Pending Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Time Slot Agenda (Left 8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xl font-serif font-semibold text-[#181919]">
              Time Slot Allocation
            </h2>
            <div className="text-xs font-semibold text-[#444748] bg-[#efeeea] px-3 py-1 rounded ink-border">
              Completion: {completionPercentage}% ({completedCount}/{totalCount} slots)
            </div>
          </div>

          <div className="space-y-3">
            {schedule.slots.map((slot) => {
              const assignedTask = slot.taskId ? tasks.find((t) => t.id === slot.taskId) : null;
              const isTimerActiveForThisSlot = activeSlotIdForTimer === slot.id;

              return (
                <div
                  key={slot.id}
                  className={`bg-[#ffffff] rounded-lg p-4 ink-border paper-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                    slot.completed ? 'opacity-80 bg-[#f4f4f0]/80' : ''
                  }`}
                >
                  {/* Left: Time & Completion Check */}
                  <div className="flex items-center gap-3.5">
                    <button
                      onClick={() => onUpdateSlot({ ...slot, completed: !slot.completed })}
                      className="text-[#181919] hover:scale-110 transition-transform p-0.5"
                      title={slot.completed ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {slot.completed ? (
                        <CheckCircle2 size={22} className="text-[#5c614d] fill-[#e0e5cc]" />
                      ) : (
                        <Circle size={22} className="text-[#747878]" />
                      )}
                    </button>

                    <div className="w-20 shrink-0 font-mono text-xs font-bold text-[#181919] bg-[#efeeea] py-1 px-2 rounded text-center ink-border">
                      {slot.time}
                    </div>

                    {/* Slot content */}
                    <div>
                      {assignedTask ? (
                        <div>
                          <div className="flex items-center gap-2">
                            <h4
                              className={`font-serif font-semibold text-base ${
                                slot.completed ? 'line-through text-[#747878]' : 'text-[#181919]'
                              }`}
                            >
                              {assignedTask.title}
                            </h4>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-semibold bg-[#e0e5cc] text-[#191d0e] px-2 py-0.5 rounded">
                              {assignedTask.category}
                            </span>
                            <span className="text-xs text-[#747878]">
                              Est. {assignedTask.estimatedHours}h
                            </span>
                          </div>
                        </div>
                      ) : slot.customTitle ? (
                        <div>
                          <h4
                            className={`font-serif font-semibold text-base ${
                              slot.completed ? 'line-through text-[#747878]' : 'text-[#181919]'
                            }`}
                          >
                            {slot.customTitle}
                          </h4>
                          {slot.category && (
                            <span className="text-[10px] font-semibold bg-[#efeeea] text-[#444748] px-2 py-0.5 rounded inline-block mt-0.5">
                              {slot.category}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="text-xs text-[#747878] italic font-sans">
                          Available time block — unassigned
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {!slot.completed && (
                      <button
                        onClick={() => startTimerForSlot(slot.id)}
                        className={`text-xs px-2.5 py-1 rounded font-medium flex items-center gap-1 transition-colors ${
                          isTimerActiveForThisSlot
                            ? 'bg-[#181919] text-white'
                            : 'bg-[#efeeea] text-[#181919] hover:bg-[#e3e2df] ink-border'
                        }`}
                      >
                        <Clock size={13} />
                        <span>{isTimerActiveForThisSlot ? 'Active' : 'Timer'}</span>
                      </button>
                    )}

                    {assigningSlotId === slot.id ? (
                      <div className="flex items-center gap-1">
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              onAssignTaskToSlot(slot.id, e.target.value);
                              setAssigningSlotId(null);
                            }
                          }}
                          className="text-xs bg-[#faf9f5] p-1 rounded ink-border focus:outline-none"
                        >
                          <option value="">Select task...</option>
                          {unscheduledTasks.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => setAssigningSlotId(null)}
                          className="text-xs text-[#747878] p-1"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAssigningSlotId(slot.id)}
                        className="text-xs px-2.5 py-1 rounded bg-[#faf9f5] hover:bg-[#efeeea] text-[#444748] hover:text-[#181919] font-medium ink-border"
                      >
                        {slot.taskId || slot.customTitle ? 'Reassign' : '+ Assign'}
                      </button>
                    )}

                    {(slot.taskId || slot.customTitle) && (
                      <button
                        onClick={() => onClearSlot(slot.id)}
                        className="text-xs text-[#ba1a1a] hover:bg-[#ffdad6] px-2 py-1 rounded"
                        title="Clear slot"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Unscheduled Backlog Panel (Right 4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#f4f4f0] rounded-lg p-5 ink-border paper-shadow space-y-4 sticky top-24">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-semibold text-lg text-[#181919]">
                Pending Backlog
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#e3e2df] text-[#444748]">
                {unscheduledTasks.length} tasks
              </span>
            </div>
            <p className="text-xs text-[#444748] font-sans">
              Assign unassigned pending work to open time blocks above.
            </p>

            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {unscheduledTasks.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#747878] italic bg-[#ffffff] rounded ink-border">
                  All pending tasks have been assigned or completed!
                </div>
              ) : (
                unscheduledTasks.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 bg-[#ffffff] rounded ink-border paper-shadow hover:border-[#181919]/40 transition-all flex items-start justify-between gap-2"
                  >
                    <div>
                      <span className="text-[9px] font-semibold uppercase bg-[#efeeea] text-[#444748] px-1.5 py-0.5 rounded">
                        {t.category}
                      </span>
                      <h5 className="font-serif font-semibold text-sm text-[#181919] mt-1">
                        {t.title}
                      </h5>
                      <span className="text-[11px] text-[#747878]">Est. {t.estimatedHours}h</span>
                    </div>

                    <button
                      onClick={() => {
                        const emptySlot = schedule.slots.find((s) => !s.taskId && !s.customTitle);
                        if (emptySlot) {
                          onAssignTaskToSlot(emptySlot.id, t.id);
                        } else if (schedule.slots.length > 0) {
                          onAssignTaskToSlot(schedule.slots[0].id, t.id);
                        }
                      }}
                      className="px-2 py-1 rounded bg-[#2d2d2d] text-white text-[10px] font-semibold hover:bg-[#181919] shrink-0"
                      title="Assign to next available slot"
                    >
                      Slot →
                    </button>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => onOpenTaskModal()}
              className="w-full py-2 bg-[#ffffff] hover:bg-[#efeeea] text-[#181919] rounded font-semibold text-xs ink-border transition-colors flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> Add New Pending Task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
