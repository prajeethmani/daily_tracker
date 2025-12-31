import { CheckCircle2, TrendingUp } from 'lucide-react';

const TodayOverview = ({ habits, getCompletionsForDate }) => {
  const today = new Date().toISOString().split('T')[0];
  const completed = getCompletionsForDate(today);
  const total = habits.length;
  const percentage = total ? Math.round((completed / total) * 100) : 0;
  
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="glass-card mb-4">
      <div className="flex items-center gap-4">
        {/* Circular Progress */}
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="45"
              stroke="currentColor"
              strokeWidth="6"
              fill="none"
              className="text-slate-700"
            />
            <circle
              cx="48"
              cy="48"
              r="45"
              stroke="url(#gradient)"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-out"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold">{percentage}%</span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex-1">
          <h2 className="text-lg font-semibold mb-1">Today's Progress</h2>
          <p className="text-slate-400 text-sm mb-2">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 size={16} />
              <span className="text-sm font-medium">{completed} done</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <TrendingUp size={16} />
              <span className="text-sm">{total - completed} left</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodayOverview;
