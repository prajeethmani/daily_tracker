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
      className="fixed bottom-0 left-0 right-0 z-40"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100 }}
    >
      {/* Floating Add Button - Responsive positioning */}
      <div className="absolute right-4 sm:right-6 md:right-8 lg:right-12 -top-16 sm:-top-18 md:-top-20 z-50">
        <motion.button
          onClick={onAddClick}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 
                     flex items-center justify-center shadow-xl shadow-primary-500/40 
                     border-3 sm:border-4 border-slate-900"
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
        >
          <Plus className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
        </motion.button>
      </div>

      {/* Bottom Navigation Bar */}
      <div className="glass border-t border-white/10 px-2 sm:px-4 py-2 safe-area-bottom">
        <div className="max-w-lg mx-auto flex items-center justify-around">
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-0.5 sm:gap-1 px-3 sm:px-4 py-2 rounded-xl transition-all ${
                activeTab === tab.id 
                  ? 'text-primary-400 bg-primary-500/10' 
                  : 'text-slate-400 hover:text-white'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <tab.icon className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[10px] sm:text-xs font-medium">{tab.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.nav>
  );
});

BottomNav.displayName = 'BottomNav';

export default BottomNav;
