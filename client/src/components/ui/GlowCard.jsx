import React from 'react';
import { motion } from 'framer-motion';

const colorMap = {
  cyan: 'border-accent-neonCyan/20 hover:border-accent-neonCyan/40 hover:shadow-glow-cyan',
  purple: 'border-accent-neonPurple/20 hover:border-accent-neonPurple/40 hover:shadow-glow-purple',
  green: 'border-accent-neonGreen/20 hover:border-accent-neonGreen/40 hover:shadow-glow-green',
  red: 'border-accent-neonRed/20 hover:border-accent-neonRed/40 hover:shadow-glow-red',
  gold: 'border-accent-gold/20 hover:border-accent-gold/40 hover:shadow-glow-gold',
  orange: 'border-accent-neonOrange/20 hover:border-accent-neonOrange/40 hover:shadow-glow-orange',
  primary: 'border-primary-500/20 hover:border-primary-500/40 hover:shadow-glow-primary',
};

const GlowCard = ({ children, color = 'primary', className = '', onClick, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    whileHover={{ scale: 1.01 }}
    onClick={onClick}
    className={`glow-card border ${colorMap[color] || colorMap.primary} ${onClick ? 'cursor-pointer' : ''} ${className}`}
  >
    {children}
  </motion.div>
);

export default GlowCard;
