import React, { createContext, useState, useEffect, useCallback } from 'react';
import { BADGES, getLevel, getLevelTitle, getXPProgress, getXPForNextLevel, XP_REWARDS } from '../data/gamificationData';

export const GameContext = createContext();

const STORAGE_KEY = 'securelab_game_progress';

const defaultProgress = {
  xp: 0, badges: ['first_login'], streakCount: 0, lastActiveDate: null,
  securityScore: 50, completedChallenges: [], dailyHistory: {},
  stats: { phishingCorrect: 0, passwordsTested: 0, scenariosCompleted: 0, hacksSpotted: 0, incidentsResolved: 0, labsCompleted: 0, breachesChecked: 0 },
};

export const GameProvider = ({ children }) => {
  const [progress, setProgress] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...defaultProgress, ...JSON.parse(saved) } : defaultProgress;
    } catch { return defaultProgress; }
  });
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  // Check and update streak on mount
  useEffect(() => {
    const today = new Date().toDateString();
    if (progress.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      setProgress(p => ({
        ...p,
        lastActiveDate: today,
        streakCount: p.lastActiveDate === yesterday ? p.streakCount + 1 : (p.lastActiveDate === today ? p.streakCount : 1),
      }));
    }
  }, []);

  const addNotification = useCallback((notif) => {
    const id = Date.now() + Math.random();
    setNotifications(n => [...n, { ...notif, id }]);
    setTimeout(() => setNotifications(n => n.filter(x => x.id !== id)), 3000);
  }, []);

  const addXP = useCallback((amount, reason) => {
    setProgress(p => {
      const oldLevel = getLevel(p.xp);
      const newXP = Math.max(0, p.xp + amount);
      const newLevel = getLevel(newXP);
      if (newLevel > oldLevel) {
        setTimeout(() => addNotification({ type: 'level', level: newLevel, title: getLevelTitle(newXP) }), 500);
      }
      return { ...p, xp: newXP };
    });
    if (amount > 0) addNotification({ type: 'xp', amount, reason });
  }, [addNotification]);

  const awardBadge = useCallback((badgeId) => {
    setProgress(p => {
      if (p.badges.includes(badgeId)) return p;
      const badge = BADGES.find(b => b.id === badgeId);
      if (badge) setTimeout(() => addNotification({ type: 'badge', badge }), 300);
      return { ...p, badges: [...p.badges, badgeId] };
    });
  }, [addNotification]);

  const updateStats = useCallback((key, increment = 1) => {
    setProgress(p => ({ ...p, stats: { ...p.stats, [key]: (p.stats[key] || 0) + increment } }));
  }, []);

  const updateSecurityScore = useCallback((score) => {
    setProgress(p => ({ ...p, securityScore: Math.min(100, Math.max(0, score)) }));
  }, []);

  const completeDailyChallenge = useCallback((challengeIdx) => {
    const today = new Date().toDateString();
    setProgress(p => {
      const todayHistory = p.dailyHistory[today] || [];
      if (todayHistory.includes(challengeIdx)) return p;
      const updated = [...todayHistory, challengeIdx];
      return { ...p, dailyHistory: { ...p.dailyHistory, [today]: updated } };
    });
  }, []);

  const completeChallenge = useCallback((challengeId) => {
    setProgress(p => {
      if (p.completedChallenges.includes(challengeId)) return p;
      return { ...p, completedChallenges: [...p.completedChallenges, challengeId] };
    });
  }, []);

  const dismissNotification = useCallback((id) => {
    setNotifications(n => n.filter(x => x.id !== id));
  }, []);

  const level = getLevel(progress.xp);
  const levelTitle = getLevelTitle(progress.xp);
  const xpProgress = getXPProgress(progress.xp);
  const xpForNext = getXPForNextLevel(progress.xp);
  const todayKey = new Date().toDateString();
  const todayChallenges = progress.dailyHistory[todayKey] || [];

  const value = {
    ...progress, level, levelTitle, xpProgress, xpForNext, notifications,
    todayChallenges, addXP, awardBadge, updateStats, updateSecurityScore,
    completeDailyChallenge, completeChallenge, dismissNotification, XP_REWARDS,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};
