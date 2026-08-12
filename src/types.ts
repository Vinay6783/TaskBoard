export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  columnId: string;
  priority: Priority;
  category: string;
  dueDate: string;
  estimatedHours: number;
  actualHours?: number;
  checklist: ChecklistItem[];
  archived: boolean;
  trashed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface Column {
  id: string;
  title: string;
  color?: string;
}

export interface Board {
  id: string;
  name: string;
  description: string;
  columns: Column[];
}

export interface TimeSlot {
  id: string;
  time: string; // e.g., '08:00 AM'
  taskId?: string;
  customTitle?: string;
  category?: string;
  completed: boolean;
  notes?: string;
}

export interface DailySchedule {
  date: string; // YYYY-MM-DD
  slots: TimeSlot[];
}

export type ActiveTab = 'board' | 'planner' | 'analytics' | 'archive' | 'trash';

export interface ConsistencyMetrics {
  score: number;
  percentile: string;
  streakDays: number;
  weeklyTrend: { day: string; dateStr: string; value: number; max: number }[];
  focusDistribution: { category: string; percentage: number; colorClass: string }[];
  summaryText: string;
}
