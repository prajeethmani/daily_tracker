import { Check } from 'lucide-react';

const HabitCheckbox = ({ checked, onChange, color, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10'
  };

  return (
    <button
      onClick={onChange}
      className={`${sizeClasses[size]} rounded-lg flex items-center justify-center transition-all duration-200 active:scale-90`}
      style={{
        backgroundColor: checked ? color : 'transparent',
        border: `2px solid ${checked ? color : 'rgba(255,255,255,0.2)'}`
      }}
    >
      {checked && (
        <Check 
          className="text-white animate-check" 
          size={size === 'sm' ? 14 : size === 'md' ? 18 : 22} 
          strokeWidth={3}
        />
      )}
    </button>
  );
};

export default HabitCheckbox;
