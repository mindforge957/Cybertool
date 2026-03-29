import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { GameContext } from '../../context/GameContext';
import { getXPProgress } from '../../data/gamificationData';
import {
  LayoutDashboard, Mail, Lock, Users, Bug, Activity, Shield, Database,
  FlaskConical, Star, Trophy, Flame, Zap, ChevronDown
} from 'lucide-react';

const sections = [
  {
    label: 'Overview',
    items: [{ path: '/', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Training',
    items: [
      { path: '/phishing', label: 'Phishing Sim', icon: Mail },
      { path: '/social-engineering', label: 'Social Eng.', icon: Users },
      { path: '/spot-the-hack', label: 'Spot the Hack', icon: Bug },
    ],
  },
  {
    label: 'Tools',
    items: [
      { path: '/password-lab', label: 'Password Lab', icon: Lock },
      { path: '/breach-check', label: 'Breach Check', icon: Database },
      { path: '/cyber-labs', label: 'Cyber Labs', icon: FlaskConical },
    ],
  },
  {
    label: 'Live',
    items: [{ path: '/attack-dashboard', label: 'Attack Dashboard', icon: Activity }],
  },
  {
    label: 'Progress',
    items: [
      { path: '/security-score', label: 'Security Score', icon: Shield },
      { path: '/daily-challenges', label: 'Daily Challenges', icon: Star },
      { path: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    ],
  },
];

const Sidebar = ({ isOpen }) => {
  const { user } = useContext(AuthContext);
  const { xp, level, levelTitle, streakCount, xpProgress, badges } = useContext(GameContext);

  return (
    <>
      <div className={`fixed inset-0 bg-background/80 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} />
      <aside className={`fixed top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-surface/50 backdrop-blur-xl border-r border-white/5 transition-transform duration-300 ease-in-out z-40 flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <nav className="p-3 space-y-4 flex-1 overflow-y-auto">
          {sections.map((section) => (
            <div key={section.label}>
              <p className="text-[10px] font-bold text-gray-600 uppercase tracking-[0.15em] px-3 mb-1.5">{section.label}</p>
              <div className="space-y-0.5">
                {section.items.map(({ path, label, icon: Icon }) => (
                  <NavLink
                    key={path} to={path} end={path === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive ? 'text-white bg-primary-500/10 border border-primary-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                      }`
                    }
                  >
                    <Icon size={16} />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Gamification Footer */}
        <div className="p-3 mt-auto border-t border-white/5">
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-neonCyan flex items-center justify-center text-white text-xs font-extrabold">{level}</div>
                <div>
                  <p className="text-xs font-bold text-white">{levelTitle}</p>
                  <p className="text-[10px] text-gray-500">{xp} XP</p>
                </div>
              </div>
              {streakCount > 0 && (
                <div className="flex items-center gap-1 text-accent-neonOrange">
                  <Flame size={14} className="streak-fire" />
                  <span className="text-xs font-bold">{streakCount}</span>
                </div>
              )}
            </div>
            <div className="xp-bar">
              <div className="xp-bar-fill" style={{ width: `${xpProgress}%` }} />
            </div>
            <div className="flex items-center justify-between text-[10px] text-gray-500">
              <span>{badges.length} badges</span>
              <span>Next level</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
