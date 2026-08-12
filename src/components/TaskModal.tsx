import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, CheckSquare, Square, Calendar, Clock, Tag, Flag, Archive } from 'lucide-react';
import { Task, Column, Priority, ChecklistItem } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
  onDelete?: (taskId: string) => void;
  onArchive?: (taskId: string) => void;
  initialTask?: Task | null;
  columns: Column[];
  defaultColumnId?: string;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  onArchive,
  initialTask,
  columns,
  defaultColumnId = 'backlog',
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [columnId, setColumnId] = useState(defaultColumnId);
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState('Deep Work');
  const [dueDate, setDueDate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState(1);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [newChecklistText, setNewChecklistText] = useState('');

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description || '');
      setColumnId(initialTask.columnId);
      setPriority(initialTask.priority || 'medium');
      setCategory(initialTask.category || 'Deep Work');
      setDueDate(initialTask.dueDate || '');
      setEstimatedHours(initialTask.estimatedHours || 1);
      setChecklist(initialTask.checklist || []);
    } else {
      setTitle('');
      setDescription('');
      setColumnId(defaultColumnId);
      setPriority('medium');
      setCategory('Deep Work');
      setDueDate(new Date().toISOString().split('T')[0]);
      setEstimatedHours(1);
      setChecklist([]);
    }
  }, [initialTask, defaultColumnId, isOpen]);

  if (!isOpen) return null;

  const handleAddChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChecklistText.trim()) return;
    setChecklist([
      ...checklist,
      {
        id: 'item-' + Date.now(),
        text: newChecklistText.trim(),
        completed: false,
      },
    ]);
    setNewChecklistText('');
  };

  const handleToggleChecklist = (id: string) => {
    setChecklist(
      checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleRemoveChecklist = (id: string) => {
    setChecklist(checklist.filter((item) => item.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: initialTask?.id,
      title: title.trim(),
      description: description.trim(),
      columnId,
      priority,
      category,
      dueDate,
      estimatedHours: Number(estimatedHours) || 1,
      checklist,
    });
    onClose();
  };

  const priorityOptions: { value: Priority; label: string; colorClass: string }[] = [
    { value: 'urgent', label: 'Urgent', colorClass: 'bg-amber-100 text-amber-800 border-amber-300' },
    { value: 'high', label: 'High', colorClass: 'bg-rose-100 text-rose-700 border-rose-300' },
    { value: 'medium', label: 'Medium', colorClass: 'bg-blue-100 text-blue-700 border-blue-300' },
    { value: 'low', label: 'Low', colorClass: 'bg-slate-100 text-slate-700 border-slate-300' },
  ];

  const categoryOptions = ['Deep Work', 'Admin & Ops', 'Planning', 'Research', 'Writing'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {initialTask ? 'Edit Task' : 'New Task'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Refine task parameters and assign focused priority.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content / Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-[#444748] uppercase tracking-wider mb-1">
              Task Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Draft Q3 Product Roadmap"
              className="w-full text-lg font-serif font-medium bg-[#faf9f5] px-3 py-2 rounded ink-border focus:outline-none focus:ring-1 focus:ring-[#181919] text-[#181919]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-[#444748] uppercase tracking-wider mb-1">
              Description / Context
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline specific objectives, references, or key deliverables..."
              className="w-full text-sm bg-[#faf9f5] px-3 py-2 rounded ink-border focus:outline-none focus:ring-1 focus:ring-[#181919] text-[#1b1c1a]"
            />
          </div>

          {/* Column & Priority Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Column selector */}
            <div>
              <label className="block text-xs font-semibold text-[#444748] uppercase tracking-wider mb-1">
                Stage / Column
              </label>
              <select
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
                className="w-full text-sm bg-[#faf9f5] px-3 py-2 rounded ink-border focus:outline-none focus:ring-1 focus:ring-[#181919] text-[#1b1c1a]"
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority selector */}
            <div>
              <label className="block text-xs font-semibold text-[#444748] uppercase tracking-wider mb-1">
                Priority
              </label>
              <div className="flex gap-1.5">
                {priorityOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPriority(opt.value)}
                    className={`flex-1 text-xs py-1.5 rounded border transition-all font-medium ${
                      priority === opt.value
                        ? `${opt.colorClass} border-[#181919] font-semibold ring-1 ring-[#181919]`
                        : 'bg-[#faf9f5] text-[#444748] border-[#c4c7c7]/50 hover:bg-[#efeeea]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Category, Due Date & Estimated Hours Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-[#444748] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Tag size={12} /> Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-sm bg-[#faf9f5] px-3 py-2 rounded ink-border focus:outline-none focus:ring-1 focus:ring-[#181919] text-[#1b1c1a]"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-xs font-semibold text-[#444748] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Calendar size={12} /> Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full text-sm bg-[#faf9f5] px-3 py-2 rounded ink-border focus:outline-none focus:ring-1 focus:ring-[#181919] text-[#1b1c1a]"
              />
            </div>

            {/* Estimated Hours */}
            <div>
              <label className="block text-xs font-semibold text-[#444748] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Clock size={12} /> Est. Hours
              </label>
              <input
                type="number"
                min="0.25"
                step="0.25"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(parseFloat(e.target.value) || 1)}
                className="w-full text-sm bg-[#faf9f5] px-3 py-2 rounded ink-border focus:outline-none focus:ring-1 focus:ring-[#181919] text-[#1b1c1a]"
              />
            </div>
          </div>

          {/* Checklist Section */}
          <div className="pt-2 border-t border-[#c4c7c7]/30">
            <label className="block text-xs font-semibold text-[#444748] uppercase tracking-wider mb-2">
              Subtasks / Checklist ({checklist.filter((i) => i.completed).length}/{checklist.length})
            </label>

            <div className="space-y-2 mb-3">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2 rounded bg-[#faf9f5] ink-border group"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleChecklist(item.id)}
                    className="flex items-center gap-2 text-sm text-[#1b1c1a] text-left flex-1"
                  >
                    {item.completed ? (
                      <CheckSquare size={16} className="text-[#5c614d] shrink-0" />
                    ) : (
                      <Square size={16} className="text-[#747878] shrink-0" />
                    )}
                    <span className={item.completed ? 'line-through text-[#747878]' : ''}>
                      {item.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveChecklist(item.id)}
                    className="text-[#747878] hover:text-[#ba1a1a] opacity-0 group-hover:opacity-100 transition-opacity p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add subtask item..."
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddChecklistItem(e);
                  }
                }}
                className="flex-1 text-sm bg-[#faf9f5] px-3 py-1.5 rounded ink-border focus:outline-none focus:ring-1 focus:ring-[#181919]"
              />
              <button
                type="button"
                onClick={handleAddChecklistItem}
                className="px-3 py-1.5 rounded bg-[#efeeea] text-[#181919] text-xs font-semibold hover:bg-[#e9e8e4] flex items-center gap-1 ink-border"
              >
                <Plus size={14} /> Add
              </button>
            </div>
          </div>

          {/* Submit Footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap justify-between items-center gap-3">
            <div className="flex gap-2">
              {initialTask && onArchive && (
                <button
                  type="button"
                  onClick={() => {
                    onArchive(initialTask.id);
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 border border-slate-200 transition-colors"
                >
                  <Archive size={14} /> Archive
                </button>
              )}
              {initialTask && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(initialTask.id);
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-1.5 border border-rose-200 transition-colors"
                >
                  <Trash2 size={14} /> Move to Trash
                </button>
              )}
            </div>

            <div className="flex gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors shadow-xs"
              >
                {initialTask ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
