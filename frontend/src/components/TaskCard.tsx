import { useState } from 'react';
import { Task } from '@/types/task';
import { FaTrash, FaEdit, FaCheck, FaTimes, FaStar } from 'react-icons/fa';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export const TaskCard = ({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority);
  const [tags, setTags] = useState(task.tags.join(', '));
  const [isCompleting, setIsCompleting] = useState(false);

  const handleSaveEdit = () => {
    const updatedTask: Task = {
      ...task,
      title,
      description,
      priority,
      tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
    };
    onEdit(updatedTask);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setTags(task.tags.join(', '));
    setIsEditing(false);
  };

  const handleToggle = () => {
    setIsCompleting(true);
    setTimeout(() => {
      onToggleComplete(task.id);
      setIsCompleting(false);
    }, 300);
  };

  const getPriorityStyles = () => {
    switch (task.priority) {
      case 'high':
        return { 
          bg: 'bg-red-50', 
          border: 'border-red-200', 
          badge: 'bg-gradient-to-r from-red-500 to-red-600 text-white', 
          icon: 'text-red-500',
          gradient: 'from-red-500/10 to-red-600/10'
        };
      case 'medium':
        return { 
          bg: 'bg-amber-50', 
          border: 'border-amber-200', 
          badge: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white', 
          icon: 'text-amber-500',
          gradient: 'from-amber-500/10 to-orange-500/10'
        };
      case 'low':
        return { 
          bg: 'bg-green-50', 
          border: 'border-green-200', 
          badge: 'bg-gradient-to-r from-green-500 to-emerald-500 text-white', 
          icon: 'text-green-500',
          gradient: 'from-green-500/10 to-emerald-500/10'
        };
      default:
        return { 
          bg: 'bg-gray-50', 
          border: 'border-gray-200', 
          badge: 'bg-gradient-to-r from-gray-500 to-gray-600 text-white', 
          icon: 'text-gray-500',
          gradient: 'from-gray-500/10 to-gray-600/10'
        };
    }
  };

  const priorityStyles = getPriorityStyles();

  return (
    <div className={`group relative bg-white/80 backdrop-blur-xl rounded-3xl p-6 shadow-md hover:shadow-xl transition-all duration-500 border-2 ${
      task.completed 
        ? 'border-green-200 bg-green-50/50' 
        : `border-transparent hover:border-purple-200`
    } ${isCompleting ? 'scale-95 opacity-50' : 'scale-100'} ${isEditing ? 'ring-2 ring-purple-500 ring-offset-2' : ''}`}>
      
      {/* Priority indicator stripe */}
      {!task.completed && (
        <div className={`absolute top-0 left-0 w-1 h-full rounded-l-3xl bg-gradient-to-b ${priorityStyles.gradient.replace('/10', '')}`}></div>
      )}

      {isEditing ? (
        <div className="space-y-4">
          <div className="input-with-icon">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
              placeholder="Task title"
            />
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
            placeholder="Description"
            rows={3}
          />
          <div className="flex gap-2">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl text-gray-900 focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="flex-1 px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
              placeholder="Tags (comma separated)"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSaveEdit}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all transform hover:scale-105"
            >
              <FaCheck className="w-4 h-4" />
              Save
            </button>
            <button
              onClick={handleCancelEdit}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-300 transition-all"
            >
              <FaTimes className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Header with checkbox and actions */}
          <div className="flex items-start gap-4 mb-4">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={handleToggle}
                  className="sr-only"
                />
                <div className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${
                  task.completed 
                    ? 'bg-gradient-to-br from-green-500 to-emerald-500 border-green-500 scale-110' 
                    : 'border-gray-300 group-hover:border-purple-400 group-hover:scale-105'
                }`}>
                  {task.completed && (
                    <FaCheck className="w-4 h-4 text-white animate-scale-in" />
                  )}
                </div>
              </div>
            </label>
            
            <div className="flex-1">
              <h3 className={`text-lg font-bold transition-all duration-300 ${
                task.completed 
                  ? 'text-gray-400 line-through' 
                  : 'text-gray-900 group-hover:text-purple-600'
              }`}>
                {task.title}
              </h3>
            </div>

            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-300 transform hover:scale-110"
                title="Edit task"
              >
                <FaEdit className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 transform hover:scale-110"
                title="Delete task"
              >
                <FaTrash className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <p className={`text-gray-600 mb-4 leading-relaxed ml-10 transition-all duration-300 ${
              task.completed ? 'line-through opacity-60' : ''
            }`}>
              {task.description}
            </p>
          )}

          {/* Tags */}
          {task.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4 ml-10">
              {task.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 text-xs font-semibold rounded-full border border-purple-200 hover:scale-105 transition-transform cursor-default"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Footer with priority and date */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100 ml-10">
            <span className={`px-3 py-1.5 ${priorityStyles.badge} text-xs font-bold rounded-full shadow-md flex items-center gap-1.5`}>
              <FaStar className="w-3 h-3" />
              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
            </span>
            <span className="text-xs text-gray-500 font-medium">
              {new Date(task.created_at).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
          </div>

          {/* Completion overlay animation */}
          {isCompleting && (
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-3xl flex items-center justify-center animate-fade-in">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center shadow-xl animate-scale-in">
                <FaCheck className="w-8 h-8 text-white" />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
