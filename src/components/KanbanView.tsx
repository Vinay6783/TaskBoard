import React, { useState, useEffect } from 'react';
import { Plus, MoreVertical, Calendar, CheckSquare, Clock, Tag, MoveRight, Trash2, Archive, Edit3, Filter, ChevronDown, ChevronRight } from 'lucide-react';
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
  const [expandedColumnIds, setExpandedColumnIds] = useState<string[]>(() =>
    columns.length > 0 ? [columns[0].id] : []
  );

  const toggleColumnExpand = (colId: string) => {
    setExpandedColumnIds((prev) =>
      prev.includes(colId) ? prev.filter((id) => id !== colId) : [...prev, colId]
    );
  };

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
        return <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded uppercase">Urgent</span>;
      case 'high':
        return <span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-[10px] font-bold rounded uppercase">High</span>;
      case 'medium':
        return <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded uppercase">Medium</span>;
      case 'low':
      default:
        return <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded uppercase">Low</span>;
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
    <div className="flex flex-col min-h-full md:h-[calc(100vh-7rem)] space-y-4 md:space-y-6">
      {/* Board Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            TaskBoard Workspace
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your high-priority projects and tasks in structured visual columns.
          </p>
        </div>

        {/* Filters and Add Column */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-2 text-xs bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
            <Filter size={14} className="text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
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
          <div className="flex items-center gap-2 text-xs bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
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
            <form onSubmit={handleCreateColumn} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Stage name..."
                autoFocus
                value={newColumnTitle}
                onChange={(e) => setNewColumnTitle(e.target.value)}
                className="text-xs bg-white px-3 py-1.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 shadow-xs"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowAddColumnInput(false)}
                className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-900"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              onClick={() => setShowAddColumnInput(true)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5 border border-slate-200 shadow-xs"
            >
              <Plus size={14} /> Add Column
            </button>
          )}
        </div>
      </div>

      {/* Columns Container */}
      <div className="flex-1 md:overflow-x-auto pb-6 md:pb-4 -mx-2 px-2 flex flex-col md:flex-row gap-2.5 md:gap-6 items-stretch md:items-start">
        {columns.map((column) => {
          const colTasks = filteredTasks.filter((t) => t.columnId === column.id);
          const isTarget = dragOverColumnId === column.id;
          const isMobileExpanded = expandedColumnIds.includes(column.id);

          return (
            <div
              key={column.id}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDragLeave={() => handleDragLeave(column.id)}
              onDrop={(e) => handleDrop(e, column.id)}
              className={`w-full md:w-80 md:shrink-0 flex flex-col gap-2.5 md:gap-3 transition-all duration-200 ${
                isTarget ? 'opacity-90' : ''
              }`}
            >
              {/* Column Header - Clickable Accordion Header on Mobile */}
              <div
                onClick={() => toggleColumnExpand(column.id)}
                className={`flex items-center justify-between px-3.5 py-3 bg-white md:bg-transparent rounded-xl md:rounded-none border md:border-none border-slate-200 shadow-xs md:shadow-none cursor-pointer md:cursor-default transition-all ${
                  isMobileExpanded ? 'border-indigo-300 ring-1 ring-indigo-500/20' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: column.color || '#6366f1' }}
                  ></div>
                  <h3 className="font-bold text-slate-800 md:text-slate-500 uppercase text-xs tracking-wider md:tracking-widest flex items-center gap-2">
                    <span>{column.title}</span>
                    <span className="bg-slate-100 md:bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-bold">
                      {colTasks.length}
                    </span>
                  </h3>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenTaskModal(undefined, column.id);
                    }}
                    className="p-1 rounded hover:bg-slate-100 md:hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
                    title="Add Task to Stage"
                  >
                    <Plus size={16} />
                  </button>
                  {columns.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteColumn(column.id);
                      }}
                      className="p-1 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete Stage"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                  {/* Chevron indicator for mobile accordion */}
                  <div className="md:hidden text-slate-400 ml-1 p-0.5">
                    {isMobileExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </div>
                </div>
              </div>

              {/* Cards List - Collapsible on Mobile, always visible on Desktop */}
              <div
                className={`${
                  isMobileExpanded ? 'flex' : 'hidden md:flex'
                } flex-col gap-3 min-h-[120px] p-1`}
              >
                {colTasks.length === 0 ? (
                  <div className="h-32 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center">
                    <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                      Drop cards here
                    </span>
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
                        className={`bg-white p-4 rounded-xl shadow-xs border border-slate-200 flex flex-col gap-2.5 hover:shadow-sm transition-all group cursor-grab active:cursor-grabbing ${
                          task.columnId === 'in-progress' ? 'border-l-4 border-l-indigo-500' : ''
                        }`}
                      >
                        {/* Header: Badge & Date */}
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {getPriorityBadge(task.priority)}
                            <span className="text-[10px] text-slate-500 font-semibold bg-slate-100 px-1.5 py-0.5 rounded">
                              {task.category}
                            </span>
                          </div>
                          {task.dueDate && (
                            <span className="text-[10px] text-slate-400 font-medium italic">
                              {task.dueDate}
                            </span>
                          )}
                        </div>

                        {/* Task Title */}
                        <h4
                          onClick={() => onOpenTaskModal(task)}
                          className="text-sm font-bold text-slate-900 cursor-pointer hover:text-indigo-600 transition-colors"
                        >
                          {task.title}
                        </h4>

                        {/* Task Description */}
                        {task.description && (
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        {/* Checklist Progress */}
                        {totalChecklistCount > 0 && (
                          <div className="mt-1">
                            <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium mb-1">
                              <span className="flex items-center gap-1">
                                <CheckSquare size={12} /> Progress
                              </span>
                              <span>
                                {completedChecklistCount}/{totalChecklistCount}
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-indigo-500 transition-all duration-300"
                                style={{
                                  width: `${(completedChecklistCount / totalChecklistCount) * 100}%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        )}

                        {/* Card Footer */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-1">
                          <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                            <span>{task.category}</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => onOpenTaskModal(task)}
                              className="text-slate-400 hover:text-indigo-600 p-1 rounded hover:bg-slate-50"
                              title="Edit"
                            >
                              <Edit3 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
