import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Edit3, LogOut, Moon, Settings, Shield, Sparkles, Sun, User } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Header = memo(({ onOpenAdmin, onOpenProfile, onOpenSettings, onEditHabits }) => {
  const { user, logout, isAdmin } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [showLogoMenu, setShowLogoMenu] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowLogoMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleMenuToggle = (e) => {
    e.stopPropagation();
    setShowLogoMenu(!showLogoMenu);
  };

  return (
    <motion.header 
      className="sticky top-0 z-30 glass border-b border-white/10 dark:border-white/10 light:border-slate-200"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100 }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3">
        <div className="flex items-center justify-between">
          {/* Logo - Clickable with dropdown */}
          <div className="relative" ref={menuRef}>
            <motion.button 
              className="flex items-center gap-2 sm:gap-3 cursor-pointer p-1.5 -m-1.5 rounded-xl active:bg-slate-700/50 transition-colors"
              onClick={handleMenuToggle}
              whileTap={{ scale: 0.95 }}
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/30">
                <Sparkles size={20} className="text-white" />
              </div>
              <div className="hidden sm:block text-left">
                <h1 className="font-bold text-lg leading-none">Daily Track</h1>
                <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-500">Build better habits</p>
              </div>
            </motion.button>

            {/* Logo Dropdown Menu */}
            <AnimatePresence>
              {showLogoMenu && (
                <>
                  {/* Mobile overlay backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/40 z-40 sm:hidden"
                    onClick={() => setShowLogoMenu(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="absolute top-full left-0 mt-2 w-64 sm:w-56 py-2 glass-card !p-2 shadow-2xl border border-white/20 z-50 rounded-xl"
                  >
                    {/* User Info */}
                    <div className="px-3 py-3 border-b border-white/10 mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-lg font-bold text-white">
                          {(user?.name || user?.username || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{user?.name || user?.username}</p>
                          <p className="text-xs text-slate-400 capitalize">{user?.role || 'User'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <motion.button
                      onClick={() => {
                        setShowLogoMenu(false);
                        onOpenProfile && onOpenProfile();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg active:bg-slate-600/50 hover:bg-slate-700/50 transition-colors text-left"
                      whileTap={{ scale: 0.98 }}
                    >
                      <User size={20} className="text-primary-400" />
                      <span className="text-sm font-medium">Profile</span>
                    </motion.button>

                    <motion.button
                      onClick={() => {
                        setShowLogoMenu(false);
                        onOpenSettings && onOpenSettings();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg active:bg-slate-600/50 hover:bg-slate-700/50 transition-colors text-left"
                      whileTap={{ scale: 0.98 }}
                    >
                      <Settings size={20} className="text-slate-400" />
                      <span className="text-sm font-medium">Settings</span>
                    </motion.button>

                    {isAdmin && (
                      <motion.button
                        onClick={() => {
                          setShowLogoMenu(false);
                          onOpenAdmin && onOpenAdmin();
                        }}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-lg active:bg-slate-600/50 hover:bg-slate-700/50 transition-colors text-left"
                        whileTap={{ scale: 0.98 }}
                      >
                        <Shield size={20} className="text-amber-400" />
                        <span className="text-sm font-medium">Admin Panel</span>
                      </motion.button>
                    )}

                    <div className="border-t border-white/10 mt-2 pt-2">
                      <motion.button
                        onClick={() => {
                          setShowLogoMenu(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-lg active:bg-red-500/30 hover:bg-red-500/20 text-red-400 transition-colors text-left"
                        whileTap={{ scale: 0.98 }}
                      >
                        <LogOut size={20} />
                        <span className="text-sm font-medium">Logout</span>
                      </motion.button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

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
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Edit Habits Button */}
            <motion.button
              onClick={onEditHabits}
              className="p-2 sm:p-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-700 active:bg-slate-600 transition-colors text-slate-300 hover:text-white"
              whileTap={{ scale: 0.9 }}
              title="Edit Habits"
            >
              <Edit3 size={18} />
            </motion.button>

            {/* Dark/Light Mode Toggle */}
            <motion.button
              onClick={toggleTheme}
              className={`p-2 sm:p-2.5 rounded-xl transition-colors ${
                isDarkMode 
                  ? 'bg-slate-800/50 hover:bg-slate-700 active:bg-slate-600 text-amber-400' 
                  : 'bg-amber-100 hover:bg-amber-200 active:bg-amber-300 text-amber-600'
              }`}
              whileTap={{ scale: 0.9 }}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
            </motion.button>

            {isAdmin && (
              <motion.button
                onClick={onOpenAdmin}
                className="p-2 sm:p-2.5 rounded-xl bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 active:bg-amber-500/30 transition-colors"
                whileTap={{ scale: 0.9 }}
                title="Admin Panel"
              >
                <Shield size={18} />
              </motion.button>
            )}
            
            <motion.button
              className="p-2 sm:p-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-700 active:bg-slate-600 transition-colors relative dark:bg-slate-800/50 light:bg-slate-100"
              whileTap={{ scale: 0.9 }}
            >
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full" />
            </motion.button>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/10 dark:border-white/10 light:border-slate-200">
              <div className="text-right">
                <p className="text-sm font-medium">{user?.name || user?.username}</p>
                <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-500 capitalize">{user?.role}</p>
              </div>
              <motion.button
                onClick={logout}
                className="p-2 rounded-xl bg-slate-800/50 hover:bg-red-500/20 hover:text-red-400 active:bg-red-500/30 transition-colors dark:bg-slate-800/50 light:bg-slate-100"
                whileTap={{ scale: 0.9 }}
                title="Logout"
              >
                <LogOut size={18} />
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
