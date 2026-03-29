import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../../context/AuthContext';
import { GameContext } from '../../context/GameContext';
import { Menu, LogOut, Shield, Flame, Star } from 'lucide-react';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const { level, xpProgress, streakCount } = useContext(GameContext);

  return (
    <motion.nav
      initial={{ y: -100 }} animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className="fixed top-0 inset-x-0 z-50 h-16 bg-surface/60 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 shadow-sm"
    >
      <div className="flex items-center gap-5">
        <button onClick={onToggleSidebar} className="text-gray-400 hover:text-white transition-colors lg:hidden active:scale-95">
          <Menu size={22} />
        </button>
        <Link to="/dashboard" className="flex items-center gap-2 group">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex items-center gap-2">
            <div className="relative">
              <Shield className="text-primary-500 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" size={26} />
              <div className="absolute inset-0 bg-primary-500 blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white hidden sm:block transition-all group-hover:text-primary-50">
              Secure<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-neonCyan">Lab</span>
            </span>
          </motion.div>
        </Link>
      </div>

      {user && (
        <div className="flex items-center gap-4">
          {/* XP Progress Mini Bar */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Star size={14} className="text-accent-gold" />
              <span className="text-xs font-bold text-gray-300">Lv.{level}</span>
            </div>
            <div className="w-24 xp-bar">
              <div className="xp-bar-fill" style={{ width: `${xpProgress}%` }} />
            </div>
          </div>

          {/* Streak */}
          {streakCount > 0 && (
            <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg bg-accent-neonOrange/10 border border-accent-neonOrange/20">
              <Flame size={14} className="text-accent-neonOrange streak-fire" />
              <span className="text-xs font-bold text-accent-neonOrange">{streakCount}</span>
            </div>
          )}

          <div className="w-px h-6 bg-white/10 mx-1 hidden sm:block"></div>

          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-semibold text-gray-200">{user.name}</span>
            <span className="text-[10px] font-medium text-primary-400 uppercase tracking-wider">{user.role}</span>
          </div>
          <div className="relative group cursor-pointer">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-neonPurple flex items-center justify-center text-white font-bold text-sm shadow-glow-primary hover:shadow-[0_0_20px_rgba(79,70,229,0.6)] transition-all duration-300">
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
          </div>
          <button onClick={logout} className="text-gray-400 hover:text-red-400 transition-colors p-2 rounded-full hover:bg-red-500/10 active:scale-95 flex items-center gap-2" title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      )}
    </motion.nav>
  );
};

export default Navbar;
