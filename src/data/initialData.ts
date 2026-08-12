import { Board, Stage, Task, DailySchedule } from '../types';

const nowISO = new Date().toISOString();

export const INITIAL_COLUMNS: Stage[] = [
  { id: 'backlog', board_id: 'board-main-01', title: 'Backlog', position: 1, created_at: nowISO, updated_at: nowISO, color: '#747878' },
  { id: 'pending', board_id: 'board-main-01', title: 'Pending', position: 2, created_at: nowISO, updated_at: nowISO, color: '#ffdbca' },
  { id: 'in-progress', board_id: 'board-main-01', title: 'In Progress', position: 3, created_at: nowISO, updated_at: nowISO, color: '#e0e5cc' },
  { id: 'done', board_id: 'board-main-01', title: 'Done', position: 4, created_at: nowISO, updated_at: nowISO, color: '#5c614d' },
];

export const INITIAL_BOARD: Board = {
  id: 'board-main-01',
  user_id: 'usr_default_01',
  title: 'Main Product Strategy',
  descrip: 'Analog Intent personal focus board and workspace kanban',
  created_at: nowISO,
  updated_at: nowISO,
  stages: INITIAL_COLUMNS,
  columns: INITIAL_COLUMNS,
};

const todayStr = new Date().toISOString().split('T')[0];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Draft Q3 Product Roadmap & Focus Pillars',
    description: 'Outline key focus areas for product development, design updates, and user retention strategies.',
    columnId: 'in-progress',
    priority: 'high',
    category: 'Deep Work',
    dueDate: todayStr,
    estimatedHours: 3,
    actualHours: 2,
    checklist: [
      { id: 'c1', text: 'Gather metrics from Q2 launch', completed: true },
      { id: 'c2', text: 'Synthesize user feedback notes', completed: true },
      { id: 'c3', text: 'Finalize 3 core strategic themes', completed: false },
    ],
    archived: false,
    trashed: false,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'task-2',
    title: 'Design Tactile Component Library Tokens',
    description: 'Refine color tokens, borders, and Garamond typography rules across all UI components.',
    columnId: 'in-progress',
    priority: 'urgent',
    category: 'Deep Work',
    dueDate: todayStr,
    estimatedHours: 2,
    actualHours: 1.5,
    checklist: [
      { id: 'c1', text: 'Set palette values for surface-container', completed: true },
      { id: 'c2', text: 'Test contrast ratios on Garamond headlines', completed: true },
      { id: 'c3', text: 'Export CSS variable definitions', completed: false },
    ],
    archived: false,
    trashed: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'task-3',
    title: 'Review Weekly Operational Budget & Expenses',
    description: 'Reconcile software subscriptions and hardware maintenance invoices for August.',
    columnId: 'pending',
    priority: 'medium',
    category: 'Admin & Ops',
    dueDate: todayStr,
    estimatedHours: 1.5,
    actualHours: 0,
    checklist: [
      { id: 'c1', text: 'Collect cloud server bills', completed: true },
      { id: 'c2', text: 'Update expense ledger sheet', completed: false },
    ],
    archived: false,
    trashed: false,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'task-4',
    title: 'Prepare Weekly Intentions & Time Slot Audit',
    description: 'Allocate available focus hours for upcoming deep work sprints and review daily completion rate.',
    columnId: 'pending',
    priority: 'medium',
    category: 'Planning',
    dueDate: todayStr,
    estimatedHours: 1,
    actualHours: 0,
    checklist: [
      { id: 'c1', text: 'Audit calendar time blocks', completed: true },
      { id: 'c2', text: 'Identify focus bottlenecks', completed: false },
    ],
    archived: false,
    trashed: false,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'task-5',
    title: 'Refactor Local State & Persistence Engine',
    description: 'Ensure smooth JSON serialization, auto-save triggers, and recovery from offline states.',
    columnId: 'done',
    priority: 'high',
    category: 'Deep Work',
    dueDate: todayStr,
    estimatedHours: 2.5,
    actualHours: 2.5,
    checklist: [
      { id: 'c1', text: 'Implement storage helper module', completed: true },
      { id: 'c2', text: 'Verify streak calculation algorithm', completed: true },
    ],
    archived: false,
    trashed: false,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    completedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'task-6',
    title: 'Archive Q1 Strategy Documents',
    description: 'Clean up outdated project briefs and move them to paper archive storage.',
    columnId: 'backlog',
    priority: 'low',
    category: 'Admin & Ops',
    dueDate: '',
    estimatedHours: 1,
    actualHours: 0,
    checklist: [],
    archived: false,
    trashed: false,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
];

export const DEFAULT_TIME_SLOTS = [
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
];

export const INITIAL_SCHEDULE: DailySchedule = {
  date: todayStr,
  slots: [
    { id: 'slot-1', time: '08:00 AM', taskId: 'task-4', customTitle: 'Prepare Weekly Intentions', category: 'Planning', completed: true },
    { id: 'slot-2', time: '09:00 AM', taskId: 'task-1', customTitle: 'Draft Q3 Product Roadmap', category: 'Deep Work', completed: true },
    { id: 'slot-3', time: '10:00 AM', taskId: 'task-1', customTitle: 'Draft Q3 Product Roadmap (Cont.)', category: 'Deep Work', completed: true },
    { id: 'slot-4', time: '11:00 AM', taskId: 'task-2', customTitle: 'Design Tactile Component Library', category: 'Deep Work', completed: true },
    { id: 'slot-5', time: '12:00 PM', customTitle: 'Midday Reset & Brief Walk', category: 'Admin & Ops', completed: true },
    { id: 'slot-6', time: '01:00 PM', taskId: 'task-3', customTitle: 'Review Weekly Operational Budget', category: 'Admin & Ops', completed: false },
    { id: 'slot-7', time: '02:00 PM', customTitle: 'Async Client Communication', category: 'Admin & Ops', completed: false },
    { id: 'slot-8', time: '03:00 PM', customTitle: 'System Testing & QA Review', category: 'Deep Work', completed: false },
    { id: 'slot-9', time: '04:00 PM', customTitle: 'Daily Wrap-up & Tomorrow Planning', category: 'Planning', completed: false },
  ],
};
