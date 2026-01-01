import { Pencil, Trash2 } from 'lucide-react';
import HabitCheckbox from './HabitCheckbox';

const HabitRow = ({ habit, dates, isCompleted, onToggle, onDelete, onEdit, showActions }) => {
  const completedCount = dates.filter(d => isCompleted(habit.id, d.date)).length;
  const progress = (completedCount / habit.goal) * 100;

  return (
    <div className="glass-card mb-3 animate-fade-in">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">{habit.emoji}</span>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-white truncate">{habit.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.min(progress, 100)}%`,
                  backgroundColor: habit.color 
                }}
              />
            </div>
            <span className="text-xs text-slate-400 whitespace-nowrap">
              {completedCount}/{habit.goal}
            </span>
          </div>
        </div>
        {showActions && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(habit)}
              className="p-2 text-slate-400 hover:text-primary-400 transition-colors"
              title="Edit habit"
            >
              <Pencil size={18} />
            </button>
            <button
              onClick={() => onDelete(habit.id)}
              className="p-2 text-slate-400 hover:text-red-400 transition-colors"
              title="Delete habit"
            >
              <Trash2 size={18} />
            </button>
          </div>
        )}
      </div>
      
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {dates.map((dateInfo) => (
          <div key={dateInfo.date} className="flex flex-col items-center gap-1 min-w-[40px]">
            <span className={`text-[10px] ${dateInfo.isToday ? 'text-primary-400 font-bold' : 'text-slate-500'}`}>
              {dateInfo.dayName}
            </span>
            <span className={`text-xs mb-1 ${dateInfo.isToday ? 'text-white font-bold' : 'text-slate-400'}`}>
              {dateInfo.dayNumber}
            </span>
            <HabitCheckbox
              checked={isCompleted(habit.id, dateInfo.date)}
              onChange={() => onToggle(habit.id, dateInfo.date)}
              color={habit.color}
              size="sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default HabitRow;
