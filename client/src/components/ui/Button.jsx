import React from 'react';
import { motion } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

const Button = ({ 
  children, 
  variant = 'primary', 
  className, 
  isLoading, 
  disabled, 
  ...props 
}) => {
  const baseClasses = 'relative font-medium text-sm flex items-center justify-center transition-opacity duration-300 gap-2';
  
  const variants = {
    primary: 'px-5 py-2.5 bg-gradient-to-r from-primary-500 to-accent-neonCyan text-white rounded-xl shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] border border-transparent',
    secondary: 'px-5 py-2.5 bg-surfaceHover text-white border border-white/10 rounded-xl hover:bg-white/10 hover:border-white/20',
    danger: 'px-5 py-2.5 bg-red-500/10 text-red-500 border border-red-500/50 rounded-xl hover:bg-red-500/20',
    ghost: 'px-4 py-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5'
  };

  const interactive = !disabled && !isLoading;

  return (
    <motion.button
      whileHover={interactive ? { scale: 1.02 } : {}}
      whileTap={interactive ? { scale: 0.98 } : {}}
      className={twMerge(
        baseClasses, 
        variants[variant], 
        (disabled || isLoading) && 'opacity-60 cursor-not-allowed',
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : null}
      {children}
    </motion.button>
  );
};

export default Button;
