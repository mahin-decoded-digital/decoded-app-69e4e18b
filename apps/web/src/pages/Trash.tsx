import React, { useMemo } from 'react';
import { useTasksStore } from '@/stores/tasks';
import { useAuthStore } from '@/stores/auth';
import { TaskList } from '@/components/TaskList';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

export default function Trash() {
  const tasks = useTasksStore(s => s.tasks);
  const hardDeleteTask = useTasksStore(s => s.hardDeleteTask);
  const user = useAuthStore(s => s.user);

  const trashTasks = useMemo(() => {
    if (!user) return [];
    
    return tasks
      .filter(task => task.userId === user.id && task.deleted)
      .sort((a, b) => (b.deletedAt || '').localeCompare(a.deletedAt || ''));
  }, [tasks, user]);

  const handleEmptyTrash = () => {
    trashTasks.forEach(task => hardDeleteTask(task.id));
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <header className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trash</h1>
          <p className="text-muted-foreground mt-1">Recover or permanently delete tasks</p>
        </div>
        {trashTasks.length > 0 && (
          <Button variant="destructive" onClick={handleEmptyTrash} className="flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            Empty Trash
          </Button>
        )}
      </header>

      <TaskList 
        tasks={trashTasks} 
        isTrashView={true}
        emptyMessage="Trash is empty"
        emptySubMessage="Deleted tasks will appear here for recovery."
      />
    </div>
  );
}