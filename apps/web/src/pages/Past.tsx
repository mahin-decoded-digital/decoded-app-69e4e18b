import React, { useMemo } from 'react';
import { useTasksStore } from '@/stores/tasks';
import { useAuthStore } from '@/stores/auth';
import { getTodayString } from '@/lib/date-utils';
import { TaskList } from '@/components/TaskList';

export default function Past() {
  const tasks = useTasksStore(s => s.tasks);
  const user = useAuthStore(s => s.user);
  const todayStr = getTodayString();

  const pastTasks = useMemo(() => {
    if (!user) return [];
    
    let filtered = tasks.filter(task => {
      if (task.userId !== user.id) return false;
      if (task.deleted) return false;
      
      // Past view shows tasks completed before today, OR tasks from before today that were completed
      // Since incomplete overdue tasks show in Today, we'll just show all completed tasks here
      // and maybe incomplete ones from the past if they want a true history, but let's stick to:
      // any task with date < today that is completed, or any completed task.
      return task.completed && task.date < todayStr;
    });

    return filtered.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
  }, [tasks, user, todayStr]);

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Past</h1>
        <p className="text-muted-foreground mt-1">History of your completed routines</p>
      </header>

      <TaskList 
        tasks={pastTasks} 
        emptyMessage="No past tasks"
        emptySubMessage="Your completed history will appear here."
      />
    </div>
  );
}