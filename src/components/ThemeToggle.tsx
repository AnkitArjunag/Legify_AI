import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ 
  className = '',
  showLabel = false,
  size = 'md'
}) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const sizeClasses = {
    sm: {
      container: 'h-6 w-11',
      switch: 'h-4 w-4',
      translate: 'translate-x-5',
      icon: 'w-3 h-3'
    },
    md: {
      container: 'h-8 w-14',
      switch: 'h-6 w-6',
      translate: 'translate-x-6',
      icon: 'w-4 h-4'
    },
    lg: {
      container: 'h-10 w-20',
      switch: 'h-8 w-8',
      translate: 'translate-x-10',
      icon: 'w-5 h-5'
    }
  };

  const currentSize = sizeClasses[size];

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {showLabel && (
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {isDark ? 'Dark' : 'Light'} Mode
        </span>
      )}
      
      <button
        onClick={toggleTheme}
        className={`
          relative inline-flex ${currentSize.container} items-center 
          rounded-full p-1 transition-all duration-300 ease-in-out
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
          focus:ring-offset-white dark:focus:ring-offset-gray-900
          bg-white/10 backdrop-blur-sm border border-white/20 
          hover:bg-white/20 hover:border-white/30
          ${isDark 
            ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/25' 
            : 'bg-gradient-to-r from-orange-400 to-yellow-400 hover:from-orange-500 hover:to-yellow-500 shadow-lg shadow-orange-400/25'
          }
        `}
        title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        type="button"
      >
        {/* Background Icons */}
        <div className="absolute inset-0 flex items-center justify-between px-2">
          <Sun 
            className={`
              ${currentSize.icon} text-yellow-500 transition-all duration-300
              ${isDark ? 'opacity-30 scale-75' : 'opacity-70 scale-100'}
            `}
          />
          <Moon 
            className={`
              ${currentSize.icon} text-blue-200 transition-all duration-300
              ${isDark ? 'opacity-70 scale-100' : 'opacity-30 scale-75'}
            `}
          />
        </div>
        
        {/* Sliding Switch */}
        <div
          className={`
            ${currentSize.switch} relative z-10
            bg-white dark:bg-gray-800 rounded-full shadow-lg
            transform transition-all duration-300 ease-in-out
            flex items-center justify-center
            ${isDark ? currentSize.translate : 'translate-x-0'}
            ${isDark 
              ? 'shadow-blue-500/30 ring-2 ring-blue-400/50' 
              : 'shadow-orange-500/30 ring-2 ring-orange-400/50'
            }
          `}
        >
          {/* Active Icon */}
          {isDark ? (
            <Moon className="w-3 h-3 text-blue-600" />
          ) : (
            <Sun className="w-3 h-3 text-yellow-600" />
          )}
        </div>
        
        {/* Glow Effect */}
        <div 
          className={`
            absolute inset-0 rounded-full transition-opacity duration-300
            ${isDark 
              ? 'bg-gradient-to-r from-blue-400/20 to-purple-400/20 opacity-100' 
              : 'bg-gradient-to-r from-orange-300/30 to-yellow-300/30 opacity-100'
            }
          `}
        />
      </button>
    </div>
  );
};

export default ThemeToggle;
