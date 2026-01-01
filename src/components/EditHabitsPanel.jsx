import { AnimatePresence, motion } from 'framer-motion';
import { Edit2, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import EditHabitModal from './EditHabitModal';

const EditHabitsPanel = ({ isOpen, onClose, habits, onUpdate, onDelete }) => {
  const [editingHabit, setEditingHabit] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleDelete = (habitId) => {
    onDelete(habitId);
    setDeleteConfirm(null);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="glass-card w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col mt-16 sm:mt-0"
          initial={{ opacity: 0, y: -50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
            <h2 className="text-xl font-bold">Edit Habits</h2>
            <motion.button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-700 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X size={20} />
            </motion.button>
          </div>

          {/* Habits List */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {habits.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p>No habits yet.</p>
                <p className="text-sm mt-1">Add habits using the + button below.</p>
              </div>
            ) : (
              habits.map((habit) => (
                <motion.div
                  key={habit.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 hover:bg-slate-700/50 transition-colors"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  layout
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
                      style={{ backgroundColor: `${habit.color}20` }}
                    >
                      {habit.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{habit.name}</p>
                      <p className="text-xs text-slate-400">Goal: {habit.goal} days</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <motion.button
                      onClick={() => setEditingHabit(habit)}
                      className="p-2 rounded-lg hover:bg-slate-600 transition-colors text-slate-300 hover:text-white"
                      whileTap={{ scale: 0.9 }}
                      title="Edit"
                    >
                      <Edit2 size={16} />
                    </motion.button>
                    <motion.button
                      onClick={() => setDeleteConfirm(habit.id)}
                      className="p-2 rounded-lg hover:bg-red-500/20 transition-colors text-slate-300 hover:text-red-400"
                      whileTap={{ scale: 0.9 }}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </motion.button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Delete Confirmation Modal */}
          <AnimatePresence>
            {deleteConfirm && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-2xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="bg-slate-800 p-6 rounded-xl border border-white/10 shadow-2xl mx-4"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                >
                  <h3 className="text-lg font-semibold mb-2">Delete Habit?</h3>
                  <p className="text-sm text-slate-400 mb-4">
                    This will permanently delete this habit and all its progress data.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="flex-1 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDelete(deleteConfirm)}
                      className="flex-1 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Edit Habit Modal */}
      <EditHabitModal
        isOpen={!!editingHabit}
        onClose={() => setEditingHabit(null)}
        onUpdate={onUpdate}
        habit={editingHabit}
      />
    </AnimatePresence>
  );
};

export default EditHabitsPanel;
