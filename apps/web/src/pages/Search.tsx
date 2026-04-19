import React, { useMemo, useState } from 'react';
import { useTasksStore } from '@/stores/tasks';
import { useAuthStore } from '@/stores/auth';
import { TaskList } from '@/components/TaskList';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search as SearchIcon } from 'lucide-react';

export default function Search() {
  const tasks = useTasksStore(s => s.tasks);
  const user = useAuthStore(s => s.user);
  
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'active'>('all');
  const [tagFilter, setTagFilter] = useState('');

  const allTags = useMemo(() => {
    if (!user) return [];
    const tags = new Set<string>();
    tasks.forEach(t => {
      if (t.userId === user.id && !t.deleted) {
        t.tags.forEach(tag => tags.add(tag));
      }
    });
    return Array.from(tags).sort();
  }, [tasks, user]);

  const searchResults = useMemo(() => {
    if (!user) return [];
    
    return tasks.filter(task => {
      if (task.userId !== user.id) return false;
      if (task.deleted) return false;
      
      // Status filter
      if (statusFilter === 'completed' && !task.completed) return false;
      if (statusFilter === 'active' && task.completed) return false;

      // Tag filter
      if (tagFilter && !task.tags.includes(tagFilter)) return false;

      // Text search
      if (query) {
        const q = query.toLowerCase();
        const inTitle = task.title.toLowerCase().includes(q);
        const inNotes = (task.notes || '').toLowerCase().includes(q);
        if (!inTitle && !inNotes) return false;
      }

      return true;
    }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [tasks, user, query, statusFilter, tagFilter]);

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Search</h1>
        <p className="text-muted-foreground mt-1">Find tasks by text, status, or tags</p>
      </header>

      <div className="bg-card p-4 rounded-lg border border-border shadow-sm mb-8 space-y-4">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            type="text"
            placeholder="Search titles and notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 space-y-2">
            <Label>Status</Label>
            <select
              className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex-1 space-y-2">
            <Label>Tag</Label>
            <select
              className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
            >
              <option value="">All Tags</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <TaskList 
        tasks={searchResults} 
        emptyMessage={query || tagFilter || statusFilter !== 'all' ? "No tasks match your filters" : "Start searching"}
        emptySubMessage="Try adjusting your search terms or filters."
      />
    </div>
  );
}