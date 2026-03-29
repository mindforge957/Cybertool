import React, { useState, useContext, useMemo } from 'react';
import { motion } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import { DAILY_CHALLENGE_POOL } from '../data/gamificationData';
import GlowCard from '../components/ui/GlowCard';
import { Flame, Calendar, CheckCircle, Star, Trophy, Zap } from 'lucide-react';

const getDailySeed = () => {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};

const seededShuffle = (arr, seed) => {
  const a = [...arr];
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const DailyChallengesPage = () => {
  const { addXP, awardBadge, streakCount, todayChallenges, completeDailyChallenge, XP_REWARDS } = useContext(GameContext);
  const [selectedAnswer, setSelectedAnswer] = useState({});
  const [showResult, setShowResult] = useState({});

  const seed = getDailySeed();
  const dailyQuestions = useMemo(() => seededShuffle(DAILY_CHALLENGE_POOL, seed).slice(0, 3), [seed]);

  const handleAnswer = (qIdx, ansIdx) => {
    if (showResult[qIdx] !== undefined) return;
    const q = dailyQuestions[qIdx];
    const correct = ansIdx === q.correct;
    setSelectedAnswer(prev => ({ ...prev, [qIdx]: ansIdx }));
    setShowResult(prev => ({ ...prev, [qIdx]: correct }));
    completeDailyChallenge(qIdx);

    if (correct) addXP(35, 'Daily challenge');

    // Check if all 3 done
    const afterCount = todayChallenges.length + 1;
    if (afterCount >= 3) {
      setTimeout(() => addXP(100, 'Daily bonus — all 3 complete!'), 500);
      if (streakCount >= 7) awardBadge('streak_7');
      if (streakCount >= 30) awardBadge('streak_30');
      if (streakCount >= 100) awardBadge('streak_100');
    }
  };

  const allDone = todayChallenges.length >= 3 || Object.keys(showResult).length >= 3;

  // Generate last 14 days for calendar
  const calendarDays = useMemo(() => {
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000);
      days.push({ date: date.toDateString(), label: date.getDate(), day: date.toLocaleDateString('en', { weekday: 'short' }) });
    }
    return days;
  }, []);

  return (
    <div className="space-y-8 pb-12">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Star className="text-accent-gold" /> Daily Challenges
        </h1>
        <p className="text-gray-400 mt-2">Complete 3 challenges daily to maintain your streak</p>
      </motion.div>

      {/* Streak & Calendar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlowCard color="orange" className="p-6 text-center">
          <Flame className="mx-auto text-accent-neonOrange streak-fire mb-2" size={40} />
          <p className="text-4xl font-extrabold text-white">{streakCount}</p>
          <p className="text-sm text-gray-400 mt-1">Day Streak</p>
          {streakCount >= 7 && <p className="text-xs text-accent-gold mt-2">🔥 On fire!</p>}
        </GlowCard>

        <GlowCard color="primary" className="p-6 md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={16} className="text-primary-400" />
            <span className="text-sm font-semibold text-gray-300">Activity Calendar</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((d, i) => {
              const isToday = d.date === new Date().toDateString();
              const hasActivity = isToday ? allDone : i < 13 && Math.random() > 0.4;
              return (
                <div key={i} className="text-center">
                  <p className="text-[10px] text-gray-600 mb-1">{d.day}</p>
                  <div className={`w-8 h-8 mx-auto rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                    isToday ? (allDone ? 'bg-accent-neonGreen/20 text-accent-neonGreen border border-accent-neonGreen/30' : 'bg-primary-500/20 text-primary-400 border border-primary-500/30') :
                    hasActivity ? 'bg-accent-neonGreen/10 text-accent-neonGreen/60' : 'bg-white/[0.02] text-gray-600'
                  }`}>
                    {d.label}
                  </div>
                </div>
              );
            })}
          </div>
        </GlowCard>
      </div>

      {/* Today's Challenges */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Today's Challenges</h3>
          <span className="text-sm text-gray-400">{Math.min(todayChallenges.length, 3) + Object.keys(showResult).length > 3 ? 3 : Object.keys(showResult).length}/3 completed</span>
        </div>

        {dailyQuestions.map((q, qIdx) => {
          const answered = showResult[qIdx] !== undefined || todayChallenges.includes(qIdx);
          const wasCorrect = showResult[qIdx];
          return (
            <GlowCard key={qIdx} color={answered ? (wasCorrect ? 'green' : 'red') : 'gold'} className="p-6" delay={qIdx * 0.1}>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${answered ? (wasCorrect ? 'bg-accent-neonGreen/20 text-accent-neonGreen' : 'bg-accent-neonRed/20 text-accent-neonRed') : 'bg-accent-gold/20 text-accent-gold'}`}>
                    {answered ? (wasCorrect ? '✓' : '✗') : qIdx + 1}
                  </div>
                  <h4 className="text-white font-semibold flex-1">{q.question}</h4>
                  <span className="text-xs text-gray-500">+35 XP</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => (
                    <button key={oi} onClick={() => handleAnswer(qIdx, oi)} disabled={answered}
                      className={`text-left p-3 rounded-xl border text-sm transition-all ${
                        answered
                          ? (oi === q.correct ? 'bg-accent-neonGreen/10 border-accent-neonGreen/20 text-accent-neonGreen' :
                             oi === selectedAnswer[qIdx] ? 'bg-accent-neonRed/10 border-accent-neonRed/20 text-accent-neonRed' :
                             'bg-surface/30 border-white/5 text-gray-600')
                          : 'bg-surface/50 border-white/5 text-gray-300 hover:border-accent-gold/20 hover:bg-accent-gold/5'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </GlowCard>
          );
        })}
      </div>

      {allDone && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center p-8 rounded-2xl bg-gradient-to-r from-accent-gold/5 to-accent-neonOrange/5 border border-accent-gold/20">
          <Trophy className="mx-auto text-accent-gold mb-3" size={40} />
          <h3 className="text-xl font-bold text-white">Daily Challenges Complete! 🎉</h3>
          <p className="text-gray-400 text-sm mt-2">Come back tomorrow to keep your streak going</p>
        </motion.div>
      )}
    </div>
  );
};

export default DailyChallengesPage;
