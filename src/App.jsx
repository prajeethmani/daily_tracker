import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useState } from 'react';
import AddHabitModal from './components/AddHabitModal';
import AdminPanel from './components/AdminPanel';
import BottomNav from './components/BottomNavNew';
import CalendarView from './components/CalendarView';
import EditHabitsPanel from './components/EditHabitsPanel';
import Header from './components/Header';
import LoginPage from './components/LoginPage';
import ProfileSettings from './components/ProfileSettings';
import ProgressDashboard from './components/ProgressDashboard';
import SpreadsheetGrid from './components/SpreadsheetGrid';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useHabits } from './hooks/useHabits';
import { generateProgressPDF } from './utils/pdfExport';

// Loading spinner component
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full"
    />
  </div>
);

// Main Dashboard Component
const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('habits');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [showEditHabits, setShowEditHabits] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [viewMode, setViewMode] = useState('week');
  
  const {
    habits,
    completions,
    isLoaded,
    toggleCompletion,
    isCompleted,
    addHabit,
    removeHabit,
    updateHabit,
    getCompletionsForDate,
    getWeeklyStats,
    getMonthlyProgress,
    clearAllData
  } = useHabits(user?.id);

  const handleExportPDF = useCallback(() => {
    generateProgressPDF(
      habits, 
      completions, 
      getWeeklyStats, 
      getMonthlyProgress,
      user?.name || user?.username
    );
  }, [habits, completions, getWeeklyStats, getMonthlyProgress, user]);

  if (!isLoaded) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950">
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <Header 
        onOpenAdmin={() => setShowAdminPanel(true)} 
        onOpenProfile={() => setShowProfileSettings(true)}
        onOpenSettings={() => setShowProfileSettings(true)}
        onEditHabits={() => setShowEditHabits(true)}
      />
      
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-4 pb-28">
        {/* View Mode Toggle (for habits tab) */}
        {activeTab === 'habits' && (
          <motion.div 
            className="flex items-center justify-center gap-2 mb-4"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {['week', 'month'].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === mode 
                    ? 'bg-primary-500 text-white' 
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {mode === 'week' ? 'Weekly View' : 'Monthly View'}
              </button>
            ))}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {activeTab === 'habits' && (
            <motion.div
              key="habits"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <SpreadsheetGrid
                habits={habits}
                isCompleted={isCompleted}
                onToggle={toggleCompletion}
                onExportPDF={handleExportPDF}
                onDelete={removeHabit}
                onUpdate={updateHabit}
                viewMode={viewMode}
              />
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <ProgressDashboard
                habits={habits}
                getWeeklyStats={getWeeklyStats}
                getMonthlyProgress={getMonthlyProgress}
                getCompletionsForDate={getCompletionsForDate}
              />
            </motion.div>
          )}

          {activeTab === 'calendar' && (
            <motion.div
              key="calendar"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <CalendarView
                habits={habits}
                isCompleted={isCompleted}
                onToggle={toggleCompletion}
                getCompletionsForDate={getCompletionsForDate}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddClick={() => setShowAddModal(true)}
      />

      <AddHabitModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addHabit}
      />

      <AdminPanel
        isOpen={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
        habits={habits}
        onAddHabit={addHabit}
        onUpdateHabit={updateHabit}
        onDeleteHabit={removeHabit}
        getWeeklyStats={getWeeklyStats}
        getMonthlyProgress={getMonthlyProgress}
        onExportPDF={handleExportPDF}
      />

      <ProfileSettings
        isOpen={showProfileSettings}
        onClose={() => setShowProfileSettings(false)}
        onExportData={handleExportPDF}
        onClearAllData={clearAllData}
      />

      <EditHabitsPanel
        isOpen={showEditHabits}
        onClose={() => setShowEditHabits(false)}
        habits={habits}
        onUpdate={updateHabit}
        onDelete={removeHabit}
      />
    </div>
  );
};

// App Wrapper with Auth
const AppContent = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <LoginPage />;
  }

  return <Dashboard />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
