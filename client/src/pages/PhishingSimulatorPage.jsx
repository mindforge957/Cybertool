import React, { useState, useContext, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import { PHISHING_EMAILS } from '../data/gamificationData';
import GlowCard from '../components/ui/GlowCard';
import { Mail, AlertTriangle, CheckCircle, XCircle, Shield, ArrowRight, RotateCcw, Eye, ExternalLink } from 'lucide-react';

const PhishingSimulatorPage = () => {
  const { addXP, updateStats, awardBadge, stats } = useContext(GameContext);
  const [currentRound, setCurrentRound] = useState(0);
  const [results, setResults] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const [mode, setMode] = useState('menu'); // menu, inbox, login

  const emails = useMemo(() => {
    const shuffled = [...PHISHING_EMAILS].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 6);
  }, [currentRound]);

  const handleClassify = (email, userChoice) => {
    const correct = (userChoice === 'phishing') === email.isPhishing;
    const result = { email, userChoice, correct };
    setResults(prev => [...prev, result]);
    setShowResult(true);

    if (correct) {
      addXP(25, 'Correct phishing detection');
      updateStats('phishingCorrect');
      const total = stats.phishingCorrect + 1;
      if (total >= 5) awardBadge('phishing_5');
      if (total >= 25) awardBadge('phishing_25');
      if (total >= 50) awardBadge('phishing_50');
    } else {
      addXP(-10, 'Missed phishing detection');
    }

    setTimeout(() => {
      setShowResult(false);
      setSelectedEmail(null);
      if (results.length + 1 >= emails.length) setGameComplete(true);
    }, 2000);
  };

  const resetGame = () => {
    setResults([]);
    setSelectedEmail(null);
    setShowResult(false);
    setGameComplete(false);
    setCurrentRound(r => r + 1);
    setMode('menu');
  };

  const score = results.filter(r => r.correct).length;
  const classifiedIds = results.map(r => r.email.id);

  if (mode === 'menu') {
    return (
      <div className="space-y-8 pb-12">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Mail className="text-accent-neonCyan" /> Phishing Simulator
          </h1>
          <p className="text-gray-400 mt-2">Train your eye to detect phishing emails and fake login pages</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlowCard color="cyan" className="p-8" onClick={() => setMode('inbox')}>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-accent-neonCyan/10 border border-accent-neonCyan/20 flex items-center justify-center">
                <Mail className="text-accent-neonCyan" size={32} />
              </div>
              <h3 className="text-xl font-bold text-white">Email Inbox Challenge</h3>
              <p className="text-gray-400 text-sm">Classify emails as safe or phishing. Earn +25 XP per correct detection.</p>
              <div className="flex items-center justify-center gap-2 text-accent-neonCyan text-sm font-semibold">
                Start Challenge <ArrowRight size={16} />
              </div>
            </div>
          </GlowCard>

          <GlowCard color="purple" className="p-8" onClick={() => setMode('login')}>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-accent-neonPurple/10 border border-accent-neonPurple/20 flex items-center justify-center">
                <ExternalLink className="text-accent-neonPurple" size={32} />
              </div>
              <h3 className="text-xl font-bold text-white">Fake Login Detection</h3>
              <p className="text-gray-400 text-sm">Spot cloned login pages with subtle differences. Can you tell the fake?</p>
              <div className="flex items-center justify-center gap-2 text-accent-neonPurple text-sm font-semibold">
                Start Challenge <ArrowRight size={16} />
              </div>
            </div>
          </GlowCard>
        </div>

        <GlowCard color="primary" className="p-6">
          <div className="flex items-center gap-4">
            <Shield className="text-primary-400" size={24} />
            <div>
              <p className="text-sm font-semibold text-gray-300">Your Phishing Detection Stats</p>
              <p className="text-xs text-gray-500 mt-1">{stats.phishingCorrect} correct detections total</p>
            </div>
          </div>
        </GlowCard>
      </div>
    );
  }

  if (mode === 'login') {
    return <FakeLoginChallenge onBack={() => setMode('menu')} />;
  }

  // Inbox mode
  if (gameComplete) {
    return (
      <div className="space-y-8 pb-12">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6 py-12">
          <div className="text-6xl mb-4">{score >= emails.length * 0.7 ? '🏆' : '📧'}</div>
          <h2 className="text-3xl font-extrabold text-white">Round Complete!</h2>
          <p className="text-xl text-gray-300">{score} / {emails.length} <span className="text-gray-500">correct</span></p>
          <div className="flex gap-2 justify-center flex-wrap mt-4">
            {results.map((r, i) => (
              <div key={i} className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${r.correct ? 'bg-accent-neonGreen/10 text-accent-neonGreen border border-accent-neonGreen/20' : 'bg-accent-neonRed/10 text-accent-neonRed border border-accent-neonRed/20'}`}>
                {r.correct ? '✓' : '✗'}
              </div>
            ))}
          </div>
          <button onClick={resetGame} className="btn-primary flex items-center gap-2 mx-auto mt-6">
            <RotateCcw size={16} /> Play Again
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <Mail className="text-accent-neonCyan" /> Inbox Challenge
          </h1>
          <p className="text-gray-500 text-sm mt-1">Classify each email — is it safe or phishing?</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">{results.length}/{emails.length}</span>
          <button onClick={() => setMode('menu')} className="btn-secondary text-xs">Back</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-2">
          {emails.map((email, i) => {
            const classified = classifiedIds.includes(email.id);
            const result = results.find(r => r.email.id === email.id);
            return (
              <motion.div key={email.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                onClick={() => !classified && !showResult && setSelectedEmail(email)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                  selectedEmail?.id === email.id ? 'bg-primary-500/10 border-primary-500/30' :
                  classified ? (result?.correct ? 'bg-accent-neonGreen/5 border-accent-neonGreen/20 opacity-60' : 'bg-accent-neonRed/5 border-accent-neonRed/20 opacity-60') :
                  'bg-surface/50 border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${classified ? (result?.correct ? 'bg-accent-neonGreen/20 text-accent-neonGreen' : 'bg-accent-neonRed/20 text-accent-neonRed') : 'bg-white/5 text-gray-400'}`}>
                    {classified ? (result?.correct ? '✓' : '✗') : <Mail size={14} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-200 truncate">{email.fromName}</p>
                    <p className="text-xs text-gray-500 truncate">{email.subject}</p>
                  </div>
                  {!classified && <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${email.difficulty === 'easy' ? 'bg-green-500/10 text-green-400' : email.difficulty === 'medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}`}>{email.difficulty}</span>}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedEmail ? (
              <motion.div key={selectedEmail.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <GlowCard color="cyan" className="p-6 space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-white">{selectedEmail.subject}</h3>
                    </div>
                    <p className="text-sm text-gray-400">From: <span className="text-gray-300">{selectedEmail.fromName}</span> &lt;<span className="text-accent-neonCyan font-mono text-xs">{selectedEmail.from}</span>&gt;</p>
                  </div>
                  <div className="border-t border-white/5 pt-4">
                    <p className="text-gray-300 text-sm leading-relaxed">{selectedEmail.body}</p>
                  </div>

                  {showResult ? (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className={`p-4 rounded-xl border ${results[results.length-1]?.correct ? 'bg-accent-neonGreen/10 border-accent-neonGreen/20' : 'bg-accent-neonRed/10 border-accent-neonRed/20'}`}>
                      <div className="flex items-center gap-2 mb-2">
                        {results[results.length-1]?.correct ? <CheckCircle className="text-accent-neonGreen" size={20} /> : <XCircle className="text-accent-neonRed" size={20} />}
                        <span className={`font-bold text-sm ${results[results.length-1]?.correct ? 'text-accent-neonGreen' : 'text-accent-neonRed'}`}>
                          {results[results.length-1]?.correct ? 'Correct!' : 'Wrong!'} This email is {selectedEmail.isPhishing ? 'PHISHING' : 'SAFE'}
                        </span>
                      </div>
                      <div className="space-y-1 mt-2">
                        {selectedEmail.hints.map((h, i) => <p key={i} className="text-xs text-gray-400 flex items-center gap-2"><Eye size={12} className="text-gray-500" /> {h}</p>)}
                      </div>
                    </motion.div>
                  ) : (
                    <div className="flex gap-3 pt-2">
                      <button onClick={() => handleClassify(selectedEmail, 'safe')} className="flex-1 py-3 rounded-xl bg-accent-neonGreen/10 border border-accent-neonGreen/20 text-accent-neonGreen font-semibold text-sm hover:bg-accent-neonGreen/20 transition-all flex items-center justify-center gap-2">
                        <CheckCircle size={18} /> Safe Email
                      </button>
                      <button onClick={() => handleClassify(selectedEmail, 'phishing')} className="flex-1 py-3 rounded-xl bg-accent-neonRed/10 border border-accent-neonRed/20 text-accent-neonRed font-semibold text-sm hover:bg-accent-neonRed/20 transition-all flex items-center justify-center gap-2">
                        <AlertTriangle size={18} /> Phishing!
                      </button>
                    </div>
                  )}
                </GlowCard>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-64 text-gray-500">
                <Mail size={48} className="opacity-30 mb-4" />
                <p className="text-sm font-medium">Select an email to analyze</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const FAKE_LOGINS = [
  { id: 1, brand: 'Google', url: 'accounts.google.com/signin', isFake: false, clue: 'Legitimate Google domain' },
  { id: 2, brand: 'Google', url: 'accounts.g00gle-login.com/signin', isFake: true, clue: 'Uses "g00gle" with zeros instead of "o"s and extra domain' },
  { id: 3, brand: 'Facebook', url: 'www.facebook.com/login', isFake: false, clue: 'Official Facebook URL' },
  { id: 4, brand: 'Facebook', url: 'faceb00k-secure.com/login', isFake: true, clue: 'Misspelled domain "faceb00k" with extra "secure" suffix' },
  { id: 5, brand: 'PayPal', url: 'www.paypal.com/signin', isFake: false, clue: 'Legitimate PayPal domain' },
  { id: 6, brand: 'PayPal', url: 'paypal-verify.secure-login.net/signin', isFake: true, clue: 'Completely different domain, PayPal just used as subdomain prefix' },
];

const FakeLoginChallenge = ({ onBack }) => {
  const { addXP, updateStats } = useContext(GameContext);
  const [current, setCurrent] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(null);
  const [score, setScore] = useState(0);
  const items = useMemo(() => [...FAKE_LOGINS].sort(() => Math.random() - 0.5), []);

  const handleAnswer = (isFake) => {
    const isCorrect = isFake === items[current].isFake;
    setCorrect(isCorrect);
    setAnswered(true);
    if (isCorrect) {
      setScore(s => s + 1);
      addXP(25, 'Spotted fake login');
      updateStats('phishingCorrect');
    }
  };

  const next = () => {
    setAnswered(false);
    setCorrect(null);
    setCurrent(c => c + 1);
  };

  if (current >= items.length) {
    return (
      <div className="text-center py-16 space-y-4">
        <div className="text-6xl">🔒</div>
        <h2 className="text-2xl font-extrabold text-white">Challenge Complete!</h2>
        <p className="text-gray-400">{score}/{items.length} fake logins detected</p>
        <button onClick={onBack} className="btn-primary mt-4">Back to Menu</button>
      </div>
    );
  }

  const item = items[current];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Fake Login Detection</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">{current + 1}/{items.length}</span>
          <button onClick={onBack} className="btn-secondary text-xs">Back</button>
        </div>
      </div>

      <GlowCard color="purple" className="p-8">
        <div className="space-y-6 text-center">
          <div className="inline-block px-6 py-3 bg-white/[0.02] rounded-xl border border-white/10">
            <p className="text-xs text-gray-500 mb-1">URL Bar</p>
            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="text-accent-neonGreen">🔒 https://</span>
              <span className="text-white">{item.url}</span>
            </div>
          </div>

          <div className="p-8 bg-white/[0.02] rounded-2xl border border-white/5">
            <div className="text-4xl mb-3">{item.brand === 'Google' ? '🔍' : item.brand === 'Facebook' ? '👤' : '💳'}</div>
            <h3 className="text-xl font-bold text-white mb-1">Sign in to {item.brand}</h3>
            <p className="text-gray-500 text-sm">Enter your credentials to continue</p>
            <div className="mt-4 space-y-3 max-w-xs mx-auto">
              <div className="input-field text-gray-500 text-left text-sm">user@email.com</div>
              <div className="input-field text-gray-500 text-left text-sm">••••••••</div>
            </div>
          </div>

          {answered ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <div className={`p-4 rounded-xl border ${correct ? 'bg-accent-neonGreen/10 border-accent-neonGreen/20' : 'bg-accent-neonRed/10 border-accent-neonRed/20'}`}>
                <p className={`font-bold text-sm ${correct ? 'text-accent-neonGreen' : 'text-accent-neonRed'}`}>
                  {correct ? '✓ Correct!' : '✗ Wrong!'} This login page is {item.isFake ? 'FAKE' : 'REAL'}
                </p>
                <p className="text-xs text-gray-400 mt-1">{item.clue}</p>
              </div>
              <button onClick={next} className="btn-primary">Next →</button>
            </motion.div>
          ) : (
            <div className="flex gap-3 justify-center">
              <button onClick={() => handleAnswer(false)} className="px-8 py-3 rounded-xl bg-accent-neonGreen/10 border border-accent-neonGreen/20 text-accent-neonGreen font-semibold text-sm hover:bg-accent-neonGreen/20 transition-all">
                ✓ Real Login
              </button>
              <button onClick={() => handleAnswer(true)} className="px-8 py-3 rounded-xl bg-accent-neonRed/10 border border-accent-neonRed/20 text-accent-neonRed font-semibold text-sm hover:bg-accent-neonRed/20 transition-all">
                ✗ Fake Login
              </button>
            </div>
          )}
        </div>
      </GlowCard>
    </div>
  );
};

export default PhishingSimulatorPage;
