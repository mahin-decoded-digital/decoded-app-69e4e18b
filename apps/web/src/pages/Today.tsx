import React, { useMemo } from 'react';
import { useTasksStore } from '@/stores/tasks';
import { useAuthStore } from '@/stores/auth';
import { getTodayString } from '@/lib/date-utils';
import { TaskList } from '@/components/TaskList';
import { QuickAddTask } from '@/components/QuickAddTask';

export default function Today() {
  const tasks = useTasksStore(s => s.tasks);
  const user = useAuthStore(s => s.user);
  const todayStr = getTodayString();

  const todayTasks = useMemo(() => {
    if (!user) return [];
    
    let filtered = tasks.filter(task => {
      if (task.userId !== user.id) return false;
      if (task.deleted) return false;
      
      const isOverdueAndIncomplete = !task.completed && task.date < todayStr;
      const isToday = task.date === todayStr;
      
      return isOverdueAndIncomplete || isToday;
    });

    return filtered.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.order - b.order;
    });
  }, [tasks, user, todayStr]);

  const completedCount = todayTasks.filter(t => t.completed).length;
  const totalCount = todayTasks.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Today</h1>
        <p className="text-muted-foreground mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        
        {totalCount > 0 && (
          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-medium text-muted-foreground w-12 text-right">
              {progress}%
            </span>
          </div>
        )}
      </header>

      <QuickAddTask defaultDate={todayStr} />
      
      <TaskList 
        tasks={todayTasks} 
        emptyMessage="Your day is clear"
        emptySubMessage="Enjoy your free time, or add a new task above."
      />
    </div>
  );
}