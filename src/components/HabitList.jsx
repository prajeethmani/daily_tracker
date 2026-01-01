import { ChevronLeft, ChevronRight, Edit2 } from 'lucide-react';
import { useState } from 'react';
import { getWeekDates } from '../utils/dateUtils';
import EditHabitModal from './EditHabitModal';
import HabitRow from './HabitRow';

const HabitList = ({ habits, isCompleted, onToggle, onDelete, onUpdate }) => {
  const [weekOffset, setWeekOffset] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  
  const dates = getWeekDates(weekOffset);
  const weekStart = new Date(dates[0].date);
  const weekEnd = new Date(dates[6].date);
  
  const formatWeekRange = () => {
    const options = { month: 'short', day: 'numeric' };
    return `${weekStart.toLocaleDateString('en-US', options)} - ${weekEnd.toLocaleDateString('en-US', options)}`;
  };

  const handleEditClick = (habit) => {
    setEditingHabit(habit);
  };

  const handleEditClose = () => {
    setEditingHabit(null);
  };

  return (
    <div className="animate-slide-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekOffset(prev => prev + 1)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-sm font-medium text-slate-300 min-w-[140px] text-center">
            {formatWeekRange()}
          </span>
          <button
            onClick={() => setWeekOffset(prev => Math.max(0, prev - 1))}
            disabled={weekOffset === 0}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <button
          onClick={() => setEditMode(!editMode)}
          className={`p-2 rounded-lg transition-colors ${editMode ? 'bg-primary-500 text-white' : 'bg-slate-800 hover:bg-slate-700'}`}
          title={editMode ? 'Exit edit mode' : 'Edit habits'}
        >
          <Edit2 size={18} />
        </button>
      </div>

      <div className="space-y-0">
        {habits.map((habit) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            dates={dates}
            isCompleted={isCompleted}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={handleEditClick}
            showActions={editMode}
          />
        ))}
      </div>

      {habits.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <p className="text-lg mb-2">No habits yet</p>
          <p className="text-sm">Add your first habit to get started!</p>
        </div>
      )}

      <EditHabitModal
        isOpen={!!editingHabit}
        onClose={handleEditClose}
        onUpdate={onUpdate}
        habit={editingHabit}
      />
    </div>
  );
};

export default HabitList;
