import { AnimatePresence, motion } from 'framer-motion';
import {
    Award,
    BarChart3,
    Bell,
    Calendar,
    Check,
    Download,
    Edit2,
    Eye,
    EyeOff,
    Key,
    Moon,
    Plus,
    Settings,
    Shield,
    Sun,
    Target,
    Trash2,
    TrendingUp,
    User,
    Users,
    X
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const AdminPanel = ({ 
  isOpen, 
  onClose, 
  habits, 
  onAddHabit, 
  onUpdateHabit, 
  onDeleteHabit,
  getWeeklyStats,
  getMonthlyProgress,
  onExportPDF 
}) => {
  const { users, user, deleteUser, isAdmin, getAllUsersWithPasswords, getUserHabitData } = useAuth();
  const [activeTab, setActiveTab] = useState('habits');
  const [editingHabit, setEditingHabit] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabit, setNewHabit] = useState({ name: '', emoji: '🎯', goal: 30, color: '#6366f1' });
  const [showPasswords, setShowPasswords] = useState({});
  const [selectedUserData, setSelectedUserData] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('daily-track-darkmode');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    const saved = localStorage.getItem('daily-track-notifications');
    return saved !== null ? JSON.parse(saved) : false;
  });

  // Handle dark mode toggle
  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem('daily-track-darkmode', JSON.stringify(newValue));
    // Apply/remove dark class (app is dark by default)
    if (newValue) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Handle notifications toggle
  const toggleNotifications = async () => {
    if (!notificationsEnabled) {
      // Request permission
      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          setNotificationsEnabled(true);
          localStorage.setItem('daily-track-notifications', JSON.stringify(true));
          new Notification('Daily Track', {
            body: 'Notifications enabled! You will receive habit reminders.',
            icon: '/icon-192.png'
          });
        } else {
          alert('Please allow notifications in your browser settings.');
        }
      } else {
        alert('Notifications are not supported in this browser.');
      }
    } else {
      setNotificationsEnabled(false);
      localStorage.setItem('daily-track-notifications', JSON.stringify(false));
    }
  };

  const EMOJI_OPTIONS = ['🌅', '⏰', '💧', '💪', '🧘', '📖', '🧠', '📚', '✨', '📵', '🚫', '💰', '🏃', '🥗', '😴', '🎯', '💻', '🎨', '🎵', '🌿'];
  const COLOR_OPTIONS = ['#f59e0b', '#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#8b5cf6', '#10b981', '#6366f1'];

  const weeklyStats = getWeeklyStats(0);
  const monthlyProgress = getMonthlyProgress();

  const handleAddHabit = () => {
    if (newHabit.name.trim()) {
      onAddHabit(newHabit);
      setNewHabit({ name: '', emoji: '🎯', goal: 30, color: '#6366f1' });
      setShowAddForm(false);
    }
  };

  const handleUpdateHabit = () => {
    if (editingHabit && editingHabit.name.trim()) {
      onUpdateHabit(editingHabit.id, editingHabit);
      setEditingHabit(null);
    }
  };

  const tabs = [
    { id: 'habits', label: 'Habits', icon: Target },
    { id: 'progress', label: 'Progress', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users, adminOnly: true },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const filteredTabs = tabs.filter(tab => !tab.adminOnly || isAdmin);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="w-full max-w-4xl max-h-[90vh] glass-card !p-0 overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center">
                <Shield size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Admin Panel</h2>
                <p className="text-xs text-slate-400">Manage habits, users & settings</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-700 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-2 border-b border-white/10 bg-slate-800/30 overflow-x-auto">
            {filteredTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                  activeTab === tab.id 
                    ? 'bg-primary-500 text-white' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            <AnimatePresence mode="wait">
              {/* Habits Tab */}
              {activeTab === 'habits' && (
                <motion.div
                  key="habits"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Manage Habits ({habits.length})</h3>
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="btn-primary flex items-center gap-2 text-sm"
                    >
                      <Plus size={18} /> Add Habit
                    </button>
                  </div>

                  {/* Add Form */}
                  <AnimatePresence>
                    {showAddForm && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 space-y-4"
                      >
                        <input
                          type="text"
                          value={newHabit.name}
                          onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                          placeholder="Habit name..."
                          className="input-field w-full"
                          autoFocus
                        />
                        <div className="flex flex-wrap gap-2">
                          {EMOJI_OPTIONS.map((e) => (
                            <button
                              key={e}
                              onClick={() => setNewHabit({ ...newHabit, emoji: e })}
                              className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all ${
                                newHabit.emoji === e ? 'bg-primary-500 scale-110' : 'bg-slate-700 hover:bg-slate-600'
                              }`}
                            >
                              {e}
                            </button>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {COLOR_OPTIONS.map((c) => (
                            <button
                              key={c}
                              onClick={() => setNewHabit({ ...newHabit, color: c })}
                              className={`w-7 h-7 rounded-full transition-all ${
                                newHabit.color === c ? 'ring-2 ring-white scale-110' : ''
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-4">
                          <label className="text-sm text-slate-400">Goal: {newHabit.goal} days</label>
                          <input
                            type="range"
                            min="1"
                            max="31"
                            value={newHabit.goal}
                            onChange={(e) => setNewHabit({ ...newHabit, goal: Number(e.target.value) })}
                            className="flex-1 accent-primary-500"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => setShowAddForm(false)} className="btn-secondary flex-1">
                            Cancel
                          </button>
                          <button onClick={handleAddHabit} className="btn-primary flex-1">
                            Add Habit
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Habits List */}
                  <div className="space-y-2">
                    {habits.map((habit) => (
                      <motion.div
                        key={habit.id}
                        layout
                        className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                      >
                        {editingHabit?.id === habit.id ? (
                          <>
                            <input
                              type="text"
                              value={editingHabit.name}
                              onChange={(e) => setEditingHabit({ ...editingHabit, name: e.target.value })}
                              className="input-field flex-1 py-2"
                            />
                            <button onClick={handleUpdateHabit} className="p-2 text-green-400 hover:bg-green-500/20 rounded-lg">
                              <Check size={18} />
                            </button>
                            <button onClick={() => setEditingHabit(null)} className="p-2 text-slate-400 hover:bg-slate-700 rounded-lg">
                              <X size={18} />
                            </button>
                          </>
                        ) : (
                          <>
                            <span className="text-xl">{habit.emoji}</span>
                            <div className="flex-1">
                              <p className="font-medium">{habit.name}</p>
                              <p className="text-xs text-slate-500">Goal: {habit.goal} days/month</p>
                            </div>
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: habit.color }} />
                            <button
                              onClick={() => setEditingHabit(habit)}
                              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => onDeleteHabit(habit.id)}
                              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Progress Tab */}
              {activeTab === 'progress' && (
                <motion.div
                  key="progress"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Progress Overview</h3>
                    <button onClick={onExportPDF} className="btn-primary flex items-center gap-2 text-sm">
                      <Download size={18} /> Export PDF
                    </button>
                  </div>

                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Today', value: `${weeklyStats[new Date().getDay()]?.percentage || 0}%`, icon: Calendar, color: '#6366f1' },
                      { label: 'This Week', value: `${Math.round(weeklyStats.reduce((a, b) => a + b.percentage, 0) / 7)}%`, icon: TrendingUp, color: '#22c55e' },
                      { label: 'This Month', value: `${monthlyProgress[4]?.percentage || 0}%`, icon: Award, color: '#f59e0b' },
                      { label: 'Active Habits', value: habits.length, icon: Target, color: '#ec4899' }
                    ].map((stat, i) => (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-4 rounded-xl bg-slate-800/50 border border-slate-700"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <stat.icon size={18} style={{ color: stat.color }} />
                          <span className="text-xs text-slate-400">{stat.label}</span>
                        </div>
                        <p className="text-2xl font-bold">{stat.value}</p>
                      </motion.div>
                    ))}
                  </div>

                  {/* Weekly Breakdown */}
                  <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700">
                    <h4 className="font-medium mb-4">Weekly Breakdown</h4>
                    <div className="space-y-3">
                      {weeklyStats.map((day, i) => (
                        <div key={day.day} className="flex items-center gap-3">
                          <span className="w-12 text-sm text-slate-400">{day.day}</span>
                          <div className="flex-1 h-3 bg-slate-700 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-gradient-to-r from-primary-500 to-purple-500 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${day.percentage}%` }}
                              transition={{ delay: i * 0.1, duration: 0.5 }}
                            />
                          </div>
                          <span className="w-12 text-sm text-right font-medium">{day.percentage}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Monthly Progress */}
                  <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700">
                    <h4 className="font-medium mb-4">Monthly Progress</h4>
                    <div className="flex items-end gap-3 h-32">
                      {monthlyProgress.map((week, i) => (
                        <div key={week.week} className="flex-1 flex flex-col items-center gap-2">
                          <motion.div
                            className="w-full bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg"
                            initial={{ height: 0 }}
                            animate={{ height: `${week.percentage}%` }}
                            transition={{ delay: i * 0.1, duration: 0.5 }}
                          />
                          <span className="text-xs text-slate-500">{week.week}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Users Tab */}
              {activeTab === 'users' && isAdmin && (
                <motion.div
                  key="users"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Manage Users ({users.length})</h3>
                    <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full">
                      <Key size={14} />
                      <span>Admin Access</span>
                    </div>
                  </div>

                  {/* User Details Modal */}
                  <AnimatePresence>
                    {selectedUserData && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="p-4 rounded-xl bg-slate-800/80 border border-primary-500/30 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                              {selectedUserData.username[0].toUpperCase()}
                            </div>
                            <div>
                              <h4 className="font-semibold">{selectedUserData.name || selectedUserData.username}'s Analytics</h4>
                              <p className="text-xs text-slate-400">@{selectedUserData.username}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => setSelectedUserData(null)}
                            className="p-2 rounded-lg hover:bg-slate-700 transition-colors"
                          >
                            <X size={18} />
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div className="p-3 rounded-lg bg-slate-700/50">
                            <p className="text-xs text-slate-400">Total Habits</p>
                            <p className="text-xl font-bold text-primary-400">{selectedUserData.habitData?.totalHabits || 0}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-slate-700/50">
                            <p className="text-xs text-slate-400">Completions</p>
                            <p className="text-xl font-bold text-green-400">{selectedUserData.habitData?.totalCompletions || 0}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-slate-700/50">
                            <p className="text-xs text-slate-400">This Week</p>
                            <p className="text-xl font-bold text-amber-400">{selectedUserData.habitData?.thisWeekCompletions || 0}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-slate-700/50">
                            <p className="text-xs text-slate-400">Completion Rate</p>
                            <p className="text-xl font-bold text-purple-400">{selectedUserData.habitData?.completionRate || 0}%</p>
                          </div>
                        </div>

                        {selectedUserData.habitData?.habits?.length > 0 ? (
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-slate-300">User's Habits</p>
                            <div className="flex flex-wrap gap-2">
                              {selectedUserData.habitData.habits.map((h, i) => (
                                <span key={i} className="px-3 py-1 rounded-full bg-slate-700 text-sm">
                                  {h.emoji} {h.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-4 text-slate-400">
                            <p className="text-sm">No habits data available for this user</p>
                            <p className="text-xs mt-1">User may not have started tracking habits yet</p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-2">
                    {getAllUsersWithPasswords && getAllUsersWithPasswords().length > 0 ? (
                      getAllUsersWithPasswords().map((u) => (
                        <motion.div
                          key={u.id}
                          whileHover={{ scale: 1.01 }}
                          className="flex items-center gap-3 p-4 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                        >
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            u.role === 'admin' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-700 text-slate-400'
                          }`}>
                            {u.role === 'admin' ? <Shield size={20} /> : <User size={20} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{u.name || u.username}</p>
                            <p className="text-xs text-slate-500">@{u.username} • {u.role}</p>
                            {/* Password Section */}
                            <div className="flex items-center gap-2 mt-1">
                              <Key size={12} className="text-slate-500" />
                              <span className="text-xs text-slate-400 font-mono">
                                {showPasswords[u.id] ? u.password : '••••••••'}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowPasswords(prev => ({ ...prev, [u.id]: !prev[u.id] }));
                                }}
                                className="p-1 rounded hover:bg-slate-600 transition-colors"
                              >
                                {showPasswords[u.id] ? <EyeOff size={12} className="text-slate-400" /> : <Eye size={12} className="text-slate-400" />}
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const habitData = getUserHabitData(u.id);
                                console.log('Habit data for user:', u.id, habitData);
                                setSelectedUserData({ ...u, habitData });
                              }}
                              className="px-3 py-1.5 text-xs bg-primary-500/20 text-primary-400 rounded-lg hover:bg-primary-500/30 transition-colors flex items-center gap-1"
                            >
                              <BarChart3 size={14} /> Analytics
                            </button>
                            <span className="text-xs text-slate-500 hidden sm:block">
                              {new Date(u.createdAt).toLocaleDateString()}
                            </span>
                            {u.id !== user.id && u.role !== 'admin' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteUser(u.id);
                                }}
                                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-400">
                        <Users size={40} className="mx-auto mb-3 opacity-50" />
                        <p>No users found</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h3 className="font-semibold">Settings</h3>
                  <div className="space-y-3">
                    {/* Export PDF */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary-500/20">
                          <Download size={20} className="text-primary-400" />
                        </div>
                        <div>
                          <p className="font-medium">Export All Data</p>
                          <p className="text-xs text-slate-500">Download your habits and progress as PDF</p>
                        </div>
                      </div>
                      <motion.button
                        onClick={onExportPDF}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-2 rounded-lg bg-primary-500 hover:bg-primary-600 text-white font-medium transition-colors"
                      >
                        Export
                      </motion.button>
                    </div>

                    {/* Dark Mode Toggle */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-500/20">
                          {darkMode ? <Moon size={20} className="text-purple-400" /> : <Sun size={20} className="text-amber-400" />}
                        </div>
                        <div>
                          <p className="font-medium">Dark Mode</p>
                          <p className="text-xs text-slate-500">{darkMode ? 'Dark theme enabled' : 'Light theme enabled'}</p>
                        </div>
                      </div>
                      <motion.button
                        onClick={toggleDarkMode}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`relative w-14 h-7 rounded-full transition-colors ${
                          darkMode ? 'bg-primary-500' : 'bg-slate-600'
                        }`}
                      >
                        <motion.div
                          className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                          animate={{ left: darkMode ? '32px' : '4px' }}
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        />
                      </motion.button>
                    </div>

                    {/* Notifications Toggle */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-500/20">
                          <Bell size={20} className={notificationsEnabled ? 'text-green-400' : 'text-slate-400'} />
                        </div>
                        <div>
                          <p className="font-medium">Notifications</p>
                          <p className="text-xs text-slate-500">
                            {notificationsEnabled ? 'Habit reminders enabled' : 'Enable push notifications for reminders'}
                          </p>
                        </div>
                      </div>
                      <motion.button
                        onClick={toggleNotifications}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`relative w-14 h-7 rounded-full transition-colors ${
                          notificationsEnabled ? 'bg-green-500' : 'bg-slate-600'
                        }`}
                      >
                        <motion.div
                          className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                          animate={{ left: notificationsEnabled ? '32px' : '4px' }}
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        />
                      </motion.button>
                    </div>

                    {/* App Version */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-slate-700">
                          <Settings size={20} className="text-slate-400" />
                        </div>
                        <div>
                          <p className="font-medium">App Version</p>
                          <p className="text-xs text-slate-500">Daily Track v1.0.0</p>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500">Built with ❤️</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AdminPanel;
