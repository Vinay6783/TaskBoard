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

export interface Stage {
  id: string; // PK
  board_id: string; // FK -> Board, cascade delete
  title: string;
  position: number; // UNIQUE(board_id, position)
  created_at: string;
  updated_at: string;
  color?: string; // Optional UI accent color
}

// Column alias for UI compatibility
export type Column = Stage;

export interface Board {
  id: string; // PK
  user_id: string; // FK -> User, cascade delete
  title: string;
  descrip: string;
  created_at: string;
  updated_at: string;
  stages?: Stage[];
  columns?: Stage[]; // for UI compatibility
}

export interface TimeSlot {
  id: string;
  time: string; // Display label e.g. '08:00 AM' or '08:00 AM - 08:30 AM (30m)'
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  startMinutes?: number; // Minutes from 00:00 (e.g. 540 for 09:00 AM)
  endMinutes?: number;   // Minutes from 00:00 (e.g. 570 for 09:30 AM)
  taskId?: string;
  customTitle?: string;
  category?: string;
  color?: string;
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
