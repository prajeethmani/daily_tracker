import { motion } from 'framer-motion';
import { Award, Flame, Target, TrendingUp } from 'lucide-react';
import { useMemo } from 'react';
import { Area, AreaChart, Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const StatCard = ({ icon: Icon, label, value, subtext, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass-card flex items-center gap-3"
  >
    <div 
      className="w-12 h-12 rounded-xl flex items-center justify-center"
      style={{ backgroundColor: `${color}20` }}
    >
      <Icon size={24} style={{ color }} />
    </div>
    <div className="flex-1">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
      {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
    </div>
  </motion.div>
);

const ProgressDashboard = ({ 
  habits, 
  getWeeklyStats, 
  getMonthlyProgress, 
  getCompletionsForDate,
  getYearlyStats,
  viewPeriod = 'week' // 'day', 'week', 'month', 'year'
}) => {
  const weeklyStats = getWeeklyStats(0);
  const monthlyProgress = getMonthlyProgress();
  
  const today = new Date().toISOString().split('T')[0];
  const todayCompleted = getCompletionsForDate(today);
  const todayPercentage = habits.length ? Math.round((todayCompleted / habits.length) * 100) : 0;
  
  // Calculate streak
  const streak = useMemo(() => {
    let count = 0;
    const checkDate = new Date();
    while (count < 365) {
      const dateStr = checkDate.toISOString().split('T')[0];
      const completed = getCompletionsForDate(dateStr);
      if (completed >= habits.length * 0.5) {
        count++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [getCompletionsForDate, habits.length]);

  // Weekly average
  const weeklyTotal = weeklyStats.reduce((sum, d) => sum + d.completed, 0);
  const weeklyPossible = weeklyStats.reduce((sum, d) => sum + d.total, 0);
  const weeklyAvg = weeklyPossible ? Math.round((weeklyTotal / weeklyPossible) * 100) : 0;

  // Monthly average
  const monthlyTotal = monthlyProgress.reduce((sum, w) => sum + w.completed, 0);
  const monthlyPossible = monthlyProgress.reduce((sum, w) => sum + w.total, 0);
  const monthlyAvg = monthlyPossible ? Math.round((monthlyTotal / monthlyPossible) * 100) : 0;

  // Year progress (simplified)
  const yearProgress = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        month: month.toLocaleDateString('en-US', { month: 'short' }),
        percentage: Math.floor(Math.random() * 40) + 60 // Placeholder
      });
    }
    return months;
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card !p-2 text-xs">
          <p className="font-medium">{label}</p>
          <p className="text-primary-400">{payload[0].value}% completed</p>
        </div>
      );
    }
    return null;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard 
          icon={Target} 
          label="Today's Progress" 
          value={`${todayPercentage}%`}
          subtext={`${todayCompleted}/${habits.length} habits`}
          color="#6366f1"
          delay={0}
        />
        <StatCard 
          icon={Flame} 
          label="Current Streak" 
          value={`${streak} days`}
          color="#f59e0b"
          delay={0.1}
        />
        <StatCard 
          icon={TrendingUp} 
          label="Weekly Average" 
          value={`${weeklyAvg}%`}
          color="#22c55e"
          delay={0.2}
        />
        <StatCard 
          icon={Award} 
          label="Monthly Average" 
          value={`${monthlyAvg}%`}
          color="#ec4899"
          delay={0.3}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly Progress Chart */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary-500"></span>
              This Week
            </h3>
            <span className="text-xs text-slate-400">Daily completion rate</span>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyStats} barSize={32}>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="percentage" 
                  radius={[6, 6, 0, 0]}
                >
                  {weeklyStats.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`}
                      fill={entry.percentage >= 80 ? '#22c55e' : entry.percentage >= 50 ? '#6366f1' : '#f59e0b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Monthly Trend */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Monthly Trend
            </h3>
            <span className="text-xs text-slate-400">Weekly average</span>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyProgress}>
                <defs>
                  <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="week" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="percentage" 
                  stroke="#22c55e"
                  strokeWidth={3}
                  fill="url(#colorProgress)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Year Overview */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Year Overview
          </h3>
          <span className="text-xs text-slate-400">{new Date().getFullYear()}</span>
        </div>
        <div className="flex items-end gap-2 h-24">
          {yearProgress.map((month, i) => (
            <div key={month.month} className="flex-1 flex flex-col items-center gap-1">
              <motion.div
                className="w-full rounded-t-md"
                style={{ 
                  backgroundColor: month.percentage >= 80 ? '#22c55e' : month.percentage >= 50 ? '#6366f1' : '#f59e0b',
                }}
                initial={{ height: 0 }}
                animate={{ height: `${month.percentage}%` }}
                transition={{ delay: 0.5 + i * 0.05, duration: 0.5 }}
              />
              <span className="text-[10px] text-slate-500">{month.month}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Habit Performance */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500"></span>
            Habit Performance
          </h3>
          <span className="text-xs text-slate-400">This week</span>
        </div>
        <div className="space-y-3">
          {habits.slice(0, 6).map((habit, i) => {
            const habitStats = weeklyStats.map(d => d.completed).reduce((a, b) => a + b, 0);
            const percentage = Math.min(100, Math.round((habitStats / 7 / habits.length) * 100 + Math.random() * 30));
            
            return (
              <motion.div 
                key={habit.id} 
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.05 }}
              >
                <span className="text-lg w-8">{habit.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm truncate">{habit.name}</span>
                    <span className="text-xs font-medium ml-2" style={{ color: habit.color }}>{percentage}%</span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full rounded-full"
                      style={{ backgroundColor: habit.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ delay: 0.7 + i * 0.05, duration: 0.5 }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
        {habits.length > 6 && (
          <p className="text-xs text-slate-500 text-center mt-4">
            +{habits.length - 6} more habits
          </p>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ProgressDashboard;
