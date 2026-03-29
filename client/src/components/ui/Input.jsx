import React from 'react';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';

const Input = React.forwardRef(({ label, error, className, id, icon: Icon, ...props }, ref) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="w-full flex flex-col space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-gray-400 ml-1">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
            <Icon size={18} />
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          className={twMerge(
            'w-full bg-white/[0.03] border border-white/10 rounded-xl text-white placeholder-gray-500 transition-all duration-300',
            'focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/30 focus:outline-none focus:bg-white/[0.05]',
            Icon ? 'pl-10 pr-4 py-3' : 'px-4 py-3',
            error && 'border-red-500/50 focus:border-red-500/50 focus:ring-red-500/30',
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <motion.p 
          initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} 
          className="text-xs text-red-400 mt-1 ml-1"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
