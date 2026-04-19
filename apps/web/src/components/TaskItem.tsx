import React, { useState } from 'react';
import { Task } from '@/types';
import { useTasksStore } from '@/stores/tasks';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {Edit2, Trash2, RotateCcw, X, GripVertical, Calendar, Repeat, Bell} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TaskDialog } from './TaskDialog';

interface TaskItemProps {
  task: Task;
  isTrashView?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, isTrashView = false }) => {
  const updateTask = useTasksStore(s => s.updateTask);
  const deleteTask = useTasksStore(s => s.deleteTask);
  const restoreTask = useTasksStore(s => s.restoreTask);
  const hardDeleteTask = useTasksStore(s => s.hardDeleteTask);
  const reorderTasks = useTasksStore(s => s.reorderTasks);

  const [isEditing, setIsEditing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleToggle = () => {
    if (isTrashView) return;
    updateTask(task.id, { completed: !task.completed });
  };

  const priorityColors = {
    low: 'bg-blue-100 text-blue-800 border-blue-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    high: 'bg-red-100 text-red-800 border-red-200',
  };

  const handleDragStart = (e: React.DragEvent) => {
    if (isTrashView) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('text/plain', task.id);
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    setIsDragOver(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (isTrashView) return;
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    if (isTrashView) return;
    e.preventDefault();
    setIsDragOver(false);
    const draggedId = e.dataTransfer.getData('text/plain');
    if (draggedId && draggedId !== task.id) {
      reorderTasks(draggedId, task.id);
    }
  };

  return (
    <>
      <div
        draggable={!isTrashView}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "group flex items-start gap-3 p-4 bg-card border rounded-lg transition-all shadow-sm",
          isDragging ? "opacity-40 scale-[0.99] border-primary" : "border-border hover:border-border/80",
          isDragOver ? "border-primary border-dashed bg-primary/5" : "",
          task.completed && !isTrashView ? "opacity-75 bg-muted/50" : ""
        )}
      >
        {!isTrashView && (
          <div className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground/50 hover:text-muted-foreground">
            <GripVertical className="w-5 h-5" />
          </div>
        )}

        {!isTrashView && (
          <div className="mt-1 flex-shrink-0">
            <Checkbox 
              checked={task.completed} 
              onChange={handleToggle} 
              className={cn("w-5 h-5 rounded-full transition-all", task.completed ? "bg-primary" : "")} 
            />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className={cn(
                "font-medium text-base leading-tight break-words",
                task.completed && !isTrashView ? "line-through text-muted-foreground" : "text-foreground"
              )}>
                {task.title}
              </h3>
              {task.notes && (
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2 break-words">
                  {task.notes}
                </p>
              )}
            </div>
            
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {isTrashView ? (
                <>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-100" onClick={() => restoreTask(task.id)} title="Restore">
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => hardDeleteTask(task.id)} title="Delete Permanently">
                    <X className="w-4 h-4" />
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => setIsEditing(true)}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteTask(task.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className={cn("text-xs font-medium px-2 py-0.5 border", priorityColors[task.priority])}>
              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
            </Badge>

            {task.recurring !== 'none' && (
              <div className="flex items-center text-xs text-muted-foreground gap-1 bg-secondary px-2 py-1 rounded-md" title={`Repeats ${task.recurring}`}>
                <Repeat className="w-3 h-3" />
              </div>
            )}

            {task.hasReminder && (
              <div className="flex items-center text-xs text-muted-foreground gap-1 bg-secondary px-2 py-1 rounded-md" title="Reminder set">
                <Bell className="w-3 h-3" />
              </div>
            )}

            {!isTrashView && task.date && (
              <div className="flex items-center text-xs text-muted-foreground gap-1 bg-secondary px-2 py-1 rounded-md">
                <Calendar className="w-3 h-3" />
                {new Date(task.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </div>
            )}

            {task.tags.map(tag => (
              <span key={tag} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-md before:content-['#'] before:opacity-50">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <TaskDialog 
        open={isEditing} 
        onOpenChange={setIsEditing} 
        taskToEdit={task} 
      />
    </>
  );
};