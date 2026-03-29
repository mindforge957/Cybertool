import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import GlowCard from '../components/ui/GlowCard';
import TerminalWindow from '../components/ui/TerminalWindow';
import { FlaskConical, Lock, Network, Shield, FileSearch, ChevronRight, CheckCircle, ArrowLeft } from 'lucide-react';

const LABS = [
  {
    id: 'encryption', title: 'Encryption Lab', icon: '🔐', color: 'cyan', desc: 'Encrypt and decrypt messages with classic ciphers',
    steps: [
      { instruction: 'Choose a cipher: Caesar Shift', type: 'caesar' },
      { instruction: 'Enter a message to encrypt', type: 'input' },
      { instruction: 'Try to decrypt without knowing the key', type: 'decrypt' },
    ]
  },
  {
    id: 'firewall', title: 'Firewall Config Lab', icon: '🛡️', color: 'green', desc: 'Configure firewall rules to block threats',
    steps: [
      { instruction: 'Review incoming traffic requests', type: 'review' },
      { instruction: 'Set rules: ALLOW or BLOCK each request', type: 'rules' },
      { instruction: 'Test your configuration', type: 'test' },
    ]
  },
  {
    id: 'network', title: 'Network Analysis', icon: '📡', color: 'purple', desc: 'Analyze packet captures to find suspicious traffic',
    steps: [
      { instruction: 'Review captured network packets', type: 'packets' },
      { instruction: 'Identify suspicious connections', type: 'identify' },
      { instruction: 'Report findings', type: 'report' },
    ]
  },
  {
    id: 'forensics', title: 'Digital Forensics', icon: '🔍', color: 'orange', desc: 'Examine files and metadata for hidden evidence',
    steps: [
      { instruction: 'Examine file metadata', type: 'metadata' },
      { instruction: 'Find hidden data in files', type: 'hidden' },
      { instruction: 'Build the forensic report', type: 'forensic_report' },
    ]
  },
  {
    id: 'logs', title: 'Log Analysis', icon: '📋', color: 'red', desc: 'Parse server logs to detect intrusion attempts',
    steps: [
      { instruction: 'Review authentication logs', type: 'auth_logs' },
      { instruction: 'Identify brute force patterns', type: 'patterns' },
      { instruction: 'Determine the attacker IP', type: 'attacker' },
    ]
  },
];

