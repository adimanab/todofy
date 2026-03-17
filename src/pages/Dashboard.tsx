import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Todo } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  LogOut, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Calendar,
  Filter,
  Search,
  LayoutGrid,
  List as ListIcon,
  ChevronRight,
  Pencil,
  X,
  Check
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    text: string;
    priority: Todo['priority'];
    createdAt: string;
  }>({ text: '', priority: 'medium', createdAt: '' });
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('zen_todo_user');
    if (!storedUser) {
      navigate('/auth');
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    const storedTodos = JSON.parse(localStorage.getItem(`zen_todos_${parsedUser.id}`) || '[]');
    setTodos(storedTodos);
  }, [navigate]);

  const saveTodos = (updatedTodos: Todo[]) => {
    if (!user) return;
    setTodos(updatedTodos);
    localStorage.setItem(`zen_todos_${user.id}`, JSON.stringify(updatedTodos));
  };

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim() || !user) return;

    const todo: Todo = {
      id: crypto.randomUUID(),
      userId: user.id,
      text: newTodo.trim(),
      completed: false,
      createdAt: Date.now(),
      priority: 'low'
    };

    saveTodos([todo, ...todos]);
    setNewTodo('');
  };

  const toggleTodo = (id: string) => {
    saveTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const updatePriority = (id: string) => {
    const priorities: Todo['priority'][] = ['low', 'medium', 'high'];
    saveTodos(todos.map(t => {
      if (t.id === id) {
        const currentIndex = priorities.indexOf(t.priority);
        const nextIndex = (currentIndex + 1) % priorities.length;
        return { ...t, priority: priorities[nextIndex] };
      }
      return t;
    }));
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditForm({
      text: todo.text,
      priority: todo.priority,
      createdAt: new Date(todo.createdAt).toISOString().slice(0, 16) // Format for datetime-local
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const saveEdit = (id: string) => {
    saveTodos(todos.map(t => {
      if (t.id === id) {
        return {
          ...t,
          text: editForm.text,
          priority: editForm.priority,
          createdAt: new Date(editForm.createdAt).getTime()
        };
      }
      return t;
    }));
    setEditingId(null);
  };

  const deleteTodo = (id: string) => {
    saveTodos(todos.filter(t => t.id !== id));
  };

  const logout = () => {
    localStorage.removeItem('zen_todo_user');
    navigate('/auth');
  };

  const filteredTodos = todos
    .filter(t => {
      if (filter === 'active') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    })
    .filter(t => t.text.toLowerCase().includes(search.toLowerCase()));

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Navbar */}
      <nav className="sticky top-0 z-10 glass px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 leading-tight">Todofy</h1>
            <p className="text-xs text-slate-500">Welcome back, {user.name.split(' ')[0]}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={logout} className="text-slate-500">
            <LogOut size={18} className="mr-2" />
            Sign Out
          </Button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div className="mb-12">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-bold tracking-tight text-slate-900 mb-2"
          >
            My Tasks
          </motion.h2>
          <p className="text-slate-500">You have {stats.active} tasks remaining for today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {[
            { label: 'Total Tasks', value: stats.total, color: 'bg-blue-50 text-blue-600' },
            { label: 'Completed', value: stats.completed, color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Active', value: stats.active, color: 'bg-amber-50 text-amber-600' }
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm cursor-default"
            >
              <p className="text-sm font-medium text-slate-500 mb-1">{stat.label}</p>
              <p className={cn("text-3xl font-bold", stat.color.split(' ')[1])}>{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Action Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <form onSubmit={addTodo} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Plus className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Add a new task..."
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 transition-all shadow-sm"
              />
            </div>
            <Button type="submit" className="rounded-2xl px-6">
              Add
            </Button>
          </form>

          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-slate-900 transition-all w-40 md:w-auto"
              />
            </div>
            <div className="flex p-1 bg-white border border-slate-200 rounded-2xl">
              {(['all', 'active', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "px-4 py-1.5 text-xs font-semibold rounded-xl transition-all capitalize cursor-pointer",
                    filter === f ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Todo List */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTodos.length > 0 ? (
              filteredTodos.map((todo) => (
                <motion.div
                  key={todo.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "group flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md hover:border-slate-200 cursor-default",
                    todo.completed && !editingId && "opacity-60"
                  )}
                >
                  {editingId === todo.id ? (
                    <div className="flex-1 flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="text"
                          value={editForm.text}
                          onChange={(e) => setEditForm({ ...editForm, text: e.target.value })}
                          className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                          placeholder="Task description"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <select
                            value={editForm.priority}
                            onChange={(e) => setEditForm({ ...editForm, priority: e.target.value as Todo['priority'] })}
                            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                          <input
                            type="datetime-local"
                            value={editForm.createdAt}
                            onChange={(e) => setEditForm({ ...editForm, createdAt: e.target.value })}
                            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={cancelEditing} className="text-slate-500">
                          <X size={16} className="mr-1" /> Cancel
                        </Button>
                        <Button size="sm" onClick={() => saveEdit(todo.id)}>
                          <Check size={16} className="mr-1" /> Save Changes
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button 
                        onClick={() => toggleTodo(todo.id)}
                        className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 cursor-pointer",
                          todo.completed 
                            ? "bg-emerald-500 border-emerald-500 text-white" 
                            : "border-slate-200 text-transparent hover:border-slate-400"
                        )}
                      >
                        <CheckCircle2 size={14} />
                      </button>
                      
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "font-medium text-slate-900 truncate transition-all",
                          todo.completed && "line-through text-slate-400"
                        )}>
                          {todo.text}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1">
                            <Calendar size={10} />
                            {new Date(todo.createdAt).toLocaleString()}
                          </span>
                          <button 
                            onClick={() => updatePriority(todo.id)}
                            className={cn(
                              "text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full transition-all hover:scale-105 active:scale-95 cursor-pointer",
                              todo.priority === 'high' ? "bg-red-50 text-red-600 border border-red-100" :
                              todo.priority === 'medium' ? "bg-blue-50 text-blue-600 border border-blue-100" :
                              "bg-slate-50 text-slate-600 border border-slate-200"
                            )}
                            title="Click to change priority"
                          >
                            {todo.priority}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => startEditing(todo)}
                          className="p-2 text-slate-300 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                          title="Edit Task"
                        >
                          <Pencil size={18} />
                        </button>
                        <button 
                          onClick={() => deleteTodo(todo.id)}
                          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                          title="Delete Task"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200 cursor-default"
              >
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ListIcon className="text-slate-300" size={32} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">No tasks found</h3>
                <p className="text-slate-500">Try adjusting your filters or add a new task above.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
