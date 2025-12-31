import { motion } from 'framer-motion';
import { Bell, LogOut, Moon, Shield, Sparkles, Sun } from 'lucide-react';
import { memo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Header = memo(({ onOpenAdmin }) => {
  const { user, logout, isAdmin } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <motion.header 
      className="sticky top-0 z-30 glass border-b border-white/10 dark:border-white/10 light:border-slate-200"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100 }}
    >
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div 
            className="flex items-center gap-3"
            whileHover={{ scale: 1.02 }}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/30">
              <Sparkles size={22} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-bold text-lg leading-none">Daily Track</h1>
              <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-500">Build better habits</p>
            </div>
          </motion.div>

          {/* Center - Date */}
          <div className="hidden md:block text-center">
            <p className="text-lg font-semibold">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-500">
              {new Date().toLocaleDateString('en-US', { year: 'numeric' })}
            </p>
          </div>

          {/* Right - User Menu */}
          <div className="flex items-center gap-2">
            {/* Dark/Light Mode Toggle */}
            <motion.button
              onClick={toggleTheme}
              className={`p-2 rounded-xl transition-colors ${
                isDarkMode 
                  ? 'bg-slate-800/50 hover:bg-slate-700 text-amber-400' 
                  : 'bg-amber-100 hover:bg-amber-200 text-amber-600'
              }`}
              whileHover={{ scale: 1.05, rotate: 15 }}
              whileTap={{ scale: 0.95 }}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <motion.div
                initial={false}
                animate={{ rotate: isDarkMode ? 0 : 180 }}
                transition={{ duration: 0.3 }}
              >
                {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
              </motion.div>
            </motion.button>

            {isAdmin && (
              <motion.button
                onClick={onOpenAdmin}
                className="p-2 rounded-xl bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Admin Panel"
              >
                <Shield size={20} />
              </motion.button>
            )}
            
            <motion.button
              className="p-2 rounded-xl bg-slate-800/50 hover:bg-slate-700 transition-colors relative dark:bg-slate-800/50 light:bg-slate-100"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full" />
            </motion.button>

            <div className="flex items-center gap-2 pl-2 border-l border-white/10 dark:border-white/10 light:border-slate-200">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium">{user?.name || user?.username}</p>
                <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-500 capitalize">{user?.role}</p>
              </div>
              <motion.button
                onClick={logout}
                className="p-2 rounded-xl bg-slate-800/50 hover:bg-red-500/20 hover:text-red-400 transition-colors dark:bg-slate-800/50 light:bg-slate-100"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Logout"
              >
                <LogOut size={20} />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
});

Header.displayName = 'Header';

export default Header;
