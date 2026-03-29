import React, { useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameContext } from '../../context/GameContext';

const XPNotification = () => {
  const { notifications, dismissNotification } = useContext(GameContext);

  return (
    <div className="fixed top-20 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="pointer-events-auto cursor-pointer"
            onClick={() => dismissNotification(n.id)}
          >
            {n.type === 'xp' && (
              <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-surface/90 backdrop-blur-xl border border-accent-neonCyan/30 shadow-glow-cyan">
                <span className="text-2xl">⚡</span>
                <div>
                  <p className="text-accent-neonCyan font-bold text-sm">+{n.amount} XP</p>
                  <p className="text-gray-400 text-xs">{n.reason}</p>
                </div>
              </div>
            )}
            {n.type === 'badge' && (
              <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-surface/90 backdrop-blur-xl border border-accent-gold/30 shadow-glow-gold">
                <span className="text-3xl animate-bounce-subtle">{n.badge?.icon}</span>
                <div>
                  <p className="text-accent-gold font-bold text-sm">Badge Unlocked!</p>
                  <p className="text-gray-300 text-xs">{n.badge?.name}</p>
                </div>
              </div>
            )}
            {n.type === 'level' && (
              <div className="flex items-center gap-3 px-5 py-4 rounded-xl bg-gradient-to-r from-primary-500/20 to-accent-neonPurple/20 backdrop-blur-xl border border-primary-500/30 shadow-glow-primary">
                <span className="text-3xl animate-level-up">🎮</span>
                <div>
                  <p className="text-white font-bold text-sm">Level Up! → {n.level}</p>
                  <p className="text-primary-400 text-xs font-medium">{n.title}</p>
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default XPNotification;
