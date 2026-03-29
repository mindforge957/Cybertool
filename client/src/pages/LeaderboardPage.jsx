import React, { useContext } from 'react';
import { motion } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import { BADGES, getLevelTitle, getLevel, getXPProgress } from '../data/gamificationData';
import GlowCard from '../components/ui/GlowCard';
import ProgressRing from '../components/ui/ProgressRing';
import { Trophy, Medal, Crown, Star, Flame, Shield, Award } from 'lucide-react';

// Generate mock leaderboard players
const MOCK_PLAYERS = [
  { name: 'CyberNinja', xp: 4850, streak: 32, badges: 12 },
  { name: 'H4ckDefender', xp: 4200, streak: 28, badges: 10 },
  { name: 'ShieldMaster', xp: 3750, streak: 21, badges: 9 },
  { name: 'SecureBot', xp: 3100, streak: 15, badges: 8 },
  { name: 'FirewallPro', xp: 2800, streak: 12, badges: 7 },
  { name: 'ByteGuard', xp: 2400, streak: 9, badges: 6 },
  { name: 'DataShield', xp: 2100, streak: 7, badges: 5 },
  { name: 'CryptoKnight', xp: 1800, streak: 5, badges: 4 },
  { name: 'NetWarden', xp: 1500, streak: 3, badges: 3 },
  { name: 'PixelGuard', xp: 1200, streak: 2, badges: 2 },
];

const LeaderboardPage = () => {
  const { xp, badges, streakCount, level, levelTitle } = useContext(GameContext);

  // Insert current user into leaderboard
  const currentUser = { name: 'You', xp, streak: streakCount, badges: badges.length, isUser: true };
  const allPlayers = [...MOCK_PLAYERS, currentUser].sort((a, b) => b.xp - a.xp);
  const userRank = allPlayers.findIndex(p => p.isUser) + 1;

  const podiumColors = ['text-accent-gold', 'text-gray-300', 'text-accent-neonOrange'];
  const podiumIcons = [Crown, Medal, Medal];
  const podiumBg = ['bg-accent-gold/5 border-accent-gold/20', 'bg-gray-500/5 border-gray-500/20', 'bg-accent-neonOrange/5 border-accent-neonOrange/20'];

  const earnedBadges = BADGES.filter(b => badges.includes(b.id));
  const lockedBadges = BADGES.filter(b => !badges.includes(b.id));

  return (
    <div className="space-y-8 pb-12">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Trophy className="text-accent-gold" /> Leaderboard
        </h1>
        <p className="text-gray-400 mt-2">Rankings, badges, and your progress</p>
      </motion.div>

      {/* Your Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Rank', value: `#${userRank}`, icon: Trophy, color: 'text-accent-gold' },
          { label: 'Level', value: `${level}`, sub: levelTitle, icon: Star, color: 'text-primary-400' },
          { label: 'Total XP', value: xp.toLocaleString(), icon: Zap, color: 'text-accent-neonCyan' },
          { label: 'Streak', value: `${streakCount}🔥`, icon: Flame, color: 'text-accent-neonOrange' },
        ].map((s, i) => (
          <GlowCard key={i} color="primary" className="p-4 text-center" delay={i * 0.1}>
            <s.icon className={`mx-auto ${s.color} mb-2`} size={20} />
            <p className="text-2xl font-extrabold text-white">{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            {s.sub && <p className="text-[10px] text-primary-400 mt-0.5">{s.sub}</p>}
          </GlowCard>
        ))}
      </div>

      {/* Podium + Full List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Podium */}
        <div className="lg:col-span-1">
          <h3 className="text-lg font-bold text-white mb-4">🏆 Top 3</h3>
          <div className="space-y-3">
            {allPlayers.slice(0, 3).map((p, i) => {
              const PIcon = podiumIcons[i];
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}>
                  <div className={`p-4 rounded-xl border ${podiumBg[i]} ${p.isUser ? 'ring-2 ring-primary-500/50' : ''}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-lg font-bold ${podiumColors[i]}`}>
                        <PIcon size={20} />
                      </div>
                      <div className="flex-1">
                        <p className={`font-bold text-sm ${p.isUser ? 'text-primary-400' : 'text-white'}`}>{p.name}</p>
                        <p className="text-xs text-gray-500">Lv.{getLevel(p.xp)} · {getLevelTitle(p.xp)}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-bold ${podiumColors[i]}`}>{p.xp.toLocaleString()}</p>
                        <p className="text-[10px] text-gray-500">XP</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Full Rankings */}
        <div className="lg:col-span-2">
          <h3 className="text-lg font-bold text-white mb-4">Full Rankings</h3>
          <GlowCard color="primary" className="p-0 overflow-hidden">
            <div className="divide-y divide-white/5">
              {allPlayers.map((p, i) => (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className={`flex items-center gap-4 p-4 transition-colors ${p.isUser ? 'bg-primary-500/5' : 'hover:bg-white/[0.02]'}`}
                >
                  <span className={`w-8 text-center font-extrabold text-sm ${i < 3 ? podiumColors[i] : 'text-gray-500'}`}>
                    {i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-neonPurple flex items-center justify-center text-white text-xs font-bold">
                    {p.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${p.isUser ? 'text-primary-400' : 'text-gray-200'}`}>{p.name}</p>
                    <p className="text-[10px] text-gray-500">Lv.{getLevel(p.xp)} · {p.badges} 🏅 · {p.streak}🔥</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">{p.xp.toLocaleString()}</p>
                    <p className="text-[10px] text-gray-500">XP</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlowCard>
        </div>
      </div>

      {/* Badges Collection */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2"><Award size={20} className="text-accent-gold" /> Your Badges ({earnedBadges.length}/{BADGES.length})</h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {earnedBadges.map(b => (
            <motion.div key={b.id} whileHover={{ scale: 1.1 }} className="text-center">
              <div className="badge-icon earned mx-auto"><span>{b.icon}</span></div>
              <p className="text-xs text-gray-300 mt-2 font-medium">{b.name}</p>
            </motion.div>
          ))}
          {lockedBadges.map(b => (
            <motion.div key={b.id} whileHover={{ scale: 1.05 }} className="text-center group" title={b.desc}>
              <div className="badge-icon locked mx-auto"><span>{b.icon}</span></div>
              <p className="text-xs text-gray-600 mt-2">{b.name}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Zap = ({ size, className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>
);

export default LeaderboardPage;
