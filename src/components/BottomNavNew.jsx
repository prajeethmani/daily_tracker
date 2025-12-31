import { motion } from 'framer-motion';
import { BarChart3, Calendar, LayoutGrid, Plus } from 'lucide-react';
import { memo } from 'react';

const BottomNav = memo(({ activeTab, onTabChange, onAddClick }) => {
  const tabs = [
    { id: 'habits', icon: LayoutGrid, label: 'Habits' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
    { id: 'calendar', icon: Calendar, label: 'Calendar' },
  ];

  return (
    <motion.nav 
      className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 px-4 py-2 z-40 safe-area-bottom"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100 }}
    >
      <div className="max-w-lg mx-auto flex items-center justify-around">
        {tabs.slice(0, 1).map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
              activeTab === tab.id 
                ? 'text-primary-400 bg-primary-500/10' 
                : 'text-slate-400 hover:text-white'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <tab.icon size={22} />
            <span className="text-xs font-medium">{tab.label}</span>
          </motion.button>
        ))}

        {/* Center Add Button */}
        <motion.button
          onClick={onAddClick}
          className="relative -top-5 w-14 h-14 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 
                     flex items-center justify-center shadow-xl shadow-primary-500/40"
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
        >
          <Plus size={28} className="text-white" />
        </motion.button>

        {tabs.slice(1).map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
              activeTab === tab.id 
                ? 'text-primary-400 bg-primary-500/10' 
                : 'text-slate-400 hover:text-white'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <tab.icon size={22} />
            <span className="text-xs font-medium">{tab.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.nav>
  );
});

BottomNav.displayName = 'BottomNav';

export default BottomNav;
