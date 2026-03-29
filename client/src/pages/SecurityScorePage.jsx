import React, { useContext } from 'react';
import { motion } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import GlowCard from '../components/ui/GlowCard';
import ProgressRing from '../components/ui/ProgressRing';
import { Shield, Lock, Mail, Users, Bug, Activity, TrendingUp, Award } from 'lucide-react';

const categories = [
  { key: 'phishing', label: 'Phishing Awareness', icon: Mail, stat: 'phishingCorrect', max: 50, color: '#06B6D4' },
  { key: 'password', label: 'Password Hygiene', icon: Lock, stat: 'passwordsTested', max: 25, color: '#39FF14' },
  { key: 'social', label: 'Social Engineering', icon: Users, stat: 'scenariosCompleted', max: 10, color: '#A855F7' },
  { key: 'technical', label: 'Technical Knowledge', icon: Bug, stat: 'hacksSpotted', max: 20, color: '#FF6B35' },
  { key: 'incident', label: 'Incident Response', icon: Activity, stat: 'incidentsResolved', max: 10, color: '#FF073A' },
];

const SecurityScorePage = () => {
  const { securityScore, stats, badges, awardBadge } = useContext(GameContext);

  const catScores = categories.map(c => {
    const val = stats[c.stat] || 0;
    return { ...c, score: Math.min(100, Math.round((val / c.max) * 100)), value: val };
  });

  const avgScore = Math.round(catScores.reduce((a, c) => a + c.score, 0) / catScores.length);

  // Check for score badges
  if (avgScore >= 70) awardBadge('score_70');
  if (avgScore >= 90) awardBadge('score_90');

  const scoreColor = avgScore >= 80 ? '#39FF14' : avgScore >= 60 ? '#06B6D4' : avgScore >= 40 ? '#FFD700' : '#FF073A';
  const scoreLabel = avgScore >= 80 ? 'Excellent' : avgScore >= 60 ? 'Good' : avgScore >= 40 ? 'Fair' : 'Needs Work';

  const tips = catScores.filter(c => c.score < 60).map(c => ({
    category: c.label,
    tip: c.key === 'phishing' ? 'Try the Phishing Simulator to improve detection skills'
      : c.key === 'password' ? 'Visit the Password Lab and test stronger passwords'
      : c.key === 'social' ? 'Complete more Social Engineering scenarios'
      : c.key === 'technical' ? 'Practice Spot-the-Hack challenges to find vulnerabilities'
      : 'Respond to incidents in the Attack Dashboard',
    icon: c.icon,
  }));

  return (
    <div className="space-y-8 pb-12">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Shield className="text-accent-neonCyan" /> Security Score
        </h1>
        <p className="text-gray-400 mt-2">Your personal cybersecurity readiness assessment</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Score */}
        <GlowCard color="cyan" className="p-8 flex flex-col items-center justify-center text-center">
          <ProgressRing progress={avgScore} size={180} strokeWidth={12} color={scoreColor} label={avgScore} sublabel="/ 100" />
          <h3 className="text-xl font-bold text-white mt-4">{scoreLabel}</h3>
          <p className="text-gray-500 text-sm mt-1">Overall Security Score</p>
          <div className="flex items-center gap-2 mt-3 text-xs">
            <Award size={14} className="text-accent-gold" />
            <span className="text-gray-400">{badges.length} badges earned</span>
          </div>
        </GlowCard>

        {/* Category Breakdown */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold text-white px-1">Category Breakdown</h3>
          {catScores.map((c, i) => (
            <motion.div key={c.key} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
              <GlowCard color="primary" className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${c.color}15`, border: `1px solid ${c.color}30` }}>
                    <c.icon size={18} style={{ color: c.color }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300 font-medium">{c.label}</span>
                      <span className="font-bold" style={{ color: c.color }}>{c.score}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/5">
                      <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${c.score}%` }} transition={{ duration: 1, delay: i * 0.15 }} style={{ backgroundColor: c.color, boxShadow: `0 0 8px ${c.color}40` }} />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{c.value}/{c.max} activities completed</p>
                  </div>
                </div>
              </GlowCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      {tips.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp size={20} className="text-accent-gold" /> Recommendations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tips.map((t, i) => (
              <GlowCard key={i} color="gold" className="p-4">
                <div className="flex items-start gap-3">
                  <t.icon size={18} className="text-accent-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-gray-300">{t.category}</p>
                    <p className="text-xs text-gray-500 mt-1">{t.tip}</p>
                  </div>
                </div>
              </GlowCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SecurityScorePage;
