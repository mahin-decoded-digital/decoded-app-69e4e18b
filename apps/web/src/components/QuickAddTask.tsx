import React, { useState } from 'react';
import { useTasksStore } from '@/stores/tasks';
import { useAuthStore } from '@/stores/auth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface QuickAddTaskProps {
  defaultDate: string;
}

export const QuickAddTask: React.FC<QuickAddTaskProps> = ({ defaultDate }) => {
  const [title, setTitle] = useState('');
  const user = useAuthStore(s => s.user);
  const addTask = useTasksStore(s => s.addTask);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !user) return;

    addTask({
      userId: user.id,
      title: title.trim(),
      notes: '',
      completed: false,
      date: defaultDate,
      recurring: 'none',
      dueDate: defaultDate,
      hasReminder: false,
      priority: 'medium',
      tags: [],
    });

    setTitle('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 mb-6 bg-card p-2 rounded-lg border border-border shadow-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
      <div className="flex items-center justify-center w-10 h-10 text-muted-foreground">
        <Plus className="w-5 h-5" />
      </div>
      <Input
        type="text"
        placeholder="Add a new task..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="flex-1 border-0 shadow-none focus-visible:ring-0 px-0 bg-transparent text-base"
      />
      <Button 
        type="submit" 
        size="sm" 
        disabled={!title.trim()}
        className="mr-1"
      >
        Add
      </Button>
    </form>
  );
};