export type User = {
  id: string;
  email: string;
  name: string;
};

export type TaskPriority = 'low' | 'medium' | 'high';
export type RecurringRule = 'none' | 'daily' | 'weekly';

export interface Task {
  id: string;
  userId: string;
  title: string;
  notes: string;
  completed: boolean;
  date: string; // YYYY-MM-DD
  deleted: boolean;
  deletedAt?: string;
  recurring: RecurringRule;
  dueDate: string; // YYYY-MM-DD
  hasReminder: boolean;
  priority: TaskPriority;
  tags: string[];
  order: number;
  createdAt: string;
  updatedAt: string;
}
