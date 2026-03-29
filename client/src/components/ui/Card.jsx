import React from 'react';
import { motion } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

const Card = ({ children, className, hover = false, ...props }) => {
  return (
    <motion.div
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : {}}
      className={twMerge(
        'bg-surface/50 backdrop-blur-xl border border-white/5 rounded-2xl shadow-xl',
        hover && 'hover:border-white/10 hover:shadow-2xl hover:bg-surface/70 transition-colors',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
