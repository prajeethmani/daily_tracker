import { motion } from 'framer-motion';

// Animated vector illustrations
export const HabitVector = ({ className }) => (
  <motion.svg 
    className={className}
    width="120" 
    height="120" 
    viewBox="0 0 120 120" 
    fill="none"
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.5 }}
  >
    <motion.circle 
      cx="60" cy="60" r="50" 
      stroke="#6366f1" 
      strokeWidth="2" 
      fill="none"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 1, ease: "easeInOut" }}
    />
    <motion.path 
      d="M40 60l12 12 28-28" 
      stroke="#22c55e" 
      strokeWidth="4" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill="none"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5, delay: 0.5 }}
    />
  </motion.svg>
);

export const CalendarVector = ({ className }) => (
  <motion.svg 
    className={className}
    width="100" 
    height="100" 
    viewBox="0 0 100 100" 
    fill="none"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <rect x="10" y="20" width="80" height="70" rx="8" stroke="#6366f1" strokeWidth="2" fill="none"/>
    <path d="M10 35h80" stroke="#6366f1" strokeWidth="2"/>
    <circle cx="25" cy="27" r="3" fill="#6366f1"/>
    <circle cx="75" cy="27" r="3" fill="#6366f1"/>
    <path d="M25 12v15M75 12v15" stroke="#6366f1" strokeWidth="2" strokeLinecap="round"/>
    
    {/* Grid dots */}
    {[0, 1, 2, 3].map(row => (
      [0, 1, 2, 3, 4, 5].map(col => (
        <motion.circle
          key={`${row}-${col}`}
          cx={22 + col * 12}
          cy={47 + row * 12}
          r="4"
          fill={Math.random() > 0.5 ? '#22c55e' : '#374151'}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: (row * 6 + col) * 0.03 }}
        />
      ))
    ))}
  </motion.svg>
);

export const ChartVector = ({ className }) => (
  <motion.svg 
    className={className}
    width="100" 
    height="80" 
    viewBox="0 0 100 80" 
    fill="none"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
  >
    <path d="M10 70h80" stroke="#374151" strokeWidth="2"/>
    <path d="M10 70V10" stroke="#374151" strokeWidth="2"/>
    
    {[20, 35, 50, 65, 80].map((x, i) => (
      <motion.rect
        key={x}
        x={x - 6}
        y={70}
        width="12"
        height="0"
        rx="2"
        fill={['#6366f1', '#22c55e', '#f59e0b', '#ec4899', '#14b8a6'][i]}
        initial={{ height: 0, y: 70 }}
        animate={{ 
          height: [30, 45, 35, 55, 40][i],
          y: 70 - [30, 45, 35, 55, 40][i]
        }}
        transition={{ duration: 0.5, delay: i * 0.1 }}
      />
    ))}
  </motion.svg>
);

export const TargetVector = ({ className, progress = 75 }) => (
  <motion.svg 
    className={className}
    width="80" 
    height="80" 
    viewBox="0 0 80 80" 
    fill="none"
  >
    <circle cx="40" cy="40" r="35" stroke="#374151" strokeWidth="3" fill="none"/>
    <circle cx="40" cy="40" r="25" stroke="#374151" strokeWidth="3" fill="none"/>
    <circle cx="40" cy="40" r="15" stroke="#374151" strokeWidth="3" fill="none"/>
    <motion.circle 
      cx="40" cy="40" r="5" 
      fill="#ef4444"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", delay: 0.3 }}
    />
    <motion.path 
      d="M40 5v10M40 65v10M5 40h10M65 40h10" 
      stroke="#6366f1" 
      strokeWidth="2"
      strokeLinecap="round"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
    />
  </motion.svg>
);

export const TrophyVector = ({ className }) => (
  <motion.svg 
    className={className}
    width="60" 
    height="70" 
    viewBox="0 0 60 70" 
    fill="none"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <motion.path 
      d="M15 10h30v25c0 10-15 15-15 15s-15-5-15-15V10z" 
      fill="url(#trophyGrad)"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring" }}
    />
    <path d="M10 10c-5 0-5 15 5 20M50 10c5 0 5 15-5 20" stroke="#f59e0b" strokeWidth="2"/>
    <rect x="22" y="50" width="16" height="5" fill="#f59e0b"/>
    <rect x="18" y="55" width="24" height="8" rx="2" fill="#d97706"/>
    <motion.path 
      d="M30 18l2 4 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1 2-4z" 
      fill="white"
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ delay: 0.3, type: "spring" }}
    />
    <defs>
      <linearGradient id="trophyGrad" x1="15" y1="10" x2="45" y2="50">
        <stop stopColor="#fbbf24"/>
        <stop offset="1" stopColor="#f59e0b"/>
      </linearGradient>
    </defs>
  </motion.svg>
);

export const EmptyStateVector = ({ className }) => (
  <motion.svg 
    className={className}
    width="200" 
    height="150" 
    viewBox="0 0 200 150" 
    fill="none"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
  >
    {/* Clipboard */}
    <rect x="60" y="20" width="80" height="110" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="2"/>
    <rect x="75" y="10" width="50" height="20" rx="4" fill="#334155"/>
    <circle cx="100" cy="20" r="5" fill="#6366f1"/>
    
    {/* Lines */}
    {[45, 65, 85, 105].map((y, i) => (
      <motion.rect
        key={y}
        x="75"
        y={y}
        width={[50, 40, 45, 30][i]}
        height="6"
        rx="3"
        fill="#374151"
        initial={{ width: 0 }}
        animate={{ width: [50, 40, 45, 30][i] }}
        transition={{ delay: i * 0.1 + 0.3 }}
      />
    ))}
    
    {/* Checkboxes */}
    {[45, 65, 85, 105].map((y, i) => (
      <motion.rect
        key={`cb-${y}`}
        x="130"
        y={y}
        width="6"
        height="6"
        rx="1"
        stroke="#6366f1"
        strokeWidth="1.5"
        fill="none"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: i * 0.1 + 0.5 }}
      />
    ))}
    
    {/* Plus sign */}
    <motion.g
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.8, type: "spring" }}
    >
      <circle cx="155" cy="110" r="20" fill="#6366f1"/>
      <path d="M155 100v20M145 110h20" stroke="white" strokeWidth="3" strokeLinecap="round"/>
    </motion.g>
  </motion.svg>
);

export const StreakVector = ({ streak = 7, className }) => (
  <motion.svg 
    className={className}
    width="80" 
    height="80" 
    viewBox="0 0 80 80" 
    fill="none"
  >
    <motion.path 
      d="M40 10c0 20-20 25-20 40 0 15 12 20 20 20s20-5 20-20c0-15-20-20-20-40z"
      fill="url(#flameGrad)"
      initial={{ scale: 0, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ type: "spring" }}
    />
    <motion.path 
      d="M40 35c0 10-8 12-8 20 0 8 5 10 8 10s8-2 8-10c0-8-8-10-8-20z"
      fill="#fef3c7"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.2 }}
    />
    <defs>
      <linearGradient id="flameGrad" x1="40" y1="10" x2="40" y2="70">
        <stop stopColor="#fbbf24"/>
        <stop offset="0.5" stopColor="#f97316"/>
        <stop offset="1" stopColor="#ef4444"/>
      </linearGradient>
    </defs>
  </motion.svg>
);
