import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { KanbanView } from './components/KanbanView';
import { PlannerView } from './components/PlannerView';
import { AnalyticsView } from './components/AnalyticsView';
import { ArchiveView } from './components/ArchiveView';
import { TrashView } from './components/TrashView';
import { TaskModal } from './components/TaskModal';
import { SettingsModal } from './components/SettingsModal';
import { HelpModal } from './components/HelpModal';
import { Task, Column, DailySchedule, TimeSlot, ActiveTab } from './types';
import {
  loadTasks,
  saveTasks,
  loadColumns,
  saveColumns,
  loadSchedule,
  saveSchedule,
  computeMetrics,
} from './lib/storage';
import { INITIAL_BOARD, INITIAL_TASKS, INITIAL_SCHEDULE, INITIAL_COLUMNS } from './data/initialData';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('analytics');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [columns, setColumns] = useState<Column[]>([]);
  const [schedule, setSchedule] = useState<DailySchedule>({ date: '', slots: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);

  const isSidebarExpanded = isSidebarHovered || !isSidebarCollapsed;

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultColumnForModal, setDefaultColumnForModal] = useState('backlog');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Initialize data on mount
  useEffect(() => {
    setTasks(loadTasks());
    setColumns(loadColumns());
    setSchedule(loadSchedule());
  }, []);

  // Save tasks on change
  const updateTasksState = (newTasks: Task[]) => {
    setTasks(newTasks);
    saveTasks(newTasks);
  };

  const updateColumnsState = (newCols: Column[]) => {
    setColumns(newCols);
    saveColumns(newCols);
  };

  const updateScheduleState = (newSched: DailySchedule) => {
    setSchedule(newSched);
    saveSchedule(newSched);
  };

  // Task Handlers
  const handleOpenTaskModal = (task?: Task, columnId?: string) => {
    setEditingTask(task || null);
    setDefaultColumnForModal(columnId || 'backlog');
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (taskPartial: Partial<Task>) => {
    if (editingTask) {
      // Update existing
      const updated = tasks.map((t) =>
        t.id === editingTask.id ? ({ ...t, ...taskPartial } as Task) : t
      );
      updateTasksState(updated);
    } else {
      // Create new
      const newTask: Task = {
        id: 'task-' + Date.now(),
        title: taskPartial.title || 'Untitled Task',
        description: taskPartial.description || '',
        columnId: taskPartial.columnId || defaultColumnForModal || 'backlog',
        priority: taskPartial.priority || 'medium',
        category: taskPartial.category || 'Deep Work',
        dueDate: taskPartial.dueDate || new Date().toISOString().split('T')[0],
        estimatedHours: taskPartial.estimatedHours || 1,
        checklist: taskPartial.checklist || [],
        archived: false,
        trashed: false,
        createdAt: new Date().toISOString(),
      };
      updateTasksState([newTask, ...tasks]);
    }
  };

  const handleMoveTask = (taskId: string, targetColumnId: string) => {
    const updated = tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            columnId: targetColumnId,
            completedAt: targetColumnId === 'done' ? new Date().toISOString() : t.completedAt,
          }
        : t
    );
    updateTasksState(updated);
  };

  const handleArchiveTask = (taskId: string) => {
    const updated = tasks.map((t) =>
      t.id === taskId ? { ...t, archived: true } : t
    );
    updateTasksState(updated);
  };

  const handleTrashTask = (taskId: string) => {
    const updated = tasks.map((t) =>
      t.id === taskId ? { ...t, trashed: true } : t
    );
    updateTasksState(updated);
  };

  const handleRestoreTask = (taskId: string) => {
    const updated = tasks.map((t) =>
      t.id === taskId ? { ...t, archived: false, trashed: false } : t
    );
    updateTasksState(updated);
  };

  const handlePermanentDelete = (taskId: string) => {
    const updated = tasks.filter((t) => t.id !== taskId);
    updateTasksState(updated);
  };

  const handleEmptyTrash = () => {
    const updated = tasks.filter((t) => !t.trashed);
    updateTasksState(updated);
  };

  // Column Handlers
  const handleAddColumn = (title: string) => {
    const newCol: Column = {
      id: 'col-' + Date.now(),
      title,
      color: '#181919',
    };
    updateColumnsState([...columns, newCol]);
  };

  const handleDeleteColumn = (columnId: string) => {
    if (columns.length <= 1) return;
    const firstOtherCol = columns.find((c) => c.id !== columnId)?.id || 'backlog';

    // Move tasks to remaining column
    const updatedTasks = tasks.map((t) =>
      t.columnId === columnId ? { ...t, columnId: firstOtherCol } : t
    );
    updateTasksState(updatedTasks);

    const updatedCols = columns.filter((c) => c.id !== columnId);
    updateColumnsState(updatedCols);
  };

  // Daily Schedule Handlers
  const handleUpdateSlot = (updatedSlot: TimeSlot) => {
    const updatedSlots = schedule.slots.map((s) =>
      s.id === updatedSlot.id ? updatedSlot : s
    );
    updateScheduleState({ ...schedule, slots: updatedSlots });
  };

  const handleAssignTaskToSlot = (slotId: string, taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedSlots = schedule.slots.map((s) =>
      s.id === slotId
        ? {
            ...s,
            taskId,
            customTitle: task.title,
            category: task.category,
          }
        : s
    );
    updateScheduleState({ ...schedule, slots: updatedSlots });
  };

  const handleClearSlot = (slotId: string) => {
    const updatedSlots = schedule.slots.map((s) =>
      s.id === slotId
        ? {
            ...s,
            taskId: undefined,
            customTitle: undefined,
            category: undefined,
            completed: false,
          }
        : s
    );
    updateScheduleState({ ...schedule, slots: updatedSlots });
  };

  // Reset, Export, Import Handlers
  const handleResetData = () => {
    updateTasksState(INITIAL_TASKS);
    updateColumnsState(INITIAL_COLUMNS);
    updateScheduleState(INITIAL_SCHEDULE);
  };

  const handleExportData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(
      JSON.stringify({ tasks, columns, schedule }, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `taskboard-backup-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportData = (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.tasks && Array.isArray(parsed.tasks)) updateTasksState(parsed.tasks);
      if (parsed.columns && Array.isArray(parsed.columns)) updateColumnsState(parsed.columns);
      if (parsed.schedule && parsed.schedule.slots) updateScheduleState(parsed.schedule);
    } catch (e) {
      alert('Invalid JSON backup file.');
    }
  };

  // Counts for sidebar badges
  const activeCount = tasks.filter((t) => !t.archived && !t.trashed).length;
  const archiveCount = tasks.filter((t) => t.archived && !t.trashed).length;
  const trashCount = tasks.filter((t) => t.trashed).length;

  const metrics = computeMetrics(tasks, schedule);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 antialiased flex flex-col font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewTask={() => handleOpenTaskModal()}
        activeCount={activeCount}
        archiveCount={archiveCount}
        trashCount={trashCount}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        onHoverChange={setIsSidebarHovered}
      />

      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onNewTask={() => handleOpenTaskModal()}
        taskCount={activeCount}
        isCollapsed={!isSidebarExpanded}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Canvas Area */}
      <main
        className={`w-full ${
          isSidebarExpanded
            ? 'md:ml-64 md:w-[calc(100%-256px)]'
            : 'md:ml-16 md:w-[calc(100%-64px)]'
        } pt-3 md:pt-24 px-3.5 py-3 md:p-8 pb-28 md:pb-8 flex-1 overflow-y-auto transition-all duration-300 ease-in-out`}
      >
        {activeTab === 'board' && (
          <KanbanView
            tasks={tasks}
            columns={columns}
            onOpenTaskModal={handleOpenTaskModal}
            onMoveTask={handleMoveTask}
            onArchiveTask={handleArchiveTask}
            onTrashTask={handleTrashTask}
            onAddColumn={handleAddColumn}
            onDeleteColumn={handleDeleteColumn}
            searchQuery={searchQuery}
          />
        )}

        {activeTab === 'planner' && (
          <PlannerView
            schedule={schedule}
            tasks={tasks}
            onUpdateSlot={handleUpdateSlot}
            onAssignTaskToSlot={handleAssignTaskToSlot}
            onClearSlot={handleClearSlot}
            onOpenTaskModal={handleOpenTaskModal}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            metrics={metrics}
            tasks={tasks}
            schedule={schedule}
          />
        )}

        {activeTab === 'archive' && (
          <ArchiveView
            tasks={tasks}
            onRestoreTask={handleRestoreTask}
            onTrashTask={handleTrashTask}
          />
        )}

        {activeTab === 'trash' && (
          <TrashView
            tasks={tasks}
            onRestoreTask={handleRestoreTask}
            onPermanentDelete={handlePermanentDelete}
            onEmptyTrash={handleEmptyTrash}
          />
        )}
      </main>

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleTrashTask}
        onArchive={handleArchiveTask}
        initialTask={editingTask}
        columns={columns}
        defaultColumnId={defaultColumnForModal}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onResetData={handleResetData}
        onExportData={handleExportData}
        onImportData={handleImportData}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
