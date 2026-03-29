import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import { SPOT_THE_HACK_CHALLENGES } from '../data/gamificationData';
import GlowCard from '../components/ui/GlowCard';
import TerminalWindow from '../components/ui/TerminalWindow';
import { Bug, CheckCircle, ChevronRight, Target, Eye } from 'lucide-react';

const SpotTheHackPage = () => {
  const { addXP, updateStats, awardBadge, stats, completedChallenges, completeChallenge } = useContext(GameContext);
  const [currentIdx, setCurrentIdx] = useState(null);
  const [foundVulns, setFoundVulns] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [challengeResults, setChallengeResults] = useState({});

  const challenge = currentIdx !== null ? SPOT_THE_HACK_CHALLENGES[currentIdx] : null;
  const completedCount = Object.keys(challengeResults).length;

  const handleLineClick = (lineNum) => {
    if (showAll) return;
    const vuln = challenge.vulnerabilities.find(v => v.line === lineNum);
    if (vuln && !foundVulns.includes(lineNum)) {
      setFoundVulns(prev => [...prev, lineNum]);
      if (foundVulns.length + 1 >= challenge.vulnerabilities.length) {
        setShowAll(true);
        addXP(50, 'Spot-the-hack complete');
        updateStats('hacksSpotted');
        completeChallenge(`hack_${challenge.id}`);
        setChallengeResults(prev => ({ ...prev, [challenge.id]: true }));
        const total = stats.hacksSpotted + 1;
        if (total >= 10) awardBadge('hack_10');
        if (total >= 20) awardBadge('hack_20');
      }
    }
  };

  const revealAll = () => {
    setShowAll(true);
    setChallengeResults(prev => ({ ...prev, [challenge.id]: foundVulns.length > 0 }));
  };

  const nextChallenge = () => {
    setFoundVulns([]);
    setShowAll(false);
    if (currentIdx < SPOT_THE_HACK_CHALLENGES.length - 1) setCurrentIdx(currentIdx + 1);
    else setCurrentIdx(null);
  };

  if (currentIdx === null) {
    return (
      <div className="space-y-8 pb-12">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Bug className="text-accent-neonOrange" /> Spot the Hack
          </h1>
          <p className="text-gray-400 mt-2">Find security vulnerabilities hidden in code snippets</p>
        </motion.div>

        <div className="flex items-center gap-4 p-4 rounded-xl bg-surface/50 border border-white/5">
          <Target className="text-accent-neonOrange" size={20} />
          <div className="flex-1">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-400">Challenges Completed</span>
              <span className="text-white font-bold">{completedCount}/{SPOT_THE_HACK_CHALLENGES.length}</span>
            </div>
            <div className="h-2 rounded-full bg-white/5">
              <div className="h-full rounded-full bg-gradient-to-r from-accent-neonOrange to-accent-neonRed transition-all" style={{ width: `${(completedCount / SPOT_THE_HACK_CHALLENGES.length) * 100}%` }} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SPOT_THE_HACK_CHALLENGES.map((c, i) => {
            const done = challengeResults[c.id] !== undefined;
            return (
              <GlowCard key={c.id} color={done ? 'green' : 'orange'} className="p-5" delay={i * 0.05} onClick={() => { setCurrentIdx(i); setFoundVulns([]); setShowAll(false); }}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${c.difficulty === 'easy' ? 'bg-green-500/10 text-green-400' : c.difficulty === 'medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}`}>{c.difficulty}</span>
                    <span className="text-xs text-gray-500">{c.category}</span>
                  </div>
                  <h3 className="text-white font-bold">{c.title}</h3>
                  <p className="text-gray-500 text-xs">{c.vulnerabilities.length} vulnerability{c.vulnerabilities.length > 1 ? 'ies' : 'y'} to find</p>
                  {done && <span className="text-accent-neonGreen text-xs font-semibold">✓ Completed</span>}
                </div>
              </GlowCard>
            );
          })}
        </div>
      </div>
    );
  }

  const codeLines = challenge.code.split('\n');
  const vulnLines = challenge.vulnerabilities.map(v => v.line);

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">{challenge.title}</h2>
          <p className="text-gray-500 text-sm mt-1">{challenge.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">{foundVulns.length}/{challenge.vulnerabilities.length} found</span>
          <button onClick={() => setCurrentIdx(null)} className="btn-secondary text-xs">All Challenges</button>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-accent-neonOrange/5 border border-accent-neonOrange/20 text-sm text-accent-neonOrange flex items-center gap-2">
        <Eye size={16} /> Click on the suspicious lines in the code below
      </div>

      <TerminalWindow title={`challenge_${challenge.id}.js`}>
        <div className="space-y-0">
          {codeLines.map((line, i) => {
            const lineNum = i + 1;
            const isVuln = vulnLines.includes(lineNum);
            const isFound = foundVulns.includes(lineNum);
            const isRevealed = showAll && isVuln;
            return (
              <div key={i} onClick={() => isVuln && handleLineClick(lineNum)}
                className={`flex gap-3 px-2 py-1 -mx-2 rounded cursor-pointer transition-all ${
                  isFound || isRevealed ? 'bg-accent-neonRed/10 border-l-2 border-accent-neonRed' :
                  isVuln && !showAll ? 'hover:bg-white/5' : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className="text-gray-600 select-none w-6 text-right text-xs leading-6">{lineNum}</span>
                <span className={`flex-1 ${isFound || isRevealed ? 'text-accent-neonRed' : 'text-accent-neonGreen/90'}`}>{line}</span>
                {(isFound || isRevealed) && <Bug className="text-accent-neonRed flex-shrink-0" size={14} />}
              </div>
            );
          })}
        </div>
      </TerminalWindow>

      <AnimatePresence>
        {(showAll || foundVulns.length > 0) && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            {challenge.vulnerabilities.map((v, i) => {
              const revealed = foundVulns.includes(v.line) || showAll;
              if (!revealed) return null;
              return (
                <div key={i} className="p-4 rounded-xl bg-accent-neonRed/5 border border-accent-neonRed/20">
                  <p className="text-accent-neonRed font-bold text-sm flex items-center gap-2"><Bug size={14} /> Line {v.line}: {v.text}</p>
                  <p className="text-gray-400 text-xs mt-2">{v.explanation}</p>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-3 justify-center">
        {!showAll && <button onClick={revealAll} className="btn-secondary">Reveal All</button>}
        <button onClick={nextChallenge} className="btn-primary flex items-center gap-2">
          {currentIdx < SPOT_THE_HACK_CHALLENGES.length - 1 ? <>Next Challenge <ChevronRight size={16} /></> : 'Back to All'}
        </button>
      </div>
    </div>
  );
};

export default SpotTheHackPage;
