import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDate } from '../utils/dateUtils';

const CalendarView = ({ habits, isCompleted, onToggle, getCompletionsForDate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    
    // Previous month padding
    const prevMonth = new Date(year, month, 0);
    for (let i = startingDay - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonth.getDate() - i),
        isCurrentMonth: false
      });
    }
    
    // Current month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }
    
    // Next month padding
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false
      });
    }
    
    return days;
  }, [currentDate]);

  const navigate = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const getCompletionLevel = (date) => {
    const dateStr = formatDate(date);
    const completed = getCompletionsForDate(dateStr);
    const total = habits.length;
    if (total === 0) return 0;
    const percentage = (completed / total) * 100;
    if (percentage >= 80) return 3;
    if (percentage >= 50) return 2;
    if (percentage > 0) return 1;
    return 0;
  };

  const levelColors = {
    0: 'bg-slate-800',
    1: 'bg-emerald-900/50',
    2: 'bg-emerald-700/70',
    3: 'bg-emerald-500'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <h3 className="text-lg font-semibold">
          {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h3>
        <button
          onClick={() => navigate(1)}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-xs font-medium text-slate-500 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        <AnimatePresence mode="wait">
          {calendarDays.map((day, index) => {
            const level = getCompletionLevel(day.date);
            const completed = getCompletionsForDate(formatDate(day.date));
            
            return (
              <motion.div
                key={formatDate(day.date)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.01 }}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center relative
                  ${!day.isCurrentMonth ? 'opacity-30' : ''}
                  ${isToday(day.date) ? 'ring-2 ring-primary-500' : ''}
                  ${levelColors[level]}
                  hover:brightness-125 transition-all cursor-pointer
                `}
                title={`${completed}/${habits.length} habits completed`}
              >
                <span className={`text-sm font-medium ${isToday(day.date) ? 'text-primary-400' : ''}`}>
                  {day.date.getDate()}
                </span>
                {level > 0 && (
                  <div className="absolute bottom-1 flex gap-0.5">
                    {[...Array(level)].map((_, i) => (
                      <div key={i} className="w-1 h-1 rounded-full bg-white/50" />
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t border-white/10">
        <span className="text-xs text-slate-500">Less</span>
        {Object.entries(levelColors).map(([level, color]) => (
          <div key={level} className={`w-4 h-4 rounded ${color}`} />
        ))}
        <span className="text-xs text-slate-500">More</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-white/10">
        {[
          { label: 'Total Days', value: calendarDays.filter(d => d.isCurrentMonth).length },
          { label: 'Active Days', value: calendarDays.filter(d => d.isCurrentMonth && getCompletionLevel(d.date) > 0).length },
          { label: 'Perfect Days', value: calendarDays.filter(d => d.isCurrentMonth && getCompletionLevel(d.date) === 3).length }
        ].map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-2xl font-bold text-primary-400">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default CalendarView;
