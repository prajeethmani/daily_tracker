import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

const EMOJI_OPTIONS = ['🌅', '⏰', '💧', '💪', '🧘', '📖', '🧠', '📚', '✨', '📵', '🚫', '💰', '🏃', '🥗', '😴', '🎯', '💻', '🎨'];
const COLOR_OPTIONS = ['#f59e0b', '#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#8b5cf6', '#10b981', '#6366f1'];

const EditHabitModal = ({ isOpen, onClose, onUpdate, habit }) => {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [goal, setGoal] = useState(30);
  const [color, setColor] = useState('#6366f1');

  // Populate form when habit changes
  useEffect(() => {
    if (habit) {
      setName(habit.name || '');
      setEmoji(habit.emoji || '🎯');
      setGoal(habit.goal || 30);
      setColor(habit.color || '#6366f1');
    }
  }, [habit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim() && habit) {
      onUpdate(habit.id, { 
        name: name.trim(), 
        emoji, 
        goal, 
        color 
      });
      onClose();
    }
  };

  if (!isOpen || !habit) return null;

  return (
    <AnimatePresence>
      <motion.div 
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div 
          className="glass-card w-full max-w-md max-h-[90vh] overflow-y-auto"
          initial={{ opacity: 0, y: 100, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 100, scale: 0.9 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Edit Habit</h2>
            <motion.button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-700 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X size={20} />
            </motion.button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Habit Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Morning Run"
                className="input-field w-full"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Choose Emoji
              </label>
              <div className="flex flex-wrap gap-2">
                {EMOJI_OPTIONS.map((e) => (
                  <motion.button
                    key={e}
                    type="button"
                    onClick={() => setEmoji(e)}
                    className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all ${
                      emoji === e ? 'bg-primary-500 scale-110' : 'bg-slate-700 hover:bg-slate-600'
                    }`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {e}
                  </motion.button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Choose Color
              </label>
              <div className="flex flex-wrap gap-2">
                {COLOR_OPTIONS.map((c) => (
                  <motion.button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full transition-all ${
                      color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110' : ''
                    }`}
                    style={{ backgroundColor: c }}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Monthly Goal: <span className="text-primary-400">{goal} days</span>
              </label>
              <input
                type="range"
                min="1"
                max="31"
                value={goal}
                onChange={(e) => setGoal(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>1 day</span>
                <span>31 days</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <motion.button 
                type="button" 
                onClick={onClose} 
                className="btn-secondary flex-1"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Cancel
              </motion.button>
              <motion.button 
                type="submit" 
                className="btn-primary flex-1"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Save Changes
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default EditHabitModal;
