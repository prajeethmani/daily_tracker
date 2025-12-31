import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { memo } from 'react';

const GridCheckbox = memo(({ checked, onChange, color, isToday }) => {
  return (
    <motion.button
      onClick={onChange}
      className={`w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center transition-all duration-200 
        ${isToday ? 'ring-2 ring-primary-400 ring-offset-1 ring-offset-slate-900' : ''}
        ${checked ? 'shadow-lg' : 'hover:bg-white/5'}`}
      style={{
        backgroundColor: checked ? color : 'transparent',
        border: `2px solid ${checked ? color : 'rgba(255,255,255,0.1)'}`
      }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      {checked && (
        <motion.div
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
          <Check className="text-white" size={16} strokeWidth={3} />
        </motion.div>
      )}
    </motion.button>
  );
});

GridCheckbox.displayName = 'GridCheckbox';

export default GridCheckbox;
