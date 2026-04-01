import { useState, useEffect, useRef } from 'react';
import { LogOut, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Database } from '../lib/supabase';
import { Column } from './Column';

type Task = Database['public']['Tables']['tasks']['Row'];
type UserPresence = Database['public']['Tables']['user_presence']['Row'];

const COLUMNS = [
  { id: 'todo', title: 'To Do', color: 'bg-gray-400' },
  { id: 'in_progress', title: 'In Progress', color: 'bg-blue-500' },
  { id: 'done', title: 'Done', color: 'bg-green-500' },
];

const USER_COLORS = [
  '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316'
];

export function Board() {
  const { user, signOut } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [boardId, setBoardId] = useState<string>('');
  const [presence, setPresence] = useState<UserPresence[]>([]);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const boardRef = useRef<HTMLDivElement>(null);
  const userColor = useRef(USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)]);

  useEffect(() => {
    if (!user) return;

    const initBoard = async () => {
      let { data: boards } = await supabase
        .from('boards')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (!boards) {
        const { data: newBoard, error } = await supabase
          .from('boards')
          .insert({ title: 'My Collaboration Board', created_by: user.id })
          .select()
          .single();

        if (error) {
          console.error('Error creating board:', error);
          return;
        }
        boards = newBoard;
      }

      setBoardId(boards.id);
      loadTasks(boards.id);
      setupRealtimeSubscriptions(boards.id);
    };

    initBoard();
  }, [user]);

  const loadTasks = async (boardId: string) => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('board_id', boardId)
      .order('position');

    if (error) {
      console.error('Error loading tasks:', error);
      return;
    }

    setTasks(data || []);
  };

  const setupRealtimeSubscriptions = (boardId: string) => {
    const tasksChannel = supabase
      .channel('tasks-channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `board_id=eq.${boardId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setTasks((prev) => [...prev, payload.new as Task]);
          } else if (payload.eventType === 'UPDATE') {
            setTasks((prev) =>
              prev.map((task) =>
                task.id === payload.new.id ? (payload.new as Task) : task
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setTasks((prev) => prev.filter((task) => task.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    const presenceChannel = supabase
      .channel('presence-channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_presence',
          filter: `board_id=eq.${boardId}`,
        },
        async () => {
          const { data } = await supabase
            .from('user_presence')
            .select('*')
            .eq('board_id', boardId)
            .neq('user_id', user?.id || '');
          setPresence(data || []);
        }
      )
      .subscribe();

    if (user) {
      supabase
        .from('user_presence')
        .upsert({
          board_id: boardId,
          user_id: user.id,
          user_email: user.email || 'Anonymous',
          color: userColor.current,
          cursor_x: 0,
          cursor_y: 0,
          last_seen: new Date().toISOString(),
        })
        .then();
    }

    return () => {
      tasksChannel.unsubscribe();
      presenceChannel.unsubscribe();
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!boardRef.current || !user || !boardId) return;

    const rect = boardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCursorPosition({ x, y });

    supabase
      .from('user_presence')
      .update({
        cursor_x: x,
        cursor_y: y,
        last_seen: new Date().toISOString(),
      })
      .eq('board_id', boardId)
      .eq('user_id', user.id)
      .then();
  };

  const handleAddTask = async (status: string) => {
    if (!boardId || !user) return;

    const maxPosition = Math.max(
      ...tasks.filter((t) => t.status === status).map((t) => t.position),
      -1
    );

    const { error } = await supabase.from('tasks').insert({
      board_id: boardId,
      title: 'New Task',
      description: '',
      status,
      position: maxPosition + 1,
      created_by: user.id,
    });

    if (error) {
      console.error('Error adding task:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);

    if (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('taskId', task.id);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedTask) {
      return;
    }

    if (draggedTask.status === newStatus) {
      setDraggedTask(null);
      return;
    }

    const tasksInNewColumn = tasks.filter((t) => t.status === newStatus);
    const newPosition = tasksInNewColumn.length;

    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus, position: newPosition })
      .eq('id', draggedTask.id);

    if (error) {
      console.error('Error updating task:', error);
    }

    setDraggedTask(null);
  };

  const getTasksByStatus = (status: string) => {
    return tasks.filter((task) => task.status === status);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Collaboration Board</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users className="w-4 h-4" />
              <span>{presence.length + 1} online</span>
            </div>
            <div className="text-sm text-gray-600">
              {user?.email}
            </div>
            <button
              onClick={() => signOut()}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main
        ref={boardRef}
        onMouseMove={handleMouseMove}
        className="relative max-w-7xl mx-auto px-6 py-8"
      >
        <div className="flex gap-6 overflow-x-auto pb-4">
          {COLUMNS.map((column) => (
            <Column
              key={column.id}
              title={column.title}
              status={column.id}
              tasks={getTasksByStatus(column.id)}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              color={column.color}
            />
          ))}
        </div>

        {presence.map((p) => (
          <div
            key={p.id}
            className="pointer-events-none absolute transition-all duration-100"
            style={{
              left: `${p.cursor_x}px`,
              top: `${p.cursor_y}px`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div
              className="w-4 h-4 rounded-full border-2 border-white shadow-lg"
              style={{ backgroundColor: p.color }}
            />
            <div
              className="mt-1 px-2 py-1 rounded text-xs text-white font-medium whitespace-nowrap shadow-lg"
              style={{ backgroundColor: p.color }}
            >
              {p.user_email.split('@')[0]}
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}
