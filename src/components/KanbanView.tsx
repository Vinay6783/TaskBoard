import React, { useState } from 'react';
import { Plus, MoreVertical, Calendar, CheckSquare, Clock, Tag, MoveRight, Trash2, Archive, Edit3, Filter } from 'lucide-react';
import { Task, Column, Priority } from '../types';

interface KanbanViewProps {
  tasks: Task[];
  columns: Column[];
  onOpenTaskModal: (task?: Task, columnId?: string) => void;
  onMoveTask: (taskId: string, targetColumnId: string) => void;
  onArchiveTask: (taskId: string) => void;
  onTrashTask: (taskId: string) => void;
  onAddColumn: (title: string) => void;
  onDeleteColumn: (columnId: string) => void;
  searchQuery: string;
}

export const KanbanView: React.FC<KanbanViewProps> = ({
  tasks,
  columns,
  onOpenTaskModal,
  onMoveTask,
  onArchiveTask,
  onTrashTask,
  onAddColumn,
  onDeleteColumn,
  searchQuery,
}) => {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [newColumnTitle, setNewColumnTitle] = useState<string>('');
  const [showAddColumnInput, setShowAddColumnInput] = useState<boolean>(false);

  // Filter tasks
  const activeTasks = tasks.filter((t) => !t.archived && !t.trashed);

  const filteredTasks = activeTasks.filter((t) => {
    const matchesSearch =
      searchQuery === '' ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesPriority = selectedPriority === 'all' || t.priority === selectedPriority;

    return matchesSearch && matchesCategory && matchesPriority;
  });

  const categories = Array.from(new Set(activeTasks.map((t) => t.category))).filter(Boolean);

  const getPriorityBadge = (priority: Priority) => {
    switch (priority) {
      case 'urgent':
        return <span className="text-[10px] uppercase tracking-wider font-semibold bg-[#ffdbca] text-[#311302] px-2 py-0.5 rounded border border-[#f4ba9c]">Urgent</span>;
      case 'high':
        return <span className="text-[10px] uppercase tracking-wider font-semibold bg-[#e0e5cc] text-[#191d0e] px-2 py-0.5 rounded border border-[#c4c9b1]">High</span>;
      case 'medium':
        return <span className="text-[10px] uppercase tracking-wider font-semibold bg-[#efeeea] text-[#1b1c1a] px-2 py-0.5 rounded border border-[#c4c7c7]">Medium</span>;
      case 'low':
      default:
        return <span className="text-[10px] uppercase tracking-wider font-semibold bg-[#faf9f5] text-[#747878] px-2 py-0.5 rounded border border-[#c4c7c7]">Low</span>;
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumnId !== columnId) {
      setDragOverColumnId(columnId);
    }
  };

  const handleDragLeave = (columnId: string) => {
    if (dragOverColumnId === columnId) {
      setDragOverColumnId(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetColumnId: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      onMoveTask(taskId, targetColumnId);
    }
    setDraggedTaskId(null);
    setDragOverColumnId(null);
  };

  const handleCreateColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColumnTitle.trim()) return;
    onAddColumn(newColumnTitle.trim());
    setNewColumnTitle('');
    setShowAddColumnInput(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      {/* Board Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-serif font-medium text-[#181919] tracking-tight">
            Personal Board
          </h1>
          <p className="text-sm font-sans text-[#444748] mt-0.5">
            Visual stages with high-contrast tactile organization and intent tracking.
          </p>
        </div>

        {/* Filters and Add Column */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 text-xs bg-[#ffffff] px-2.5 py-1.5 rounded ink-border">
            <Filter size={13} className="text-[#747878]" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#1b1c1a] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5 text-xs bg-[#ffffff] px-2.5 py-1.5 rounded ink-border">
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#1b1c1a] focus:outline-none"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Add Column Button / Form */}
          {showAddColumnInput ? (
            <form onSubmit={handleCreateColumn} className="flex items-center gap-1.5">
              <input
                type="text"
                placeholder="Stage name..."
                autoFocus
                value={newColumnTitle}
                onChange={(e) => setNewColumnTitle(e.target.value)}
                className="text-xs bg-[#ffffff] px-2.5 py-1.5 rounded ink-border text-[#181919] focus:outline-none"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 bg-[#181919] text-white rounded text-xs font-semibold hover:bg-[#2d2d2d]"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowAddColumnInput(false)}
                className="px-2 py-1.5 text-xs text-[#747878] hover:text-[#181919]"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              onClick={() => setShowAddColumnInput(true)}
              className="text-xs font-semibold px-3 py-1.5 rounded bg-[#efeeea] text-[#181919] hover:bg-[#e9e8e4] transition-colors flex items-center gap-1.5 ink-border"
            >
              <Plus size={14} /> New Column
            </button>
          )}
        </div>
      </div>

      {/* Columns Container (Horizontal Drag & Scroll) */}
      <div className="flex-1 overflow-x-auto pb-4 -mx-4 px-4 flex gap-6 items-start scrollbar-thin">
        {columns.map((column) => {
          const colTasks = filteredTasks.filter((t) => t.columnId === column.id);
          const isTarget = dragOverColumnId === column.id;

          return (
            <div
              key={column.id}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDragLeave={() => handleDragLeave(column.id)}
              onDrop={(e) => handleDrop(e, column.id)}
              className={`w-80 shrink-0 bg-[#f4f4f0] rounded-lg border transition-all duration-150 flex flex-col max-h-full ${
                isTarget
                  ? 'border-[#181919] ring-2 ring-[#181919]/10 bg-[#e9e8e4]'
                  : 'border-[#c4c7c7]/40'
              }`}
            >
              {/* Column Header */}
              <div className="p-4 border-b border-[#c4c7c7]/30 flex items-center justify-between bg-[#f4f4f0] rounded-t-lg">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: column.color || '#181919' }}
                  ></div>
                  <h3 className="font-serif font-semibold text-lg text-[#181919]">
                    {column.title}
                  </h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#e3e2df] text-[#444748]">
                    {colTasks.length}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onOpenTaskModal(undefined, column.id)}
                    className="p-1 rounded hover:bg-[#e3e2df] text-[#747878] hover:text-[#181919]"
                    title="Add Task to Stage"
                  >
                    <Plus size={16} />
                  </button>
                  {columns.length > 1 && (
                    <button
                      onClick={() => onDeleteColumn(column.id)}
                      className="p-1 rounded hover:bg-[#ffdad6] text-[#747878] hover:text-[#ba1a1a]"
                      title="Delete Stage"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Cards List */}
              <div className="p-3 flex-1 overflow-y-auto space-y-3 min-h-[120px]">
                {colTasks.length === 0 ? (
                  <div className="h-28 border border-dashed border-[#c4c7c7] rounded flex items-center justify-center text-xs text-[#747878] font-sans">
                    Drop task here or click +
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const completedChecklistCount = task.checklist.filter((i) => i.completed).length;
                    const totalChecklistCount = task.checklist.length;

                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className="bg-[#ffffff] rounded-lg p-4 ink-border paper-shadow hover:border-[#181919]/40 cursor-grab active:cursor-grabbing transition-all group hover:-translate-y-0.5 relative"
                      >
                        {/* Priority & Category Header */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {getPriorityBadge(task.priority)}
                            <span className="text-[10px] font-semibold bg-[#f4f4f0] text-[#444748] px-2 py-0.5 rounded border border-[#c4c7c7]/50">
                              {task.category}
                            </span>
                          </div>

                          {/* Quick Edit button */}
                          <button
                            onClick={() => onOpenTaskModal(task)}
                            className="text-[#747878] hover:text-[#181919] p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Edit task"
                          >
                            <Edit3 size={14} />
                          </button>
                        </div>

                        {/* Title */}
                        <h4
                          onClick={() => onOpenTaskModal(task)}
                          className="font-serif font-semibold text-base text-[#181919] leading-tight mb-2 cursor-pointer hover:underline"
                        >
                          {task.title}
                        </h4>

                        {/* Description Preview */}
                        {task.description && (
                          <p className="text-xs text-[#444748] line-clamp-2 mb-3 leading-relaxed font-sans">
                            {task.description}
                          </p>
                        )}

                        {/* Checklist progress bar */}
                        {totalChecklistCount > 0 && (
                          <div className="mb-3 bg-[#f4f4f0] p-2 rounded ink-border">
                            <div className="flex justify-between items-center text-[10px] font-semibold text-[#444748] mb-1">
                              <span className="flex items-center gap-1">
                                <CheckSquare size={12} /> Checklist
                              </span>
                              <span>
                                {completedChecklistCount}/{totalChecklistCount}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-[#e3e2df] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#181919] transition-all duration-300"
                                style={{
                                  width: `${(completedChecklistCount / totalChecklistCount) * 100}%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        )}

                        {/* Card Footer: Due Date & Move options */}
                        <div className="flex items-center justify-between text-[11px] text-[#747878] pt-2 border-t border-[#c4c7c7]/20">
                          {task.dueDate ? (
                            <div className="flex items-center gap-1 text-[#444748] font-medium">
                              <Calendar size={12} />
                              <span>{task.dueDate}</span>
                            </div>
                          ) : (
                            <span className="text-[10px] italic">No due date</span>
                          )}

                          {/* Quick move dropdown or actions */}
                          <div className="flex items-center gap-1">
                            {columns.map((targetCol) => {
                              if (targetCol.id === column.id) return null;
                              return (
                                <button
                                  key={targetCol.id}
                                  onClick={() => onMoveTask(task.id, targetCol.id)}
                                  className="px-1.5 py-0.5 rounded bg-[#f4f4f0] hover:bg-[#e3e2df] text-[10px] font-medium text-[#181919] ink-border"
                                  title={`Move to ${targetCol.title}`}
                                >
                                  → {targetCol.title.slice(0, 3)}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Add Task Quick Action Footer */}
              <div className="p-3 border-t border-[#c4c7c7]/30 bg-[#f4f4f0] rounded-b-lg">
                <button
                  onClick={() => onOpenTaskModal(undefined, column.id)}
                  className="w-full text-xs font-semibold text-[#444748] hover:text-[#181919] py-1.5 px-3 rounded hover:bg-[#e3e2df] transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} /> Add Task
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