const CaesarLab = ({ onComplete }) => {
  const [message, setMessage] = useState('');
  const [shift, setShift] = useState(3);
  const [encrypted, setEncrypted] = useState('');
  const [guessShift, setGuessShift] = useState('');
  const [decrypted, setDecrypted] = useState('');
  const [step, setStep] = useState(0);

  const caesarEncrypt = (text, s) => text.split('').map(c => {
    if (c.match(/[a-z]/)) return String.fromCharCode(((c.charCodeAt(0) - 97 + s) % 26) + 97);
    if (c.match(/[A-Z]/)) return String.fromCharCode(((c.charCodeAt(0) - 65 + s) % 26) + 65);
    return c;
  }).join('');

  const handleEncrypt = () => {
    const enc = caesarEncrypt(message, shift);
    setEncrypted(enc);
    setStep(1);
  };

  const handleDecrypt = () => {
    const dec = caesarEncrypt(encrypted, -parseInt(guessShift || 0));
    setDecrypted(dec);
    if (parseInt(guessShift) === shift) { setStep(2); onComplete(); }
  };

  return (
    <div className="space-y-6">
      {step === 0 && (
        <div className="space-y-4">
          <p className="text-gray-300 text-sm">Caesar cipher shifts each letter by a fixed number. Enter a message:</p>
          <input value={message} onChange={e => setMessage(e.target.value)} placeholder="Enter secret message..." className="input-field font-mono" />
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">Shift:</span>
            <input type="range" min="1" max="25" value={shift} onChange={e => setShift(parseInt(e.target.value))} className="flex-1" />
            <span className="text-accent-neonCyan font-bold font-mono w-8">{shift}</span>
          </div>
          <button onClick={handleEncrypt} disabled={!message} className="btn-primary disabled:opacity-50">Encrypt →</button>
        </div>
      )}
      {step >= 1 && (
        <div className="space-y-4">
          <TerminalWindow title="caesar_cipher.py">
            <p className="text-gray-500">{'>'} Original: <span className="text-white">{message}</span></p>
            <p className="text-gray-500">{'>'} Encrypted: <span className="text-accent-neonGreen font-bold">{encrypted}</span></p>
            {decrypted && <p className="text-gray-500">{'>'} Decrypted (shift {guessShift}): <span className={parseInt(guessShift) === shift ? 'text-accent-neonGreen' : 'text-accent-neonRed'}>{decrypted}</span></p>}
          </TerminalWindow>
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-gray-400 text-sm">Now try to crack it! Guess the shift value:</p>
              <div className="flex gap-3">
                <input type="number" min="1" max="25" value={guessShift} onChange={e => setGuessShift(e.target.value)} placeholder="Shift?" className="input-field w-24 font-mono" />
                <button onClick={handleDecrypt} className="btn-secondary">Try Decrypt</button>
              </div>
            </div>
          )}
          {step === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-xl bg-accent-neonGreen/10 border border-accent-neonGreen/20 flex items-center gap-2 text-accent-neonGreen font-bold text-sm">
              <CheckCircle size={18} /> Correct! You cracked the cipher with shift {shift}!
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

const FirewallLab = ({ onComplete }) => {
  const [rules, setRules] = useState({});
  const [tested, setTested] = useState(false);
  const requests = [
    { id: 1, ip: '192.168.1.100', port: 80, type: 'HTTP', desc: 'Internal web server', shouldAllow: true },
    { id: 2, ip: '45.33.32.156', port: 22, type: 'SSH', desc: 'Unknown external SSH', shouldAllow: false },
    { id: 3, ip: '10.0.0.5', port: 443, type: 'HTTPS', desc: 'Internal API', shouldAllow: true },
    { id: 4, ip: '185.220.101.1', port: 4444, type: 'TCP', desc: 'Known malicious IP (Tor exit)', shouldAllow: false },
    { id: 5, ip: '172.16.0.10', port: 53, type: 'DNS', desc: 'Internal DNS server', shouldAllow: true },
    { id: 6, ip: '91.234.99.42', port: 3389, type: 'RDP', desc: 'External RDP attempt', shouldAllow: false },
  ];

  const handleTest = () => {
    setTested(true);
    const allCorrect = requests.every(r => (rules[r.id] === 'allow') === r.shouldAllow);
    if (allCorrect) onComplete();
  };

  return (
    <div className="space-y-4">
      <p className="text-gray-400 text-sm">Set ALLOW or BLOCK for each incoming connection:</p>
      <div className="space-y-2">
        {requests.map(r => (
          <div key={r.id} className={`flex items-center gap-4 p-3 rounded-xl border transition-all ${tested ? ((rules[r.id] === 'allow') === r.shouldAllow ? 'border-accent-neonGreen/20 bg-accent-neonGreen/5' : 'border-accent-neonRed/20 bg-accent-neonRed/5') : 'border-white/5 bg-surface/50'}`}>
            <div className="flex-1">
              <p className="text-sm font-mono text-gray-300">{r.ip}:{r.port} <span className="text-gray-500">({r.type})</span></p>
              <p className="text-xs text-gray-500">{r.desc}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setRules(prev => ({ ...prev, [r.id]: 'allow' }))} className={`px-3 py-1 rounded text-xs font-bold ${rules[r.id] === 'allow' ? 'bg-accent-neonGreen/20 text-accent-neonGreen' : 'bg-white/5 text-gray-500'}`}>ALLOW</button>
              <button onClick={() => setRules(prev => ({ ...prev, [r.id]: 'block' }))} className={`px-3 py-1 rounded text-xs font-bold ${rules[r.id] === 'block' ? 'bg-accent-neonRed/20 text-accent-neonRed' : 'bg-white/5 text-gray-500'}`}>BLOCK</button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={handleTest} disabled={Object.keys(rules).length < requests.length} className="btn-primary disabled:opacity-50">
        Test Configuration
      </button>
      {tested && (
        <p className={`text-sm font-bold ${requests.every(r => (rules[r.id] === 'allow') === r.shouldAllow) ? 'text-accent-neonGreen' : 'text-accent-neonRed'}`}>
          {requests.every(r => (rules[r.id] === 'allow') === r.shouldAllow) ? '✓ Perfect firewall config!' : '✗ Some rules are incorrect. External/unknown connections should be blocked.'}
        </p>
      )}
    </div>
  );
};

const GenericLab = ({ lab, onComplete }) => {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  const advance = () => {
    if (step >= lab.steps.length - 1) { setDone(true); onComplete(); }
    else setStep(s => s + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        {lab.steps.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-accent-neonCyan' : 'bg-white/5'}`} />
        ))}
      </div>
      <TerminalWindow title={`${lab.id}_lab`}>
        <p className="text-accent-neonCyan mb-2">{'>'} Step {step + 1}: {lab.steps[step].instruction}</p>
        <p className="text-gray-500">{'>'} [Simulated environment active]</p>
        <p className="text-gray-600 mt-2">{'>'} Processing analysis...</p>
        <p className="text-accent-neonGreen mt-1">{'>'} Results ready. Review findings above.</p>
      </TerminalWindow>
      {done ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-xl bg-accent-neonGreen/10 border border-accent-neonGreen/20 text-accent-neonGreen font-bold text-sm flex items-center gap-2">
          <CheckCircle size={18} /> Lab completed successfully!
        </motion.div>
      ) : (
        <button onClick={advance} className="btn-primary">
          {step >= lab.steps.length - 1 ? 'Complete Lab' : 'Next Step →'}
        </button>
      )}
    </div>
  );
};

const CyberLabsPage = () => {
  const { addXP, updateStats, awardBadge, stats, completedChallenges, completeChallenge } = useContext(GameContext);
  const [activeLab, setActiveLab] = useState(null);
  const [completedLabs, setCompletedLabs] = useState({});

  const handleComplete = (labId) => {
    if (completedLabs[labId]) return;
    setCompletedLabs(prev => ({ ...prev, [labId]: true }));
    addXP(75, 'Lab completed');
    updateStats('labsCompleted');
    completeChallenge(`lab_${labId}`);
    const total = stats.labsCompleted + 1;
    if (total >= 1) awardBadge('lab_1');
    if (total >= LABS.length) awardBadge('lab_all');
  };

  if (activeLab) {
    const lab = LABS.find(l => l.id === activeLab);
    return (
      <div className="space-y-6 pb-12 max-w-3xl mx-auto">
        <div className="flex items-center gap-3">
          <button onClick={() => setActiveLab(null)} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2"><span className="text-2xl">{lab.icon}</span> {lab.title}</h2>
            <p className="text-gray-500 text-sm">{lab.desc}</p>
          </div>
        </div>
        {activeLab === 'encryption' ? <CaesarLab onComplete={() => handleComplete('encryption')} /> :
         activeLab === 'firewall' ? <FirewallLab onComplete={() => handleComplete('firewall')} /> :
         <GenericLab lab={lab} onComplete={() => handleComplete(activeLab)} />}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <FlaskConical className="text-accent-neonCyan" /> Cyber Labs
        </h1>
        <p className="text-gray-400 mt-2">Hands-on cybersecurity labs in sandboxed environments</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {LABS.map((lab, i) => {
          const done = completedLabs[lab.id];
          return (
            <GlowCard key={lab.id} color={lab.color} className="p-6" delay={i * 0.08} onClick={() => setActiveLab(lab.id)}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{lab.icon}</span>
                  {done && <span className="text-accent-neonGreen text-xs font-bold flex items-center gap-1"><CheckCircle size={14} /> Done</span>}
                </div>
                <h3 className="text-white font-bold text-lg">{lab.title}</h3>
                <p className="text-gray-500 text-sm">{lab.desc}</p>
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-400">
                  {lab.steps.length} steps <ChevronRight size={14} />
                </div>
              </div>
            </GlowCard>
          );
        })}
      </div>
    </div>
  );
};

export default CyberLabsPage;
