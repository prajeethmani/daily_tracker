import { AnimatePresence, motion } from 'framer-motion';
import { AlarmClock, Bell, BellOff, Clock, Pause, Play, RotateCcw, Timer, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

// Notification sound (base64 encoded short beep)
const NOTIFICATION_SOUND = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleR0PZb3h25NtMi1ft+/elXIwMF2z6t+TdTMxX7Xu35V0MTFftOzflHQyMl+17N+UdDIyX7Xr35R0MjJftevflHQyMl+169+UdDIyX7Xr35R0MjJftevflHQyMl+169+UdDIyX7Xr35R0MjJftevflHQyMl+169+UdDIyX7Xr35R0MjI=';

// Schedule reminder storage key
const REMINDERS_KEY = 'daily-track-reminders';

const HabitTimer = ({ habit, isOpen, onClose, onComplete }) => {
  const [mode, setMode] = useState('timer'); // 'timer', 'stopwatch', or 'schedule'
  const [time, setTime] = useState(25 * 60); // 25 minutes default
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [customMinutes, setCustomMinutes] = useState(25);
  const [scheduleTime, setScheduleTime] = useState('');
  const [scheduledReminders, setScheduledReminders] = useState([]);
  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  // Load scheduled reminders
  useEffect(() => {
    const saved = localStorage.getItem(REMINDERS_KEY);
    if (saved) {
      setScheduledReminders(JSON.parse(saved));
    }
  }, []);

  // Initialize audio
  useEffect(() => {
    audioRef.current = new Audio(NOTIFICATION_SOUND);
    audioRef.current.volume = 0.5;
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Check for scheduled reminders
  useEffect(() => {
    const checkReminders = setInterval(() => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      scheduledReminders.forEach(reminder => {
        if (reminder.time === currentTime && reminder.habitId === habit?.id && !reminder.triggered) {
          triggerScheduledNotification(reminder);
        }
      });
    }, 30000); // Check every 30 seconds
    
    return () => clearInterval(checkReminders);
  }, [scheduledReminders, habit]);

  const triggerScheduledNotification = (reminder) => {
    // Play sound
    if (audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
    
    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`⏰ Time to work on: ${reminder.habitName}!`, {
        body: `Your scheduled reminder for ${reminder.habitName} is now!`,
        icon: '/favicon.svg',
        vibrate: [200, 100, 200, 100, 200],
        tag: `habit-reminder-${reminder.habitId}`,
        requireInteraction: true
      });
    }
    
    // Vibrate on mobile
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 200, 100, 200]);
    }
    
    // Mark as triggered for today
    const updatedReminders = scheduledReminders.map(r => 
      r.id === reminder.id ? { ...r, triggered: true, lastTriggered: new Date().toDateString() } : r
    );
    setScheduledReminders(updatedReminders);
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(updatedReminders));
  };

  // Reset triggered status at midnight
  useEffect(() => {
    const resetDaily = () => {
      const today = new Date().toDateString();
      const updatedReminders = scheduledReminders.map(r => 
        r.lastTriggered !== today ? { ...r, triggered: false } : r
      );
      setScheduledReminders(updatedReminders);
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(updatedReminders));
    };
    
    resetDaily();
    const midnightCheck = setInterval(resetDaily, 60000);
    return () => clearInterval(midnightCheck);
  }, []);

  // Timer/Stopwatch logic
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime(prev => {
          if (mode === 'timer') {
            if (prev <= 1) {
              handleTimerComplete();
              return 0;
            }
            return prev - 1;
          } else {
            return prev + 1;
          }
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode]);

  const handleTimerComplete = useCallback(() => {
    setIsRunning(false);
    
    // Play sound
    if (soundEnabled && audioRef.current) {
      audioRef.current.play().catch(() => {});
      let count = 0;
      const beepInterval = setInterval(() => {
        if (count < 3) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
          count++;
        } else {
          clearInterval(beepInterval);
        }
      }, 500);
    }
    
    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('⏰ Time\'s Up!', {
        body: `Your ${habit?.name || 'habit'} timer has completed!`,
        icon: '/favicon.svg',
        vibrate: [200, 100, 200],
        tag: 'habit-timer'
      });
    }
    
    // Vibrate on mobile
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 200]);
    }
  }, [soundEnabled, habit]);

  const handleScheduleReminder = () => {
    if (!scheduleTime || !habit) return;
    
    // Request notification permission first
    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          addReminder();
        } else {
          alert('Please enable notifications to use scheduled reminders');
        }
      });
    } else {
      addReminder();
    }
  };

  const addReminder = () => {
    if (!scheduleTime || !habit) return;
    
    // Request notification permission first
    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          saveReminder();
        } else {
          alert('Please enable notifications to use scheduled reminders');
        }
      });
    } else {
      saveReminder();
    }
  };

  const saveReminder = () => {
    const newReminder = {
      id: Date.now(),
      habitId: habit.id,
      habitName: habit.name,
      habitEmoji: habit.emoji,
      time: scheduleTime,
      triggered: false,
      lastTriggered: null
    };
    
    const updatedReminders = [...scheduledReminders, newReminder];
    setScheduledReminders(updatedReminders);
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(updatedReminders));
    setScheduleTime('');
    
    // Show confirmation
    alert(`✅ Reminder set for ${scheduleTime} daily!`);
  };

  const removeReminder = (id) => {
    const updatedReminders = scheduledReminders.filter(r => r.id !== id);
    setScheduledReminders(updatedReminders);
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(updatedReminders));
  };

  const habitReminders = scheduledReminders.filter(r => r.habitId === habit?.id);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);
  
  const handleReset = () => {
    setIsRunning(false);
    setTime(mode === 'timer' ? customMinutes * 60 : 0);
  };

  const handleSetTime = (minutes) => {
    setCustomMinutes(minutes);
    setTime(minutes * 60);
    setIsRunning(false);
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setIsRunning(false);
    if (newMode !== 'schedule') {
      setTime(newMode === 'timer' ? customMinutes * 60 : 0);
    }
  };

  const handleMarkComplete = () => {
    if (onComplete) {
      onComplete(habit.id, new Date().toISOString().split('T')[0]);
    }
    onClose();
  };

  const progress = mode === 'timer' 
    ? ((customMinutes * 60 - time) / (customMinutes * 60)) * 100 
    : Math.min((time / 3600) * 100, 100);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="glass-card w-full max-w-sm"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{habit?.emoji || '⏱️'}</span>
              <div>
                <h3 className="font-semibold">{habit?.name || 'Timer'}</h3>
                <p className="text-xs text-slate-400">Focus time</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2 rounded-lg transition-colors ${soundEnabled ? 'bg-primary-500/20 text-primary-400' : 'bg-slate-700 text-slate-400'}`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {soundEnabled ? <Bell size={18} /> : <BellOff size={18} />}
              </motion.button>
              <motion.button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-slate-700 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X size={18} />
              </motion.button>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="flex gap-1 p-1 bg-slate-800/50 rounded-xl mb-6">
            <button
              onClick={() => handleModeChange('timer')}
              className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1 ${
                mode === 'timer' ? 'bg-primary-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Timer size={14} /> Timer
            </button>
            <button
              onClick={() => handleModeChange('stopwatch')}
              className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1 ${
                mode === 'stopwatch' ? 'bg-primary-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock size={14} /> Stopwatch
            </button>
            <button
              onClick={() => handleModeChange('schedule')}
              className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1 ${
                mode === 'schedule' ? 'bg-primary-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <AlarmClock size={14} /> Schedule
            </button>
          </div>

          {/* Timer/Stopwatch Display - Only show when not in schedule mode */}
          {mode !== 'schedule' && (
            <>
              <div className="relative flex items-center justify-center mb-6">
                <svg className="w-48 h-48 transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-slate-700"
                  />
                  <motion.circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="url(#timerGradient)"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 88}
                    initial={{ strokeDashoffset: 2 * Math.PI * 88 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 88 * (1 - progress / 100) }}
                    transition={{ duration: 0.5 }}
                  />
                  <defs>
                    <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.span 
                    className="text-4xl font-bold font-mono"
                    key={time}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                  >
                    {formatTime(time)}
                  </motion.span>
                  <span className="text-xs text-slate-400 mt-1">
                    {mode === 'timer' ? 'remaining' : 'elapsed'}
                  </span>
                </div>
              </div>

              {/* Quick Time Presets (Timer mode only) */}
              {mode === 'timer' && !isRunning && (
                <div className="flex justify-center gap-2 mb-6">
                  {[5, 15, 25, 45, 60].map((mins) => (
                    <motion.button
                      key={mins}
                      onClick={() => handleSetTime(mins)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        customMinutes === mins 
                          ? 'bg-primary-500 text-white' 
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {mins}m
                    </motion.button>
                  ))}
                </div>
              )}

              {/* Controls */}
              <div className="flex items-center justify-center gap-4 mb-6">
                <motion.button
                  onClick={handleReset}
                  className="p-3 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <RotateCcw size={20} />
                </motion.button>
                
                <motion.button
                  onClick={isRunning ? handlePause : handleStart}
                  className={`p-5 rounded-full transition-all ${
                    isRunning 
                      ? 'bg-amber-500 hover:bg-amber-600' 
                      : 'bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600'
                  } shadow-lg`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {isRunning ? <Pause size={28} className="text-white" /> : <Play size={28} className="text-white ml-1" />}
                </motion.button>
                
                <motion.button
                  onClick={handleMarkComplete}
                  className="p-3 rounded-full bg-emerald-500 hover:bg-emerald-600 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  title="Mark as Complete"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </motion.button>
              </div>

              {/* Instructions */}
              <p className="text-xs text-slate-500 text-center">
                {mode === 'timer' 
                  ? 'Focus on your habit until the timer ends' 
                  : 'Track how long you work on this habit'}
              </p>
            </>
          )}

          {/* Schedule Mode UI */}
          {mode === 'schedule' && (
            <div className="space-y-4">
              {/* Time Picker */}
              <div className="bg-slate-800/50 rounded-xl p-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Set Daily Reminder Time
                </label>
                <div className="flex gap-2">
                  <input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white text-center text-lg font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <motion.button
                    onClick={addReminder}
                    disabled={!scheduleTime}
                    className="px-4 py-2 bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: scheduleTime ? 1.05 : 1 }}
                    whileTap={{ scale: scheduleTime ? 0.95 : 1 }}
                  >
                    <Bell size={20} />
                  </motion.button>
                </div>
              </div>

              {/* Reminders List */}
              <div className="bg-slate-800/50 rounded-xl p-4">
                <h4 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                  <AlarmClock size={16} />
                  Scheduled Reminders for this Habit
                </h4>
                {habitReminders.length === 0 ? (
                  <p className="text-slate-500 text-sm text-center py-4">
                    No reminders set. Add a time above to get notified!
                  </p>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {habitReminders.map((reminder) => (
                      <motion.div
                        key={reminder.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex items-center justify-between bg-slate-700/50 rounded-lg px-3 py-2"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">🔔</span>
                          <div>
                            <span className="font-mono text-lg">{reminder.time}</span>
                            <span className="text-xs text-slate-400 ml-2">
                              {reminder.triggered ? '✓ Triggered today' : 'Pending'}
                            </span>
                          </div>
                        </div>
                        <motion.button
                          onClick={() => removeReminder(reminder.id)}
                          className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          title="Delete reminder"
                        >
                          <Trash2 size={16} />
                        </motion.button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Info */}
              <p className="text-xs text-slate-500 text-center">
                📱 Reminders will notify you daily at the scheduled time. 
                Make sure notifications are enabled!
              </p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default HabitTimer;
