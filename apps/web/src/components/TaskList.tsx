import React from 'react';
import { Task } from '@/types';
import { TaskItem } from './TaskItem';
import { CheckCircle } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  isTrashView?: boolean;
  emptyMessage?: string;
  emptySubMessage?: string;
}

export const TaskList: React.FC<TaskListProps> = ({ 
  tasks, 
  isTrashView = false,
  emptyMessage = "No tasks found",
  emptySubMessage = "You're all caught up for now."
}) => {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-border rounded-lg bg-card/50">
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="w-8 h-8 opacity-80" />
        </div>
        <h3 className="text-lg font-medium text-foreground">{emptyMessage}</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          {emptySubMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map(task => (
        <TaskItem key={task.id} task={task} isTrashView={isTrashView} />
      ))}
    </div>
  );
};
