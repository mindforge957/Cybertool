import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import { SOCIAL_SCENARIOS } from '../data/gamificationData';
import GlowCard from '../components/ui/GlowCard';
import { Users, ChevronRight, CheckCircle, XCircle, RotateCcw, Shield } from 'lucide-react';

const SocialEngineeringPage = () => {
  const { addXP, updateStats, awardBadge, stats, completedChallenges, completeChallenge } = useContext(GameContext);
  const [currentIdx, setCurrentIdx] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [scenarioResults, setScenarioResults] = useState({});

  const scenario = currentIdx !== null ? SOCIAL_SCENARIOS[currentIdx] : null;
  const completedCount = Object.keys(scenarioResults).length;

  const handleSelect = (optIdx) => {
    if (showExplanation) return;
    const opt = scenario.options[optIdx];
    setSelectedOption(optIdx);
    setShowExplanation(true);
    setScenarioResults(prev => ({ ...prev, [scenario.id]: opt.correct }));

    if (opt.correct) {
      addXP(40, 'Social engineering defense');
      updateStats('scenariosCompleted');
      completeChallenge(`social_${scenario.id}`);
      const total = stats.scenariosCompleted + 1;
      if (total >= 5) awardBadge('social_5');
      if (total >= SOCIAL_SCENARIOS.length) awardBadge('social_all');
    }
  };

  const nextScenario = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    if (currentIdx < SOCIAL_SCENARIOS.length - 1) setCurrentIdx(currentIdx + 1);
    else setCurrentIdx(null);
  };

  // Menu view
  if (currentIdx === null) {
    return (
      <div className="space-y-8 pb-12">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Users className="text-accent-neonPurple" /> Social Engineering
          </h1>
          <p className="text-gray-400 mt-2">Navigate real-world social engineering scenarios. Make the right call.</p>
        </motion.div>

        <div className="flex items-center gap-4 p-4 rounded-xl bg-surface/50 border border-white/5">
          <Shield className="text-accent-neonPurple" size={20} />
          <div className="flex-1">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-400">Progress</span>
              <span className="text-white font-bold">{completedCount}/{SOCIAL_SCENARIOS.length}</span>
            </div>
            <div className="h-2 rounded-full bg-white/5">
              <div className="h-full rounded-full bg-gradient-to-r from-accent-neonPurple to-primary-500 transition-all" style={{ width: `${(completedCount / SOCIAL_SCENARIOS.length) * 100}%` }} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SOCIAL_SCENARIOS.map((s, i) => {
            const done = scenarioResults[s.id] !== undefined;
            const passed = scenarioResults[s.id] === true;
            return (
              <GlowCard key={s.id} color={done ? (passed ? 'green' : 'red') : 'purple'} className="p-5" delay={i * 0.05} onClick={() => { setCurrentIdx(i); setSelectedOption(null); setShowExplanation(false); }}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${s.difficulty === 'easy' ? 'bg-green-500/10 text-green-400' : s.difficulty === 'medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}`}>{s.difficulty}</span>
                      {done && <span className={`text-xs ${passed ? 'text-accent-neonGreen' : 'text-accent-neonRed'}`}>{passed ? '✓ Passed' : '✗ Failed'}</span>}
                    </div>
                    <h3 className="text-white font-bold">{s.title}</h3>
                    <p className="text-gray-500 text-xs mt-1 line-clamp-2">{s.narrative.slice(0, 80)}...</p>
                  </div>
                  <ChevronRight className="text-gray-600 mt-1" size={18} />
                </div>
              </GlowCard>
            );
          })}
        </div>
      </div>
    );
  }

  // Scenario view
  return (
    <div className="space-y-6 pb-12 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${scenario.difficulty === 'easy' ? 'bg-green-500/10 text-green-400' : scenario.difficulty === 'medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}`}>{scenario.difficulty}</span>
          <span className="text-sm text-gray-400">{currentIdx + 1} of {SOCIAL_SCENARIOS.length}</span>
        </div>
        <button onClick={() => setCurrentIdx(null)} className="btn-secondary text-xs">All Scenarios</button>
      </div>

      <GlowCard color="purple" className="p-8">
        <h2 className="text-2xl font-extrabold text-white mb-4">{scenario.title}</h2>
        <p className="text-gray-300 leading-relaxed">{scenario.narrative}</p>
      </GlowCard>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">What do you do?</h3>
        {scenario.options.map((opt, i) => (
          <motion.button key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
            onClick={() => handleSelect(i)}
            disabled={showExplanation}
            className={`w-full text-left p-5 rounded-xl border transition-all duration-300 ${
              showExplanation
                ? (i === selectedOption
                  ? (opt.correct ? 'bg-accent-neonGreen/10 border-accent-neonGreen/30' : 'bg-accent-neonRed/10 border-accent-neonRed/30')
                  : (opt.correct ? 'bg-accent-neonGreen/5 border-accent-neonGreen/20' : 'bg-surface/30 border-white/5 opacity-50'))
                : 'bg-surface/50 border-white/5 hover:border-accent-neonPurple/30 hover:bg-accent-neonPurple/5'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-sm font-bold text-gray-400 flex-shrink-0">{String.fromCharCode(65 + i)}</span>
              <div className="flex-1">
                <p className="text-gray-200 font-medium text-sm">{opt.text}</p>
                <AnimatePresence>
                  {showExplanation && (i === selectedOption || opt.correct) && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 flex items-start gap-2">
                      {opt.correct ? <CheckCircle className="text-accent-neonGreen flex-shrink-0 mt-0.5" size={14} /> : <XCircle className="text-accent-neonRed flex-shrink-0 mt-0.5" size={14} />}
                      <p className="text-xs text-gray-400">{opt.explanation}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {showExplanation && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center">
          <button onClick={nextScenario} className="btn-primary flex items-center gap-2">
            {currentIdx < SOCIAL_SCENARIOS.length - 1 ? <>Next Scenario <ChevronRight size={16} /></> : 'Back to All Scenarios'}
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default SocialEngineeringPage;
