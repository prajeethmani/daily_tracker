import { useCallback, useEffect, useState } from 'react';

const BASE_STORAGE_KEY = 'daily-track-data';

const defaultHabits = [
  { id: 1, name: 'Wake up at 5AM', emoji: '🌅', goal: 30, color: '#f59e0b' },
  { id: 2, name: 'No Snoozing', emoji: '⏰', goal: 30, color: '#ef4444' },
  { id: 3, name: 'Drink 3L Water', emoji: '💧', goal: 30, color: '#3b82f6' },
  { id: 4, name: '10min Workout', emoji: '💪', goal: 20, color: '#22c55e' },
  { id: 5, name: 'Stretching', emoji: '🧘', goal: 30, color: '#a855f7' },
  { id: 6, name: 'Read 10 Pages', emoji: '📖', goal: 30, color: '#ec4899' },
  { id: 7, name: 'Meditation', emoji: '🧠', goal: 25, color: '#14b8a6' },
  { id: 8, name: 'Study 2 Hours', emoji: '📚', goal: 10, color: '#f97316' },
  { id: 9, name: 'Skincare Routine', emoji: '✨', goal: 30, color: '#06b6d4' },
  { id: 10, name: 'Limit Social Media', emoji: '📵', goal: 30, color: '#8b5cf6' },
  { id: 11, name: 'No Alcohol', emoji: '🚫', goal: 30, color: '#ef4444' },
  { id: 12, name: 'Track Expenses', emoji: '💰', goal: 10, color: '#10b981' },
];

export const getStorageKey = (userId) => userId ? `${BASE_STORAGE_KEY}-${userId}` : BASE_STORAGE_KEY;

export const useHabits = (userId) => {
  const STORAGE_KEY = getStorageKey(userId);
  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  // Load data from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setHabits(data.habits || defaultHabits);
        setCompletions(data.completions || {});
      } else {
        setHabits(defaultHabits);
      }
    } catch (e) {
      console.error('Error loading data:', e);
      setHabits(defaultHabits);
    }
    setIsLoaded(true);
  }, [STORAGE_KEY]);

  // Save data to localStorage
  useEffect(() => {
    if (isLoaded && !isClearing) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ habits, completions }));
    }
    if (isClearing) {
      setIsClearing(false);
    }
  }, [habits, completions, isLoaded, isClearing, STORAGE_KEY]);

  const toggleCompletion = useCallback((habitId, date) => {
    setCompletions(prev => {
      const key = `${habitId}-${date}`;
      const newCompletions = { ...prev };
      if (newCompletions[key]) {
        delete newCompletions[key];
      } else {
        newCompletions[key] = true;
      }
      return newCompletions;
    });
  }, []);

  const isCompleted = useCallback((habitId, date) => {
    return !!completions[`${habitId}-${date}`];
  }, [completions]);

  const addHabit = useCallback((habit) => {
    setHabits(prev => [...prev, { 
      ...habit, 
      id: Date.now(),
      color: habit.color || '#6366f1'
    }]);
  }, []);

  const removeHabit = useCallback((habitId) => {
    setHabits(prev => prev.filter(h => h.id !== habitId));
    setCompletions(prev => {
      const newCompletions = { ...prev };
      Object.keys(newCompletions).forEach(key => {
        if (key.startsWith(`${habitId}-`)) {
          delete newCompletions[key];
        }
      });
      return newCompletions;
    });
  }, []);

  const updateHabit = useCallback((habitId, updates) => {
    setHabits(prev => prev.map(h => h.id === habitId ? { ...h, ...updates } : h));
  }, []);

  const getCompletionsForDate = useCallback((date) => {
    return habits.filter(h => isCompleted(h.id, date)).length;
  }, [habits, isCompleted]);

  const getCompletionsForHabit = useCallback((habitId, startDate, endDate) => {
    let count = 0;
    const current = new Date(startDate);
    const end = new Date(endDate);
    
    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      if (isCompleted(habitId, dateStr)) count++;
      current.setDate(current.getDate() + 1);
    }
    return count;
  }, [isCompleted]);

  const getWeeklyStats = useCallback((weekOffset = 0) => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() - (weekOffset * 7));
    
    const stats = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const completed = getCompletionsForDate(dateStr);
      stats.push({
        day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i],
        date: dateStr,
        completed,
        total: habits.length,
        percentage: habits.length ? Math.round((completed / habits.length) * 100) : 0
      });
    }
    return stats;
  }, [habits, getCompletionsForDate]);

  const getMonthlyProgress = useCallback(() => {
    const weeks = [];
    for (let i = 4; i >= 0; i--) {
      const weekStats = getWeeklyStats(i);
      const totalCompleted = weekStats.reduce((sum, day) => sum + day.completed, 0);
      const totalPossible = weekStats.reduce((sum, day) => sum + day.total, 0);
      weeks.push({
        week: `Week ${5 - i}`,
        completed: totalCompleted,
        total: totalPossible,
        percentage: totalPossible ? Math.round((totalCompleted / totalPossible) * 100) : 0
      });
    }
    return weeks;
  }, [getWeeklyStats]);

  const clearAllData = useCallback(() => {
    setIsClearing(true);
    setHabits([]);
    setCompletions({});
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ habits: [], completions: {} }));
  }, [STORAGE_KEY]);

  return {
    habits,
    completions,
    isLoaded,
    toggleCompletion,
    isCompleted,
    addHabit,
    removeHabit,
    updateHabit,
    getCompletionsForDate,
    getCompletionsForHabit,
    getWeeklyStats,
    getMonthlyProgress,
    clearAllData
  };
};
