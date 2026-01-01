import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Bell, ChevronRight, Download, Lock, Moon, Palette, Sun, Trash2, User, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const ProfileSettings = ({ isOpen, onClose, onExportData, onClearAllData }) => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState('profile');
  const [notifications, setNotifications] = useState(true);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isOpen) return null;

  const handleClearAllData = () => {
    if (onClearAllData) {
      onClearAllData();
    }
    setShowDeleteConfirm(false);
    onClose();
  };

  const menuItems = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'appearance', label: 'Theme', icon: Palette },
    { id: 'notifications', label: 'Alerts', icon: Bell },
    { id: 'privacy', label: 'Data', icon: Lock },
  ];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="glass-card w-full sm:max-w-2xl max-h-[90vh] sm:max-h-[85vh] overflow-hidden flex flex-col rounded-t-2xl sm:rounded-2xl sm:m-4"
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: 'spring', damping: 30, stiffness: 400 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-3 sm:p-4 border-b border-white/10">
            <h2 className="text-lg sm:text-xl font-bold">Settings</h2>
            <motion.button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-700 active:bg-slate-600 transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <X size={20} />
            </motion.button>
          </div>

          {/* Mobile Tab Navigation */}
          <div className="sm:hidden flex overflow-x-auto border-b border-white/10 px-2 py-2 gap-1 scrollbar-hide">
            {menuItems.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  activeSection === item.id
                    ? 'bg-primary-500 text-white'
                    : 'bg-slate-800/50 text-slate-300 active:bg-slate-700'
                }`}
                whileTap={{ scale: 0.95 }}
              >
                <item.icon size={16} />
                <span className="text-xs font-medium">{item.label}</span>
              </motion.button>
            ))}
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Desktop Sidebar */}
            <div className="hidden sm:block w-44 border-r border-white/10 p-2 flex-shrink-0">
              {menuItems.map((item) => (
                <motion.button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors mb-1 ${
                    activeSection === item.id
                      ? 'bg-primary-500 text-white'
                      : 'hover:bg-slate-700/50 text-slate-300'
                  }`}
                  whileTap={{ scale: 0.98 }}
                >
                  <item.icon size={18} />
                  <span className="text-sm font-medium">{item.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 p-3 sm:p-4 overflow-y-auto">
              <AnimatePresence mode="wait">
                {activeSection === 'profile' && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4 sm:space-y-6"
                  >
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-2xl sm:text-3xl font-bold">
                        {(user?.name || user?.username || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold">{user?.name || user?.username}</h3>
                        <p className="text-xs sm:text-sm text-slate-400">{user?.email || 'No email set'}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-primary-500/20 text-primary-400 rounded-full capitalize">
                          {user?.role || 'User'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5 sm:mb-2">Display Name</label>
                        <input
                          type="text"
                          defaultValue={user?.name || user?.username}
                          className="input-field w-full text-base"
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5 sm:mb-2">Email</label>
                        <input
                          type="email"
                          defaultValue={user?.email || ''}
                          className="input-field w-full text-base"
                          placeholder="your@email.com"
                        />
                      </div>
                    </div>

                    <motion.button
                      className="btn-primary w-full py-3"
                      whileTap={{ scale: 0.98 }}
                    >
                      Save Changes
                    </motion.button>
                  </motion.div>
                )}

                {activeSection === 'appearance' && (
                  <motion.div
                    key="appearance"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4 sm:space-y-6"
                  >
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Theme</h3>
                      <div className="grid grid-cols-2 gap-2 sm:gap-3">
                        <motion.button
                          onClick={() => isDarkMode && toggleTheme()}
                          className={`p-3 sm:p-4 rounded-xl border-2 transition-all ${
                            !isDarkMode
                              ? 'border-primary-500 bg-primary-500/10'
                              : 'border-slate-700 active:border-slate-500'
                          }`}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Sun size={22} className="mx-auto mb-2 text-amber-400" />
                          <p className="text-sm font-medium">Light</p>
                        </motion.button>
                        <motion.button
                          onClick={() => !isDarkMode && toggleTheme()}
                          className={`p-3 sm:p-4 rounded-xl border-2 transition-all ${
                            isDarkMode
                              ? 'border-primary-500 bg-primary-500/10'
                              : 'border-slate-700 active:border-slate-500'
                          }`}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Moon size={22} className="mx-auto mb-2 text-blue-400" />
                          <p className="text-sm font-medium">Dark</p>
                        </motion.button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Accent Color</h3>
                      <div className="flex flex-wrap gap-2 sm:gap-3">
                        {['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#22c55e', '#06b6d4'].map((color) => (
                          <motion.button
                            key={color}
                            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full ring-2 ring-offset-2 ring-offset-slate-800 ring-transparent active:ring-white/50"
                            style={{ backgroundColor: color }}
                            whileTap={{ scale: 0.9 }}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeSection === 'notifications' && (
                  <motion.div
                    key="notifications"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-3 sm:space-y-4"
                  >
                    <div className="flex items-center justify-between p-3 sm:p-4 bg-slate-800/50 rounded-xl">
                      <div className="flex-1 mr-3">
                        <h4 className="font-medium text-sm sm:text-base">Daily Reminders</h4>
                        <p className="text-xs sm:text-sm text-slate-400">Get reminded to track habits</p>
                      </div>
                      <motion.button
                        onClick={() => setNotifications(!notifications)}
                        className={`w-12 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                          notifications ? 'bg-primary-500' : 'bg-slate-600'
                        }`}
                        whileTap={{ scale: 0.95 }}
                      >
                        <motion.div
                          className="w-5 h-5 bg-white rounded-full shadow-md"
                          animate={{ x: notifications ? 20 : 0 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        />
                      </motion.button>
                    </div>

                    {notifications && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-3"
                      >
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-1.5">Reminder Time</label>
                          <input
                            type="time"
                            value={reminderTime}
                            onChange={(e) => setReminderTime(e.target.value)}
                            className="input-field w-full text-base"
                          />
                        </div>
                      </motion.div>
                    )}

                    <div className="flex items-center justify-between p-3 sm:p-4 bg-slate-800/50 rounded-xl">
                      <div className="flex-1 mr-3">
                        <h4 className="font-medium text-sm sm:text-base">Weekly Summary</h4>
                        <p className="text-xs sm:text-sm text-slate-400">Receive weekly reports</p>
                      </div>
                      <motion.button
                        className="w-12 h-7 rounded-full p-1 bg-primary-500 flex-shrink-0"
                        whileTap={{ scale: 0.95 }}
                      >
                        <motion.div
                          className="w-5 h-5 bg-white rounded-full shadow-md"
                          animate={{ x: 20 }}
                        />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {activeSection === 'privacy' && (
                  <motion.div
                    key="privacy"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4 sm:space-y-6"
                  >
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Data Management</h3>
                      
                      <div className="space-y-2 sm:space-y-3">
                        <motion.button
                          onClick={onExportData}
                          className="w-full flex items-center justify-between p-3 sm:p-4 bg-slate-800/50 rounded-xl active:bg-slate-700/50 transition-colors"
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center gap-3">
                            <Download size={20} className="text-primary-400 flex-shrink-0" />
                            <div className="text-left">
                              <h4 className="font-medium text-sm sm:text-base">Export Data</h4>
                              <p className="text-xs sm:text-sm text-slate-400">Download as PDF</p>
                            </div>
                          </div>
                          <ChevronRight size={18} className="text-slate-500 flex-shrink-0" />
                        </motion.button>

                        <motion.button
                          onClick={() => setShowDeleteConfirm(true)}
                          className="w-full flex items-center justify-between p-3 sm:p-4 bg-red-500/10 rounded-xl active:bg-red-500/20 transition-colors"
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center gap-3">
                            <Trash2 size={20} className="text-red-400 flex-shrink-0" />
                            <div className="text-left">
                              <h4 className="font-medium text-red-400 text-sm sm:text-base">Delete All Data</h4>
                              <p className="text-xs sm:text-sm text-slate-400">Remove all data</p>
                            </div>
                          </div>
                          <ChevronRight size={18} className="text-slate-500 flex-shrink-0" />
                        </motion.button>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-slate-800/30 rounded-xl">
                      <h4 className="font-medium mb-1 sm:mb-2 text-sm sm:text-base">About</h4>
                      <p className="text-xs sm:text-sm text-slate-400 mb-1">Daily Track v1.0.0</p>
                      <p className="text-xs text-slate-500">Build better habits, one day at a time.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Delete Confirmation Modal */}
          <AnimatePresence>
            {showDeleteConfirm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-10"
                onClick={(e) => e.target === e.currentTarget && setShowDeleteConfirm(false)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-slate-800 rounded-2xl p-5 max-w-sm w-full border border-white/10"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                      <AlertTriangle size={24} className="text-red-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Delete All Data?</h3>
                      <p className="text-sm text-slate-400">This cannot be undone</p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-slate-300 mb-5">
                    All your habits and completion history will be permanently deleted. Your habits will be reset to defaults.
                  </p>
                  
                  <div className="flex gap-3">
                    <motion.button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-slate-700 hover:bg-slate-600 active:bg-slate-500 transition-colors font-medium"
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      onClick={handleClearAllData}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-red-500 hover:bg-red-600 active:bg-red-700 transition-colors font-medium text-white"
                      whileTap={{ scale: 0.98 }}
                    >
                      Delete All
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ProfileSettings;
