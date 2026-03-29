import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import { BREACH_DATABASE } from '../data/gamificationData';
import GlowCard from '../components/ui/GlowCard';
import { Search, Shield, AlertTriangle, CheckCircle, Database, Calendar, Users, Lock } from 'lucide-react';

const BreachCheckPage = () => {
  const { addXP, updateStats, awardBadge, stats } = useContext(GameContext);
  const [email, setEmail] = useState('');
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [scanPhase, setScanPhase] = useState('');

  const handleCheck = async () => {
    if (!email || !email.includes('@')) return;
    setScanning(true);
    setResults(null);

    const phases = ['Connecting to breach databases...', 'Scanning dark web repositories...', 'Checking leaked credential dumps...', 'Cross-referencing email hashes...', 'Compiling results...'];
    for (let i = 0; i < phases.length; i++) {
      setScanPhase(phases[i]);
      await new Promise(r => setTimeout(r, 600));
    }

    // Simulate finding breaches (educational - randomly select 2-5 breaches)
    const numBreaches = Math.floor(Math.random() * 4) + 2;
    const found = [...BREACH_DATABASE].sort(() => Math.random() - 0.5).slice(0, numBreaches);
    setResults(found);
    setScanning(false);
    setScanPhase('');

    addXP(20, 'Breach check completed');
    updateStats('breachesChecked');
    if (stats.breachesChecked + 1 >= 5) awardBadge('breach_5');
  };

  const sevColor = (s) => s === 'critical' ? 'text-accent-neonRed border-accent-neonRed/20 bg-accent-neonRed/5' : s === 'high' ? 'text-accent-neonOrange border-accent-neonOrange/20 bg-accent-neonOrange/5' : 'text-accent-gold border-accent-gold/20 bg-accent-gold/5';

  return (
    <div className="space-y-8 pb-12">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Database className="text-accent-neonPurple" /> Breach Check
        </h1>
        <p className="text-gray-400 mt-2">Check if an email has been exposed in known data breaches (simulated)</p>
      </motion.div>

      {/* Search */}
      <GlowCard color="purple" className="p-8">
        <div className="max-w-xl mx-auto space-y-4 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-accent-neonPurple/10 border border-accent-neonPurple/20 flex items-center justify-center mb-4">
            <Search className="text-accent-neonPurple" size={32} />
          </div>
          <h3 className="text-xl font-bold text-white">Email Breach Scanner</h3>
          <p className="text-gray-500 text-sm">Enter any email to check against our simulated breach database</p>
          <div className="flex gap-3">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" className="input-field flex-1" onKeyDown={e => e.key === 'Enter' && handleCheck()} />
            <button onClick={handleCheck} disabled={scanning || !email} className="btn-primary whitespace-nowrap disabled:opacity-50">
              {scanning ? 'Scanning...' : 'Check Breaches'}
            </button>
          </div>
          {scanning && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-accent-neonCyan font-mono flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-accent-neonCyan/30 border-t-accent-neonCyan rounded-full animate-spin" />
              {scanPhase}
            </motion.div>
          )}
        </div>
      </GlowCard>

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="p-5 rounded-xl bg-accent-neonRed/5 border border-accent-neonRed/20 flex items-center gap-4">
              <AlertTriangle className="text-accent-neonRed flex-shrink-0" size={24} />
              <div>
                <p className="text-accent-neonRed font-bold">⚠️ Found in {results.length} breach{results.length > 1 ? 'es' : ''}</p>
                <p className="text-gray-400 text-sm mt-1">This is a simulated result for educational purposes</p>
              </div>
            </div>

            <div className="space-y-4">
              {results.map((breach, i) => (
                <motion.div key={breach.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                  <GlowCard color={breach.severity === 'critical' ? 'red' : 'orange'} className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-lg font-bold text-white">{breach.name}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="flex items-center gap-1 text-xs text-gray-400"><Calendar size={12} />{breach.year}</span>
                          <span className="flex items-center gap-1 text-xs text-gray-400"><Users size={12} />{breach.records} records</span>
                        </div>
                      </div>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${sevColor(breach.severity)}`}>{breach.severity}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {breach.types.map(t => (
                        <span key={t} className="text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 text-gray-400">{t}</span>
                      ))}
                    </div>
                  </GlowCard>
                </motion.div>
              ))}
            </div>

            {/* Safety Recommendations */}
            <GlowCard color="green" className="p-6 space-y-4">
              <h3 className="font-bold text-white flex items-center gap-2"><Shield size={18} className="text-accent-neonGreen" /> Safety Recommendations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { icon: Lock, text: 'Change passwords on all affected accounts immediately' },
                  { icon: Shield, text: 'Enable two-factor authentication everywhere' },
                  { icon: Search, text: 'Check for unauthorized account activity' },
                  { icon: Database, text: 'Use unique passwords for each service' },
                ].map((r, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/5">
                    <r.icon size={16} className="text-accent-neonGreen flex-shrink-0" />
                    <p className="text-xs text-gray-300">{r.text}</p>
                  </div>
                ))}
              </div>
            </GlowCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Breach Timeline */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">📅 Major Breach Timeline</h3>
        <div className="relative pl-8 space-y-4">
          <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-gradient-to-b from-accent-neonPurple/50 to-transparent" />
          {BREACH_DATABASE.sort((a, b) => b.year - a.year).map((b, i) => (
            <motion.div key={b.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="relative flex items-start gap-4">
              <div className="absolute left-[-20px] w-3 h-3 rounded-full bg-accent-neonPurple border-2 border-background" />
              <div className="flex-1 p-3 rounded-xl bg-surface/50 border border-white/5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-white">{b.name}</span>
                  <span className="text-xs text-gray-500">{b.year}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">{b.records} records compromised</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BreachCheckPage;
