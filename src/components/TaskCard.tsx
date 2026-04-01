import { GripVertical, Trash2 } from 'lucide-react';
import { Database } from '../lib/supabase';

type Task = Database['public']['Tables']['tasks']['Row'];

interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, task: Task) => void;
  onDragEnd: () => void;
}

export function TaskCard({ task, onDelete, onDragStart, onDragEnd }: TaskCardProps) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onDragEnd={onDragEnd}
      className="group bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 p-4 cursor-move border border-gray-200 hover:border-blue-300"
    >
      <div className="flex items-start gap-3">
        <div className="text-gray-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical className="w-4 h-4" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 mb-1 break-words">
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-gray-600 break-words">
              {task.description}
            </p>
          )}
        </div>

        <button
          onClick={() => onDelete(task.id)}
          className="text-gray-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
