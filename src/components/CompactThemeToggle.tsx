import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface CompactThemeToggleProps {
  className?: string;
}

export const CompactThemeToggle: React.FC<CompactThemeToggleProps> = ({ 
  className = '' 
}) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      className={`
        relative inline-flex h-6 w-11 items-center 
        rounded-full p-0.5 transition-all duration-300 ease-in-out
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        focus:ring-offset-white dark:focus:ring-offset-gray-900
        bg-white/10 backdrop-blur-sm border border-white/20 
        hover:bg-white/20 hover:border-white/30
        ${isDark 
          ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700' 
          : 'bg-gradient-to-r from-orange-400 to-yellow-400 hover:from-orange-500 hover:to-yellow-500'
        }
        ${className}
      `}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      type="button"
    >
      {/* Background Icons */}
      <Sun 
        className={`
          w-2.5 h-2.5 absolute left-1 text-yellow-500 transition-all duration-300
          ${isDark ? 'opacity-20 scale-75' : 'opacity-60 scale-100'}
        `}
      />
      <Moon 
        className={`
          w-2.5 h-2.5 absolute right-1 text-blue-200 transition-all duration-300
          ${isDark ? 'opacity-60 scale-100' : 'opacity-20 scale-75'}
        `}
      />
      
      {/* Sliding Switch */}
      <div
        className={`
          w-4 h-4 relative z-10
          bg-white dark:bg-gray-800 rounded-full shadow-md
          transform transition-all duration-300 ease-in-out
          flex items-center justify-center
          ${isDark ? 'translate-x-5' : 'translate-x-0'}
        `}
      >
        {isDark ? (
          <Moon className="w-2 h-2 text-blue-600" />
        ) : (
          <Sun className="w-2 h-2 text-yellow-600" />
        )}
      </div>
    </button>
  );
};

export default CompactThemeToggle;
