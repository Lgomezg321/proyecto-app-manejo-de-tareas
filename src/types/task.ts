export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  label: string | null;
  label_color: string;
  due_date: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface Column {
  id: TaskStatus;
  title: string;
  color: string;
}

export const COLUMNS: Column[] = [
  { id: 'todo', title: 'Por hacer', color: '#8B5CF6' },
  { id: 'in_progress', title: 'En Progreso', color: '#06B6D4' },
  { id: 'completed', title: 'Completado', color: '#10B981' },
];

export const LABEL_COLORS = [
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#EC4899', // Magenta
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#EF4444', // Red
];
