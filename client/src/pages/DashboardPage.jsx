import React, { useContext } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { GameContext } from '../context/GameContext';
import { BADGES } from '../data/gamificationData';
import GlowCard from '../components/ui/GlowCard';
import ProgressRing from '../components/ui/ProgressRing';
import {
  Shield, Mail, Lock, Users, Bug, Activity, Database, FlaskConical,
  Star, Trophy, Flame, Zap, ChevronRight, Award, TrendingUp
} from 'lucide-react';

const modules = [
  { path: '/phishing', label: 'Phishing Simulator', desc: 'Detect fake emails & login pages', icon: Mail, color: 'cyan', emoji: '🎣' },
  { path: '/password-lab', label: 'Password Lab', desc: 'Test & visualize password strength', icon: Lock, color: 'green', emoji: '🔐' },
  { path: '/social-engineering', label: 'Social Engineering', desc: 'Navigate real-world scenarios', icon: Users, color: 'purple', emoji: '🧠' },
  { path: '/spot-the-hack', label: 'Spot the Hack', desc: 'Find vulnerabilities in code', icon: Bug, color: 'orange', emoji: '🐛' },
  { path: '/attack-dashboard', label: 'Attack Dashboard', desc: 'Live cyber attack simulation', icon: Activity, color: 'red', emoji: '📡' },
  { path: '/cyber-labs', label: 'Cyber Labs', desc: 'Hands-on security exercises', icon: FlaskConical, color: 'cyan', emoji: '🧪' },
  { path: '/breach-check', label: 'Breach Check', desc: 'Check email breach exposure', icon: Database, color: 'purple', emoji: '🕵️' },
  { path: '/security-score', label: 'Security Score', desc: 'Your personal readiness', icon: Shield, color: 'cyan', emoji: '🛡️' },
];

const DashboardPage = () => {
  const { user } = useContext(AuthContext);
  const { xp, level, levelTitle, xpProgress, xpForNext, streakCount, badges, securityScore, stats, todayChallenges } = useContext(GameContext);

  const earnedBadges = BADGES.filter(b => badges.includes(b.id)).slice(-5);
  const dailyDone = todayChallenges.length >= 3;
  const scoreColor = securityScore >= 80 ? '#39FF14' : securityScore >= 60 ? '#06B6D4' : securityScore >= 40 ? '#FFD700' : '#FF073A';

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-neonCyan">{user?.name}</span>
          </h1>
          <p className="text-gray-400 mt-1">Your cybersecurity training command center</p>
        </div>
        {streakCount > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-neonOrange/10 border border-accent-neonOrange/20">
            <Flame className="text-accent-neonOrange streak-fire" size={20} />
            <span className="text-lg font-extrabold text-accent-neonOrange">{streakCount}</span>
            <span className="text-xs text-gray-400">day streak</span>
          </div>
        )}
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlowCard color="primary" className="p-5" delay={0.1}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Level</span>
            <Star size={16} className="text-primary-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">{level}</p>
          <p className="text-xs text-primary-400 font-medium mt-1">{levelTitle}</p>
          <div className="xp-bar mt-3">
            <div className="xp-bar-fill" style={{ width: `${xpProgress}%` }} />
          </div>
          <p className="text-[10px] text-gray-500 mt-1">{xp} / {xpForNext} XP</p>
        </GlowCard>

        <GlowCard color="cyan" className="p-5" delay={0.2}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total XP</span>
            <Zap size={16} className="text-accent-neonCyan" />
          </div>
          <p className="text-3xl font-extrabold text-white">{xp.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-1">Experience Points</p>
        </GlowCard>

        <GlowCard color="gold" className="p-5" delay={0.3}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Badges</span>
            <Award size={16} className="text-accent-gold" />
          </div>
          <p className="text-3xl font-extrabold text-white">{badges.length}</p>
          <p className="text-xs text-gray-500 mt-1">of {BADGES.length} earned</p>
        </GlowCard>

        <GlowCard color="green" className="p-5" delay={0.4}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Security</span>
            <Shield size={16} style={{ color: scoreColor }} />
          </div>
          <p className="text-3xl font-extrabold" style={{ color: scoreColor }}>{Math.round((Object.values(stats).reduce((a,b)=>a+b,0) / 7) * 10) || 50}</p>
          <p className="text-xs text-gray-500 mt-1">Security Score</p>
        </GlowCard>
      </div>

      {/* Daily Challenge CTA */}
      <Link to="/daily-challenges">
        <GlowCard color={dailyDone ? 'green' : 'gold'} className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${dailyDone ? 'bg-accent-neonGreen/10 border border-accent-neonGreen/20' : 'bg-accent-gold/10 border border-accent-gold/20 animate-pulse-glow'}`}>
                {dailyDone ? '✅' : '⭐'}
              </div>
              <div>
                <h3 className="text-white font-bold">{dailyDone ? 'Daily Challenges Complete!' : 'Daily Challenges Available'}</h3>
                <p className="text-gray-500 text-sm mt-0.5">{dailyDone ? 'Come back tomorrow for more' : 'Complete 3 challenges to earn +100 XP bonus'}</p>
              </div>
            </div>
            <ChevronRight className="text-gray-600" size={20} />
          </div>
        </GlowCard>
      </Link>

      {/* Training Modules Grid */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp size={18} className="text-primary-400" /> Training Modules
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((m, i) => (
            <Link key={m.path} to={m.path}>
              <GlowCard color={m.color} className="p-5 h-full" delay={i * 0.05}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{m.emoji}</span>
                    <ChevronRight size={16} className="text-gray-600" />
                  </div>
                  <h3 className="text-white font-bold text-sm">{m.label}</h3>
                  <p className="text-gray-500 text-xs">{m.desc}</p>
                </div>
              </GlowCard>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Badges */}
      {earnedBadges.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Award size={18} className="text-accent-gold" /> Recent Badges
            </h2>
            <Link to="/leaderboard" className="text-xs font-semibold text-primary-400 hover:text-white transition-colors">View All →</Link>
          </div>
          <div className="flex gap-4 flex-wrap">
            {earnedBadges.map(b => (
              <motion.div key={b.id} whileHover={{ scale: 1.1 }} className="text-center">
                <div className="badge-icon earned mx-auto"><span>{b.icon}</span></div>
                <p className="text-xs text-gray-300 mt-2 font-medium">{b.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Ethics Banner */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
        <GlowCard color="primary" className="p-4">
          <div className="flex items-center gap-3">
            <Shield className="text-primary-500 flex-shrink-0" size={20} />
            <p className="text-xs text-gray-400 font-medium">
              <strong className="text-gray-300 uppercase mr-1">Educational Platform:</strong>
              All simulations are safe, sandboxed, and designed for learning. No real attacks are performed.
            </p>
          </div>
        </GlowCard>
      </motion.div>
    </div>
  );
};

export default DashboardPage;
