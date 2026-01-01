import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, Pencil, Timer, Trash2 } from 'lucide-react';
import { memo, useCallback, useMemo, useState } from 'react';
import { formatDate } from '../utils/dateUtils';
import EditHabitModal from './EditHabitModal';
import GridCheckbox from './GridCheckbox';
import HabitTimer from './HabitTimer';

const SpreadsheetGrid = memo(({ 
  habits, 
  isCompleted, 
  onToggle, 
  onExportPDF,
  onDelete,
  onUpdate,
  viewMode = 'week' // 'week', 'month'
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weekOffset, setWeekOffset] = useState(0);
  const [timerHabit, setTimerHabit] = useState(null);
  const [editingHabit, setEditingHabit] = useState(null);
  const [showActions, setShowActions] = useState(false);

  const getDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    
    if (viewMode === 'week') {
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay() - (weekOffset * 7));
      
      for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        dates.push({
          date: formatDate(date),
          dayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()],
          dayNumber: date.getDate(),
          month: date.toLocaleDateString('en-US', { month: 'short' }),
          isToday: formatDate(date) === formatDate(new Date()),
          isWeekend: date.getDay() === 0 || date.getDay() === 6
        });
      }
    } else {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        dates.push({
          date: formatDate(date),
          dayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()],
          dayNumber: day,
          month: date.toLocaleDateString('en-US', { month: 'short' }),
          isToday: formatDate(date) === formatDate(new Date()),
          isWeekend: date.getDay() === 0 || date.getDay() === 6
        });
      }
    }
    return dates;
  }, [viewMode, weekOffset, currentDate]);

  const getWeekRange = () => {
    if (viewMode === 'week') {
      const start = getDates[0];
      const end = getDates[getDates.length - 1];
      return `${start.month} ${start.dayNumber} - ${end.month} ${end.dayNumber}`;
    }
    return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const navigate = (direction) => {
    if (viewMode === 'week') {
      setWeekOffset(prev => prev + direction);
    } else {
      const newDate = new Date(currentDate);
      newDate.setMonth(newDate.getMonth() - direction);
      setCurrentDate(newDate);
    }
  };

  const goToToday = () => {
    setWeekOffset(0);
    setCurrentDate(new Date());
  };

  const getHabitCompletion = useCallback((habitId) => {
    const completed = getDates.filter(d => isCompleted(habitId, d.date)).length;
    return Math.round((completed / getDates.length) * 100);
  }, [getDates, isCompleted]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card !p-0 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 bg-slate-800/50">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(1)}
            className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-medium min-w-[160px] text-center">
            {getWeekRange()}
          </span>
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={goToToday}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 transition-colors"
          >
            Today
          </button>
          <button
            onClick={() => setShowActions(!showActions)}
            className={`p-2 rounded-lg transition-colors ${showActions ? 'bg-primary-500 text-white' : 'bg-slate-700/50 hover:bg-slate-700'}`}
            title={showActions ? 'Exit edit mode' : 'Manage habits'}
          >
            <Pencil size={18} />
          </button>
          <button
            onClick={onExportPDF}
            className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors"
            title="Export PDF"
          >
            <Download size={18} />
          </button>
        </div>
      </div>

      {/* Grid Container */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full border-collapse min-w-[600px]">
          {/* Column Headers */}
          <thead>
            <tr className="bg-slate-800/30">
              <th className="sticky left-0 z-20 bg-slate-900 px-4 py-3 text-left min-w-[180px] border-r border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-300">Daily Habits</span>
                  <span className="text-xs text-slate-500">Goals</span>
                </div>
              </th>
              {getDates.map((dateInfo, idx) => (
                <th 
                  key={dateInfo.date}
                  className={`px-1 py-2 text-center min-w-[44px] ${
                    dateInfo.isWeekend ? 'bg-slate-800/50' : ''
                  } ${dateInfo.isToday ? 'bg-primary-500/10' : ''}`}
                >
                  <div className={`text-[10px] font-medium ${
                    dateInfo.isToday ? 'text-primary-400' : 'text-slate-500'
                  }`}>
                    {dateInfo.dayName}
                  </div>
                  <div className={`text-sm font-bold ${
                    dateInfo.isToday ? 'text-primary-400' : 'text-slate-300'
                  }`}>
                    {dateInfo.dayNumber}
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 text-center min-w-[60px] bg-slate-800/50 border-l border-white/10">
                <span className="text-xs font-medium text-slate-400">Progress</span>
              </th>
            </tr>
          </thead>

          {/* Habit Rows */}
          <tbody>
            <AnimatePresence>
              {habits.map((habit, habitIdx) => {
                const completion = getHabitCompletion(habit.id);
                return (
                  <motion.tr
                    key={habit.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: habitIdx * 0.03 }}
                    className={`border-t border-white/5 hover:bg-white/[0.02] transition-colors ${
                      habitIdx % 2 === 0 ? '' : 'bg-slate-800/20'
                    }`}
                  >
                    {/* Habit Info */}
                    <td className="sticky left-0 z-10 bg-slate-900 px-4 py-3 border-r border-white/10">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{habit.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-white truncate">{habit.name}</p>
                          <p className="text-xs text-slate-500">{habit.goal} days/month</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {showActions && (
                            <>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setEditingHabit(habit)}
                                className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors"
                                title="Edit Habit"
                              >
                                <Pencil size={14} />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => onDelete && onDelete(habit.id)}
                                className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                                title="Delete Habit"
                              >
                                <Trash2 size={14} />
                              </motion.button>
                            </>
                          )}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setTimerHabit(habit)}
                            className="p-1.5 rounded-lg bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 transition-colors"
                            title="Start Timer"
                          >
                            <Timer size={14} />
                          </motion.button>
                        </div>
                      </div>
                    </td>

                    {/* Checkboxes */}
                    {getDates.map((dateInfo) => (
                      <td 
                        key={dateInfo.date}
                        className={`px-1 py-2 text-center ${
                          dateInfo.isWeekend ? 'bg-slate-800/30' : ''
                        } ${dateInfo.isToday ? 'bg-primary-500/5' : ''}`}
                      >
                        <div className="flex justify-center">
                          <GridCheckbox
                            checked={isCompleted(habit.id, dateInfo.date)}
                            onChange={() => onToggle(habit.id, dateInfo.date)}
                            color={habit.color}
                            isToday={dateInfo.isToday}
                          />
                        </div>
                      </td>
                    ))}

                    {/* Progress */}
                    <td className="px-3 py-2 border-l border-white/10 bg-slate-800/30">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-sm font-bold" style={{ color: habit.color }}>
                          {completion}%
                        </span>
                        <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ backgroundColor: habit.color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${completion}%` }}
                            transition={{ duration: 0.5, ease: 'easeOut' }}
                          />
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {habits.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-16 text-center"
        >
          <div className="text-5xl mb-4">📋</div>
          <p className="text-slate-400 text-lg mb-2">No habits yet</p>
          <p className="text-slate-500 text-sm">Click the + button to add your first habit</p>
        </motion.div>
      )}

      {/* Habit Timer Modal */}
      <AnimatePresence>
        {timerHabit && (
          <HabitTimer
            habit={timerHabit}
            onClose={() => setTimerHabit(null)}
            onComplete={() => {
              onToggle(timerHabit.id, formatDate(new Date()));
              setTimerHabit(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Edit Habit Modal */}
      <EditHabitModal
        isOpen={!!editingHabit}
        onClose={() => setEditingHabit(null)}
        onUpdate={onUpdate}
        habit={editingHabit}
      />
    </motion.div>
  );
});

SpreadsheetGrid.displayName = 'SpreadsheetGrid';

export default SpreadsheetGrid;
