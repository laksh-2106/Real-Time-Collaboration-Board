import { Plus } from 'lucide-react';
import { TaskCard } from './TaskCard';
import { Database } from '../lib/supabase';

type Task = Database['public']['Tables']['tasks']['Row'];

interface ColumnProps {
  title: string;
  status: string;
  tasks: Task[];
  onAddTask: (status: string) => void;
  onDeleteTask: (id: string) => void;
  onDragStart: (e: React.DragEvent, task: Task) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, status: string) => void;
  color: string;
}

export function Column({
  title,
  status,
  tasks,
  onAddTask,
  onDeleteTask,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  color,
}: ColumnProps) {
  return (
    <div className="flex-1 min-w-[300px] bg-gray-50 rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${color}`}></div>
          <h2 className="font-semibold text-gray-900">{title}</h2>
          <span className="bg-gray-200 text-gray-700 text-xs font-medium px-2 py-1 rounded-full">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(status)}
          className="text-gray-500 hover:text-blue-600 transition-colors p-1.5 hover:bg-white rounded-lg"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div
        onDragOver={onDragOver}
        onDrop={(e) => {
          e.stopPropagation();
          onDrop(e, status);
        }}
        className="space-y-3 min-h-[200px]"
      >
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onDelete={onDeleteTask}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        ))}
      </div>
    </div>
  );
}
