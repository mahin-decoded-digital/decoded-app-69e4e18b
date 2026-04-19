import React, { useMemo } from 'react';
import { useTasksStore } from '@/stores/tasks';
import { useAuthStore } from '@/stores/auth';
import { getTodayString } from '@/lib/date-utils';
import { TaskList } from '@/components/TaskList';
import { QuickAddTask } from '@/components/QuickAddTask';

export default function Upcoming() {
  const tasks = useTasksStore(s => s.tasks);
  const user = useAuthStore(s => s.user);
  const todayStr = getTodayString();

  const upcomingTasks = useMemo(() => {
    if (!user) return [];
    
    let filtered = tasks.filter(task => {
      if (task.userId !== user.id) return false;
      if (task.deleted) return false;
      return task.date > todayStr;
    });

    return filtered.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.order - b.order;
    });
  }, [tasks, user, todayStr]);

  // For Upcoming, we default new tasks to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Upcoming</h1>
        <p className="text-muted-foreground mt-1">Scheduled tasks for tomorrow and beyond</p>
      </header>

      <QuickAddTask defaultDate={tomorrowStr} />
      
      <TaskList 
        tasks={upcomingTasks} 
        emptyMessage="Nothing scheduled"
        emptySubMessage="You have no upcoming tasks scheduled."
      />
    </div>
  );
}