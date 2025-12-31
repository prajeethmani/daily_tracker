import { BarChart3, LayoutGrid, Plus } from 'lucide-react';

const BottomNav = ({ activeTab, onTabChange, onAddClick }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 px-4 py-2 z-40">
      <div className="max-w-lg mx-auto flex items-center justify-around">
        <button
          onClick={() => onTabChange('habits')}
          className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${
            activeTab === 'habits' 
              ? 'text-primary-400 bg-primary-500/10' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <LayoutGrid size={22} />
          <span className="text-xs font-medium">Habits</span>
        </button>

        <button
          onClick={onAddClick}
          className="relative -top-4 w-14 h-14 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 
                     flex items-center justify-center shadow-lg shadow-primary-500/30 
                     active:scale-95 transition-transform"
        >
          <Plus size={28} className="text-white" />
        </button>

        <button
          onClick={() => onTabChange('analytics')}
          className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${
            activeTab === 'analytics' 
              ? 'text-primary-400 bg-primary-500/10' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <BarChart3 size={22} />
          <span className="text-xs font-medium">Analytics</span>
        </button>
      </div>
    </nav>
  );
};

export default BottomNav;
