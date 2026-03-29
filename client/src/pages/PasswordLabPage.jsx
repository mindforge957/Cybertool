import React, { useState, useContext, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import { COMMON_PASSWORDS } from '../data/gamificationData';
import GlowCard from '../components/ui/GlowCard';
import TerminalWindow from '../components/ui/TerminalWindow';
import { Lock, Eye, EyeOff, Zap, Shield, Clock, AlertTriangle } from 'lucide-react';

const calcStrength = (pw) => {
  if (!pw) return { score: 0, label: 'None', color: '#555', time: '-', entropy: 0, checks: [] };
  let score = 0;
  const checks = [];
  const len = pw.length;
  if (len >= 8) { score += 20; checks.push({ label: '8+ characters', pass: true }); } else checks.push({ label: '8+ characters', pass: false });
  if (len >= 12) { score += 10; checks.push({ label: '12+ characters', pass: true }); } else checks.push({ label: '12+ characters', pass: false });
  if (len >= 16) score += 10;
  if (/[a-z]/.test(pw)) { score += 10; checks.push({ label: 'Lowercase', pass: true }); } else checks.push({ label: 'Lowercase', pass: false });
  if (/[A-Z]/.test(pw)) { score += 10; checks.push({ label: 'Uppercase', pass: true }); } else checks.push({ label: 'Uppercase', pass: false });
  if (/[0-9]/.test(pw)) { score += 10; checks.push({ label: 'Numbers', pass: true }); } else checks.push({ label: 'Numbers', pass: false });
  if (/[^a-zA-Z0-9]/.test(pw)) { score += 15; checks.push({ label: 'Special chars', pass: true }); } else checks.push({ label: 'Special chars', pass: false });
  if (!/(.)\1{2,}/.test(pw)) { score += 5; checks.push({ label: 'No repeating chars', pass: true }); } else checks.push({ label: 'No repeating chars', pass: false });
  if (COMMON_PASSWORDS.includes(pw.toLowerCase())) { score = Math.min(score, 10); checks.push({ label: 'Not in common list', pass: false }); } else checks.push({ label: 'Not in common list', pass: true });

  let charsetSize = 0;
  if (/[a-z]/.test(pw)) charsetSize += 26;
  if (/[A-Z]/.test(pw)) charsetSize += 26;
  if (/[0-9]/.test(pw)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) charsetSize += 32;
  const entropy = Math.round(len * Math.log2(charsetSize || 1));

  const combos = Math.pow(charsetSize || 1, len);
  const bfps = 1e10; // 10 billion guesses/sec
  const seconds = combos / bfps;
  let time;
  if (seconds < 1) time = 'Instantly';
  else if (seconds < 60) time = `${Math.round(seconds)} seconds`;
  else if (seconds < 3600) time = `${Math.round(seconds/60)} minutes`;
  else if (seconds < 86400) time = `${Math.round(seconds/3600)} hours`;
  else if (seconds < 31536000) time = `${Math.round(seconds/86400)} days`;
  else if (seconds < 31536000 * 1000) time = `${Math.round(seconds/31536000)} years`;
  else if (seconds < 31536000 * 1e6) time = `${Math.round(seconds/31536000/1000)}K years`;
  else time = `${(seconds/31536000/1e6).toExponential(1)} million years`;

  score = Math.min(score, 100);
  const label = score < 20 ? 'Very Weak' : score < 40 ? 'Weak' : score < 60 ? 'Fair' : score < 80 ? 'Strong' : 'Maximum';
  const color = score < 20 ? '#FF073A' : score < 40 ? '#FF6B35' : score < 60 ? '#FFD700' : score < 80 ? '#06B6D4' : '#39FF14';
  return { score, label, color, time, entropy, checks };
};

const PasswordLabPage = () => {
  const { addXP, updateStats, awardBadge, stats } = useContext(GameContext);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [cracking, setCracking] = useState(false);
  const [crackDisplay, setCrackDisplay] = useState('');
  const [xpAwarded, setXpAwarded] = useState(false);
  const intervalRef = useRef(null);

  const strength = calcStrength(password);

  useEffect(() => {
    if (strength.score >= 80 && password.length > 0 && !xpAwarded) {
      addXP(30, 'Maximum strength password');
      updateStats('passwordsTested');
      setXpAwarded(true);
      const total = stats.passwordsTested + 1;
      if (total >= 10) awardBadge('password_10');
      if (total >= 25) awardBadge('password_master');
    } else if (password.length > 0 && strength.score < 80 && !xpAwarded) {
      // Award basic XP for testing
    }
  }, [strength.score]);

  useEffect(() => { setXpAwarded(false); }, [password]);

  const startCrackAnimation = () => {
    if (!password) return;
    setCracking(true);
    setCrackDisplay('');
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let revealed = 0;
    let iterations = 0;

    intervalRef.current = setInterval(() => {
      iterations++;
      let display = '';
      for (let i = 0; i < password.length; i++) {
        if (i < revealed) display += password[i];
        else display += chars[Math.floor(Math.random() * chars.length)];
      }
      setCrackDisplay(display);

      if (iterations % (Math.max(5, Math.floor(strength.score / 5))) === 0) {
        revealed++;
        if (revealed >= password.length) {
          clearInterval(intervalRef.current);
          setCrackDisplay(password);
          setCracking(false);
          addXP(15, 'Password crack simulation');
        }
      }
    }, 50);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  return (
    <div className="space-y-8 pb-12">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Lock className="text-accent-neonGreen" /> Password Lab
        </h1>
        <p className="text-gray-400 mt-2">Analyze password strength and visualize cracking attempts</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <GlowCard color="green" className="p-6 space-y-6">
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Type a password to test..." className="input-field pr-12 font-mono" />
              <button onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Strength</span>
                <span className="font-bold" style={{ color: strength.color }}>{strength.label}</span>
              </div>
              <div className="h-3 rounded-full bg-white/5 overflow-hidden">
                <motion.div className="h-full rounded-full" animate={{ width: `${strength.score}%` }} transition={{ duration: 0.5 }} style={{ backgroundColor: strength.color, boxShadow: `0 0 10px ${strength.color}40` }} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <Clock size={16} className="mx-auto text-gray-400 mb-1" />
                <p className="text-xs text-gray-500">Crack Time</p>
                <p className="text-sm font-bold text-white mt-1">{strength.time}</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <Zap size={16} className="mx-auto text-gray-400 mb-1" />
                <p className="text-xs text-gray-500">Entropy</p>
                <p className="text-sm font-bold text-white mt-1">{strength.entropy} bits</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <Shield size={16} className="mx-auto text-gray-400 mb-1" />
                <p className="text-xs text-gray-500">Score</p>
                <p className="text-sm font-bold text-white mt-1">{strength.score}/100</p>
              </div>
            </div>

            <div className="space-y-2">
              {strength.checks.map((c, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className={c.pass ? 'text-accent-neonGreen' : 'text-accent-neonRed'}>{c.pass ? '✓' : '✗'}</span>
                  <span className={c.pass ? 'text-gray-300' : 'text-gray-500'}>{c.label}</span>
                </div>
              ))}
            </div>
          </GlowCard>

          {COMMON_PASSWORDS.includes(password.toLowerCase()) && password && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl bg-accent-neonRed/10 border border-accent-neonRed/20 flex items-center gap-3">
              <AlertTriangle className="text-accent-neonRed flex-shrink-0" size={20} />
              <p className="text-sm text-accent-neonRed font-medium">This password is in the top leaked passwords list!</p>
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <GlowCard color="cyan" className="p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="text-accent-neonCyan" size={20} /> Brute Force Visualization
            </h3>
            <p className="text-gray-500 text-sm">Watch a simulated brute-force attack attempt to crack your password character by character.</p>
            <button onClick={startCrackAnimation} disabled={!password || cracking} className="btn-primary w-full disabled:opacity-50">
              {cracking ? 'Cracking...' : 'Start Crack Simulation'}
            </button>
          </GlowCard>

          <TerminalWindow title="brute_force.py — output">
            <div className="min-h-[120px]">
              {crackDisplay ? (
                <div className="space-y-2">
                  <p className="text-gray-500">{'>'} Attempting brute force...</p>
                  <p className="text-xl font-bold tracking-widest text-accent-neonGreen">{crackDisplay}</p>
                  {!cracking && crackDisplay === password && <p className="text-accent-neonRed mt-2">{'>'} Password cracked!</p>}
                </div>
              ) : (
                <p className="text-gray-600">{'>'} Enter a password and click "Start Crack Simulation"</p>
              )}
            </div>
          </TerminalWindow>

          <GlowCard color="primary" className="p-5">
            <h4 className="font-bold text-sm text-white mb-3">💡 Pro Tips</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>• Use passphrases: <span className="text-accent-neonGreen font-mono">correct-horse-battery-staple</span></li>
              <li>• Length matters more than complexity</li>
              <li>• Never reuse passwords across sites</li>
              <li>• Use a password manager</li>
              <li>• Enable 2FA wherever possible</li>
            </ul>
          </GlowCard>
        </div>
      </div>
    </div>
  );
};

export default PasswordLabPage;
