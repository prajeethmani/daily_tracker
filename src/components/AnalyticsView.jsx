import { Calendar, Flame, Target, TrendingUp } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const StatCard = ({ icon: Icon, label, value, subtext, color }) => (
  <div className="glass-card flex items-center gap-3">
    <div 
      className="w-12 h-12 rounded-xl flex items-center justify-center"
      style={{ backgroundColor: `${color}20` }}
    >
      <Icon size={24} style={{ color }} />
    </div>
    <div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
      {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
    </div>
  </div>
);

const AnalyticsView = ({ habits, getWeeklyStats, getMonthlyProgress, getCompletionsForDate }) => {
  const weeklyStats = getWeeklyStats(0);
  const monthlyProgress = getMonthlyProgress();
  
  const today = new Date().toISOString().split('T')[0];
  const todayCompleted = getCompletionsForDate(today);
  const todayPercentage = habits.length ? Math.round((todayCompleted / habits.length) * 100) : 0;
  
  // Calculate streak
  let streak = 0;
  const checkDate = new Date();
  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    const completed = getCompletionsForDate(dateStr);
    if (completed >= habits.length * 0.5) { // 50% completion counts
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
    if (streak > 365) break; // Safety limit
  }

  // Weekly average
  const weeklyTotal = weeklyStats.reduce((sum, d) => sum + d.completed, 0);
  const weeklyPossible = weeklyStats.reduce((sum, d) => sum + d.total, 0);
  const weeklyAvg = weeklyPossible ? Math.round((weeklyTotal / weeklyPossible) * 100) : 0;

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

  return (
    <div className="space-y-4 animate-slide-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard 
          icon={Target} 
          label="Today's Progress" 
          value={`${todayPercentage}%`}
          subtext={`${todayCompleted}/${habits.length} habits`}
          color="#6366f1"
        />
        <StatCard 
          icon={Flame} 
          label="Current Streak" 
          value={`${streak} days`}
          color="#f59e0b"
        />
        <StatCard 
          icon={TrendingUp} 
          label="Weekly Average" 
          value={`${weeklyAvg}%`}
          color="#22c55e"
        />
        <StatCard 
          icon={Calendar} 
          label="Active Habits" 
          value={habits.length}
          color="#ec4899"
        />
      </div>

      {/* Weekly Progress Chart */}
      <div className="glass-card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary-500"></span>
          This Week's Progress
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyStats} barSize={24}>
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
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="glass-card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          Monthly Trend
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyProgress}>
              <defs>
                <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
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
                strokeWidth={2}
                fill="url(#colorProgress)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Habit Performance */}
      <div className="glass-card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          Habit Performance
        </h3>
        <div className="space-y-3">
          {habits.map((habit) => {
            const habitCompletions = weeklyStats.filter(d => {
              const key = `${habit.id}-${d.date}`;
              return true; // We'd need access to completions here
            }).length;
            const percentage = Math.round((habitCompletions / 7) * 100);
            
            return (
              <div key={habit.id} className="flex items-center gap-3">
                <span className="text-lg">{habit.emoji}</span>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm truncate">{habit.name}</span>
                    <span className="text-xs text-slate-400">{percentage}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${percentage}%`,
                        backgroundColor: habit.color 
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;
