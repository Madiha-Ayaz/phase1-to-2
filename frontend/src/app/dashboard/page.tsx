'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TaskCard } from '@/components/TaskCard';
import { AddTaskModal } from '@/components/AddTaskModal';
import { Header } from '@/components/Header';
import { Task } from '@/types/task';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { FaPlus, FaSearch, FaClipboardList, FaCheckCircle, FaCircle, FaTrophy } from 'react-icons/fa';

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      fetchTasks();
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    let result = tasks;

    if (filter === 'active') {
      result = result.filter(task => !task.completed);
    } else if (filter === 'completed') {
      result = result.filter(task => task.completed);
    }

    if (searchQuery) {
      result = result.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    setFilteredTasks(result);
  }, [tasks, filter, searchQuery]);

  const fetchTasks = async () => {
    try {
      if (!user) {
        router.push('/login');
        return;
      }

      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tasks`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else if (response.status === 401) {
        router.push('/login');
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskCreated = (newTask: Task) => {
    setTasks(prev => [newTask, ...prev]);
    setIsModalOpen(false);
  };

  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks(prev => prev.map(task => task.id === updatedTask.id ? updatedTask : task));
  };

  const handleTaskDeleted = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  const handleToggleComplete = async (taskId: string) => {
    try {
      if (!user) return;

      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tasks/${taskId}/complete`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const updatedTask = await response.json();
        setTasks(prev => prev.map(task =>
          task.id === taskId ? { ...task, completed: updatedTask.completed } : task
        ));
      } else if (response.status === 401) {
        router.push('/login');
      }
    } catch (error) {
      console.error('Error toggling task completion:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg mb-4 animate-spin">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600 font-medium text-lg">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  const stats = {
    total: tasks.length,
    active: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
    completionRate: tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        {/* Animated background pattern */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-400/10 to-purple-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-pink-400/10 to-rose-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-indigo-400/5 to-purple-500/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
        </div>

        <Header />

        <div className="container-custom py-8 max-w-7xl relative z-10">
          {/* Welcome Banner */}
          <div className="mb-8 animate-fade-in-down">
            <div className="glass rounded-3xl p-6 md:p-8 shadow-lg border border-white/50 backdrop-blur-xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                    Welcome back! 👋
                  </h1>
                  <p className="text-gray-600 text-lg">Let's make today productive</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-3xl font-bold text-purple-600">{stats.completionRate}%</div>
                    <div className="text-sm text-gray-500">Completion Rate</div>
                  </div>
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <FaTrophy className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-fade-in-up">
            <div className="glass rounded-2xl p-5 shadow-md border border-white/30 backdrop-blur-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                  <FaClipboardList className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                  <div className="text-sm text-gray-500">Total</div>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-5 shadow-md border border-white/30 backdrop-blur-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-md">
                  <FaCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.active}</div>
                  <div className="text-sm text-gray-500">Active</div>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-5 shadow-md border border-white/30 backdrop-blur-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-md">
                  <FaCheckCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.completed}</div>
                  <div className="text-sm text-gray-500">Done</div>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-5 shadow-md border border-white/30 backdrop-blur-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-md">
                  <FaTrophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.completionRate}%</div>
                  <div className="text-sm text-gray-500">Success</div>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="relative flex-1 max-w-md">
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-5 py-3.5 bg-white/80 backdrop-blur-xl border-2 border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all shadow-md"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setFilter('all')}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl transition-all font-semibold shadow-md ${
                  filter === 'all'
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30 scale-105'
                    : 'bg-white/80 backdrop-blur-xl text-gray-700 hover:bg-white border-2 border-gray-200 hover:border-blue-300'
                }`}
              >
                <FaClipboardList className="w-4 h-4" />
                All
              </button>
              <button
                onClick={() => setFilter('active')}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl transition-all font-semibold shadow-md ${
                  filter === 'active'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-orange-500/30 scale-105'
                    : 'bg-white/80 backdrop-blur-xl text-gray-700 hover:bg-white border-2 border-gray-200 hover:border-amber-300'
                }`}
              >
                <FaCircle className="w-3 h-3" />
                Active
              </button>
              <button
                onClick={() => setFilter('completed')}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl transition-all font-semibold shadow-md ${
                  filter === 'completed'
                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/30 scale-105'
                    : 'bg-white/80 backdrop-blur-xl text-gray-700 hover:bg-white border-2 border-gray-200 hover:border-green-300'
                }`}
              >
                <FaCheckCircle className="w-4 h-4" />
                Completed
              </button>
            </div>
          </div>

          {/* Tasks Grid or Empty State */}
          {filteredTasks.length === 0 ? (
            <div className="text-center py-20 bg-white/60 backdrop-blur-xl rounded-3xl shadow-lg border border-white/50 animate-fade-in-up">
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-xl animate-bounce-slow">
                  <FaClipboardList className="w-12 h-12 text-white" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-3">No tasks found</div>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                {searchQuery
                  ? 'No tasks match your search. Try different keywords.'
                  : filter === 'completed'
                    ? 'No completed tasks yet. Keep working on your active tasks! 📝'
                    : filter === 'active'
                      ? 'No active tasks. Add a new task to get started! ✨'
                      : 'Add your first task to get started and organize your work! 🚀'}
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl hover:shadow-purple-500/30 transition-all transform hover:scale-105"
              >
                <FaPlus className="w-5 h-5" />
                Add New Task
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              {filteredTasks.map((task, index) => (
                <div key={task.id} style={{ animationDelay: `${index * 0.05}s` }} className="animate-fade-in-up">
                  <TaskCard
                    task={task}
                    onToggleComplete={handleToggleComplete}
                    onEdit={handleTaskUpdated}
                    onDelete={handleTaskDeleted}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Floating Action Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center text-2xl shadow-lg hover:shadow-xl hover:shadow-purple-500/30 transition-all transform hover:scale-110 z-10 border-4 border-white animate-bounce-slow"
          >
            <FaPlus className="w-6 h-6" />
          </button>

          <AddTaskModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onTaskCreated={handleTaskCreated}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
