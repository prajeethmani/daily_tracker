import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const USERS_KEY = 'daily-track-users';
const CURRENT_USER_KEY = 'daily-track-current-user';

// Default admin account
const defaultUsers = [
  { 
    id: 1, 
    username: 'admin', 
    password: 'admin123', 
    role: 'admin',
    name: 'Administrator',
    createdAt: new Date().toISOString()
  }
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load users
    const savedUsers = localStorage.getItem(USERS_KEY);
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    } else {
      setUsers(defaultUsers);
      localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    }

    // Check for logged in user
    const savedUser = localStorage.getItem(CURRENT_USER_KEY);
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = (username, password) => {
    const foundUser = users.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
    
    if (foundUser) {
      const userWithoutPassword = { ...foundUser };
      delete userWithoutPassword.password;
      setUser(userWithoutPassword);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword));
      return { success: true };
    }
    return { success: false, error: 'Invalid username or password' };
  };

  const register = (username, password, name) => {
    const exists = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      return { success: false, error: 'Username already exists' };
    }

    const newUser = {
      id: Date.now(),
      username,
      password,
      name,
      role: 'user',
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

    const userWithoutPassword = { ...newUser };
    delete userWithoutPassword.password;
    setUser(userWithoutPassword);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword));

    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const updateUser = (userId, updates) => {
    const updatedUsers = users.map(u => 
      u.id === userId ? { ...u, ...updates } : u
    );
    setUsers(updatedUsers);
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
  };

  const deleteUser = (userId) => {
    const updatedUsers = users.filter(u => u.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
  };

  const getAllUsers = (includePasswords = false) => {
    if (includePasswords) {
      return users;
    }
    return users.map(u => {
      const { password, ...userWithoutPassword } = u;
      return userWithoutPassword;
    });
  };

  // Get all users with passwords (admin only)
  const getAllUsersWithPasswords = () => {
    return users;
  };

  // Get user's habit data (for admin viewing)
  const getUserHabitData = (userId) => {
    // Try user-specific key first
    const userStorageKey = `daily-track-data-${userId}`;
    const userData = localStorage.getItem(userStorageKey);
    if (userData) {
      const parsed = JSON.parse(userData);
      const habits = parsed.habits || [];
      const completions = parsed.completions || {};
      const totalCompletions = Object.keys(completions).length;
      
      // Calculate this week's completions
      const today = new Date();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      let thisWeekCompletions = 0;
      
      Object.keys(completions).forEach(key => {
        const dateStr = key.split('-').slice(1).join('-');
        const completionDate = new Date(dateStr);
        if (completionDate >= startOfWeek && completionDate <= today) {
          thisWeekCompletions++;
        }
      });
      
      // Calculate completion rate (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const possibleCompletions = habits.length * 30;
      let actualCompletions = 0;
      
      Object.keys(completions).forEach(key => {
        const dateStr = key.split('-').slice(1).join('-');
        const completionDate = new Date(dateStr);
        if (completionDate >= thirtyDaysAgo && completionDate <= today) {
          actualCompletions++;
        }
      });
      
      const completionRate = possibleCompletions > 0 
        ? Math.round((actualCompletions / possibleCompletions) * 100) 
        : 0;
      
      return {
        habits,
        completions,
        totalHabits: habits.length,
        totalCompletions,
        thisWeekCompletions,
        completionRate
      };
    }
    
    // Fallback to general data (backward compatibility)
    const generalData = localStorage.getItem('daily-track-data');
    if (generalData) {
      const parsed = JSON.parse(generalData);
      const habits = parsed.habits || [];
      const completions = parsed.completions || {};
      return {
        habits,
        completions,
        totalHabits: habits.length,
        totalCompletions: Object.keys(completions).length,
        thisWeekCompletions: 0,
        completionRate: 0
      };
    }
    
    return { 
      habits: [], 
      completions: {}, 
      totalHabits: 0, 
      totalCompletions: 0, 
      thisWeekCompletions: 0, 
      completionRate: 0 
    };
  };

  return (
    <AuthContext.Provider value={{
      user,
      users: getAllUsers(),
      usersWithPasswords: getAllUsersWithPasswords(),
      isLoading,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      updateUser,
      getUserHabitData,
      getAllUsersWithPasswords,
      deleteUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
