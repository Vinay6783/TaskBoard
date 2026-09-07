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
import { WorkspaceModal } from './components/WorkspaceModal';
import { Task, Column, Stage, Board, DailySchedule, TimeSlot, ActiveTab } from './types';
import {
  loadTasks,
  saveTasks,
  loadColumns,
  saveColumns,
  loadBoards,
  saveBoards,
  loadSchedulesMap,
  saveSchedulesMap,
  getScheduleForDate,
  createFreshScheduleForDate,
  computeMetrics,
  createNewBoard,
  createNewStage,
} from './lib/storage';
import { INITIAL_BOARD, INITIAL_TASKS, INITIAL_SCHEDULE, INITIAL_COLUMNS } from './data/initialData';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('analytics');
  const [boards, setBoards] = useState<Board[]>(() => loadBoards());
  const [currentBoardId, setCurrentBoardId] = useState<string>(() => boards[0]?.id || INITIAL_BOARD.id);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [columns, setColumns] = useState<Column[]>([]);
  const [schedulesMap, setSchedulesMap] = useState<Record<string, DailySchedule>>({});
  const [selectedPlannerDate, setSelectedPlannerDate] = useState<string>(
    () => new Date().toISOString().split('T')[0]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);

  const isSidebarExpanded = isSidebarHovered || !isSidebarCollapsed;

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultColumnForModal, setDefaultColumnForModal] = useState('backlog');
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Initialize data on mount
  useEffect(() => {
    setTasks(loadTasks());
    const loadedB = loadBoards();
    setBoards(loadedB);
    const activeB = loadedB.find((b) => b.id === currentBoardId) || loadedB[0] || INITIAL_BOARD;
    setColumns(activeB.stages || activeB.columns || loadColumns());
    const map = loadSchedulesMap();
    setSchedulesMap(map);
  }, []);

  // Save tasks on change
  const updateTasksState = (newTasks: Task[]) => {
    setTasks(newTasks);
    saveTasks(newTasks);
  };

  const updateColumnsState = (newCols: Column[]) => {
    setColumns(newCols);
    saveColumns(newCols);
    setBoards((prev) =>
      prev.map((b) =>
        b.id === currentBoardId
          ? { ...b, stages: newCols, columns: newCols, updated_at: new Date().toISOString() }
          : b
      )
    );
  };

  const updateScheduleState = (newSched: DailySchedule) => {
    if (newSched.date) {
      const newMap = { ...schedulesMap, [newSched.date]: newSched };
      setSchedulesMap(newMap);
      saveSchedulesMap(newMap);
    }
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

  // Column (Stage) & Workspace (Board) Handlers
  const handleSelectBoard = (boardId: string) => {
    setCurrentBoardId(boardId);
    const selectedBoard = boards.find((b) => b.id === boardId);
    if (selectedBoard) {
      const boardStages = selectedBoard.stages || selectedBoard.columns || INITIAL_COLUMNS;
      setColumns(boardStages);
      saveColumns(boardStages);
    }
  };

  const handleDeleteBoard = (boardId: string) => {
    if (boards.length <= 1) {
      alert('At least one workspace board must remain.');
      return;
    }
    const updated = boards.filter((b) => b.id !== boardId);
    setBoards(updated);
    saveBoards(updated);
    if (currentBoardId === boardId) {
      const nextBoard = updated[0];
      if (nextBoard) {
        setCurrentBoardId(nextBoard.id);
        const nextStages = nextBoard.stages || nextBoard.columns || INITIAL_COLUMNS;
        setColumns(nextStages);
        saveColumns(nextStages);
      }
    }
  };

  const handleAddWorkspace = (title: string, descrip?: string) => {
    const newBoard = createNewBoard(title, descrip || '');
    setBoards((prev) => [...prev, newBoard]);
    setCurrentBoardId(newBoard.id);
    const initialStages = newBoard.stages || newBoard.columns || INITIAL_COLUMNS;
    setColumns(initialStages);
    saveColumns(initialStages);
    setActiveTab('board');
  };

  const handleAddColumn = (title: string, color?: string) => {
    const newStage = createNewStage(currentBoardId, title, columns.length, color);
    const updatedCols = [...columns, newStage];
    updateColumnsState(updatedCols);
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
  const currentSchedule = getScheduleForDate(schedulesMap, selectedPlannerDate);

  const handleUpdateSlotForDate = (dateStr: string, updatedSlot: TimeSlot) => {
    const targetSched = getScheduleForDate(schedulesMap, dateStr);
    const updatedSlots = targetSched.slots.map((s) =>
      s.id === updatedSlot.id ? updatedSlot : s
    );
    const newSched = { date: dateStr, slots: updatedSlots };
    const newMap = { ...schedulesMap, [dateStr]: newSched };
    setSchedulesMap(newMap);
    saveSchedulesMap(newMap);
  };

  const handleAssignTaskToSlotForDate = (dateStr: string, slotId: string, taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const targetSched = getScheduleForDate(schedulesMap, dateStr);
    const updatedSlots = targetSched.slots.map((s) =>
      s.id === slotId
        ? {
            ...s,
            taskId,
            customTitle: task.title,
            category: task.category,
          }
        : s
    );
    const newSched = { date: dateStr, slots: updatedSlots };
    const newMap = { ...schedulesMap, [dateStr]: newSched };
    setSchedulesMap(newMap);
    saveSchedulesMap(newMap);
  };

  const handleClearSlotForDate = (dateStr: string, slotId: string) => {
    const targetSched = getScheduleForDate(schedulesMap, dateStr);
    const updatedSlots = targetSched.slots.map((s) =>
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
    const newSched = { date: dateStr, slots: updatedSlots };
    const newMap = { ...schedulesMap, [dateStr]: newSched };
    setSchedulesMap(newMap);
    saveSchedulesMap(newMap);
  };

  const handleCustomTitleSlotForDate = (dateStr: string, slotId: string, customTitle: string, category?: string) => {
    const targetSched = getScheduleForDate(schedulesMap, dateStr);
    const updatedSlots = targetSched.slots.map((s) =>
      s.id === slotId
        ? {
            ...s,
            customTitle,
            category: category || s.category || 'Deep Work',
          }
        : s
    );
    const newSched = { date: dateStr, slots: updatedSlots };
    const newMap = { ...schedulesMap, [dateStr]: newSched };
    setSchedulesMap(newMap);
    saveSchedulesMap(newMap);
  };

  const handleAddSlotForDate = (dateStr: string, timeStr: string, customTitle?: string, category?: string) => {
    const targetSched = getScheduleForDate(schedulesMap, dateStr);
    const newSlot: TimeSlot = {
      id: `slot_${dateStr}_${Date.now()}`,
      time: timeStr,
      customTitle,
      category,
      completed: false,
    };
    const newSched = { date: dateStr, slots: [...targetSched.slots, newSlot] };
    const newMap = { ...schedulesMap, [dateStr]: newSched };
    setSchedulesMap(newMap);
    saveSchedulesMap(newMap);
  };

  const handleDeleteSlotForDate = (dateStr: string, slotId: string) => {
    const targetSched = getScheduleForDate(schedulesMap, dateStr);
    const updatedSlots = targetSched.slots.filter((s) => s.id !== slotId);
    const newSched = { date: dateStr, slots: updatedSlots };
    const newMap = { ...schedulesMap, [dateStr]: newSched };
    setSchedulesMap(newMap);
    saveSchedulesMap(newMap);
  };

  const handleEditSlotTimeForDate = (dateStr: string, slotId: string, newTimeLabel: string) => {
    const targetSched = getScheduleForDate(schedulesMap, dateStr);
    const updatedSlots = targetSched.slots.map((s) =>
      s.id === slotId ? { ...s, time: newTimeLabel } : s
    );
    const newSched = { date: dateStr, slots: updatedSlots };
    const newMap = { ...schedulesMap, [dateStr]: newSched };
    setSchedulesMap(newMap);
    saveSchedulesMap(newMap);
  };

  const handleSaveSlotForDate = (dateStr: string, slot: TimeSlot) => {
    const targetSched = getScheduleForDate(schedulesMap, dateStr);
    const exists = targetSched.slots.some((s) => s.id === slot.id);
    const updatedSlots = exists
      ? targetSched.slots.map((s) => (s.id === slot.id ? slot : s))
      : [...targetSched.slots, slot];
    const newSched = { date: dateStr, slots: updatedSlots };
    const newMap = { ...schedulesMap, [dateStr]: newSched };
    setSchedulesMap(newMap);
    saveSchedulesMap(newMap);
  };

  const handleResetDayForDate = (dateStr: string) => {
    const fresh = createFreshScheduleForDate(dateStr);
    const newMap = { ...schedulesMap, [dateStr]: fresh };
    setSchedulesMap(newMap);
    saveSchedulesMap(newMap);
  };

  // Reset, Export, Import Handlers
  const handleResetData = () => {
    updateTasksState(INITIAL_TASKS);
    updateColumnsState(INITIAL_COLUMNS);
    const map = loadSchedulesMap();
    setSchedulesMap(map);
  };

  const handleExportData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(
      JSON.stringify({ tasks, columns, schedulesMap }, null, 2)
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
      if (parsed.schedulesMap && typeof parsed.schedulesMap === 'object') {
        setSchedulesMap(parsed.schedulesMap);
        saveSchedulesMap(parsed.schedulesMap);
      }
    } catch (e) {
      alert('Invalid JSON backup file.');
    }
  };

  // Counts for sidebar badges
  const activeCount = tasks.filter((t) => !t.archived && !t.trashed).length;
  const archiveCount = tasks.filter((t) => t.archived && !t.trashed).length;
  const trashCount = tasks.filter((t) => t.trashed).length;

  const metrics = computeMetrics(tasks, currentSchedule);

  const activeBoard = boards.find((b) => b.id === currentBoardId) || boards[0] || INITIAL_BOARD;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 antialiased flex flex-col font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewTask={() => handleOpenTaskModal()}
        onAddWorkspace={() => setIsWorkspaceModalOpen(true)}
        boards={boards}
        currentBoardId={currentBoardId}
        onSelectBoard={handleSelectBoard}
        onDeleteBoard={handleDeleteBoard}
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
            boards={boards}
            activeBoard={activeBoard}
            onSelectBoard={handleSelectBoard}
            onOpenTaskModal={handleOpenTaskModal}
            onMoveTask={handleMoveTask}
            onArchiveTask={handleArchiveTask}
            onTrashTask={handleTrashTask}
            onAddColumn={handleAddColumn}
            onAddWorkspace={() => setIsWorkspaceModalOpen(true)}
            onDeleteColumn={handleDeleteColumn}
            searchQuery={searchQuery}
          />
        )}

        {activeTab === 'planner' && (
          <PlannerView
            selectedDate={selectedPlannerDate}
            onDateChange={setSelectedPlannerDate}
            schedule={currentSchedule}
            schedulesMap={schedulesMap}
            tasks={tasks}
            boards={boards}
            currentBoardId={currentBoardId}
            columns={columns}
            onUpdateSlot={handleUpdateSlotForDate}
            onSaveSlot={handleSaveSlotForDate}
            onAssignTaskToSlot={handleAssignTaskToSlotForDate}
            onClearSlot={handleClearSlotForDate}
            onCustomTitleSlot={handleCustomTitleSlotForDate}
            onAddSlot={handleAddSlotForDate}
            onDeleteSlot={handleDeleteSlotForDate}
            onEditSlotTime={handleEditSlotTimeForDate}
            onResetDay={handleResetDayForDate}
            onOpenTaskModal={handleOpenTaskModal}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            metrics={metrics}
            tasks={tasks}
            schedule={currentSchedule}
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

      <WorkspaceModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
        onSave={(title, descrip) => handleAddWorkspace(title, descrip)}
      />
    </div>
  );
}
