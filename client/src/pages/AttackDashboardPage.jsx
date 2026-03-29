import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion } from 'framer-motion';
import { GameContext } from '../context/GameContext';
import GlowCard from '../components/ui/GlowCard';
import TerminalWindow from '../components/ui/TerminalWindow';
import { Activity, Shield, AlertTriangle, Wifi, Globe, Cpu, HardDrive, Zap, CheckCircle } from 'lucide-react';

const ATTACK_TYPES = ['DDoS', 'SQL Injection', 'Port Scan', 'Brute Force', 'XSS Probe', 'Ransomware', 'Phishing', 'DNS Spoofing'];
const COUNTRIES = ['🇨🇳 China', '🇷🇺 Russia', '🇺🇸 USA', '🇧🇷 Brazil', '🇮🇳 India', '🇰🇵 N.Korea', '🇮🇷 Iran', '🇩🇪 Germany', '🇬🇧 UK', '🇳🇬 Nigeria'];
const IPS = () => `${Math.floor(Math.random()*223)+1}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
const SEVERITY = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const AttackDashboardPage = () => {
  const { addXP, updateStats, awardBadge, stats } = useContext(GameContext);
  const [events, setEvents] = useState([]);
  const [metrics, setMetrics] = useState({ cpu: 45, memory: 62, bandwidth: 30, threats: 0 });
  const [activeIncident, setActiveIncident] = useState(null);
  const [incidentResolved, setIncidentResolved] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const intervalRef = useRef(null);
  const logRef = useRef(null);

  useEffect(() => {
    if (!isLive) { clearInterval(intervalRef.current); return; }
    intervalRef.current = setInterval(() => {
      const type = ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)];
      const country = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
      const sev = SEVERITY[Math.floor(Math.random() * SEVERITY.length)];
      const ip = IPS();
      const event = { id: Date.now(), time: new Date().toLocaleTimeString(), type, source: country, ip, severity: sev };
      setEvents(prev => [event, ...prev].slice(0, 50));
      setMetrics(m => ({
        cpu: Math.min(99, Math.max(20, m.cpu + (Math.random() * 10 - 5))),
        memory: Math.min(95, Math.max(40, m.memory + (Math.random() * 6 - 3))),
        bandwidth: Math.min(100, Math.max(10, m.bandwidth + (Math.random() * 15 - 5))),
        threats: m.threats + 1,
      }));
    }, 1500);
    return () => clearInterval(intervalRef.current);
  }, [isLive]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = 0;
  }, [events]);

  const triggerIncident = () => {
    setActiveIncident({
      type: ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)],
      source: IPS(),
      country: COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)],
      severity: 'CRITICAL',
      description: 'Massive attack detected targeting your server infrastructure. Immediate response required.',
    });
    setIncidentResolved(false);
  };

  const resolveIncident = (action) => {
    setIncidentResolved(true);
    addXP(60, `Incident resolved: ${action}`);
    updateStats('incidentsResolved');
    const total = stats.incidentsResolved + 1;
    if (total >= 5) awardBadge('incident_5');
    if (total >= 10) awardBadge('incident_10');
    setTimeout(() => setActiveIncident(null), 2500);
  };

  const sevColor = (s) => s === 'CRITICAL' ? 'text-accent-neonRed' : s === 'HIGH' ? 'text-accent-neonOrange' : s === 'MEDIUM' ? 'text-accent-gold' : 'text-gray-400';

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Activity className="text-accent-neonRed" /> Attack Dashboard
          </h1>
          <p className="text-gray-400 mt-1">Live cyber attack simulation & incident response</p>
        </motion.div>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsLive(!isLive)} className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${isLive ? 'bg-accent-neonGreen/10 border-accent-neonGreen/20 text-accent-neonGreen' : 'bg-white/5 border-white/10 text-gray-400'}`}>
            <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-accent-neonGreen animate-pulse' : 'bg-gray-600'}`} /> {isLive ? 'LIVE' : 'PAUSED'}
          </button>
          <button onClick={triggerIncident} className="btn-danger text-xs flex items-center gap-1">
            <AlertTriangle size={14} /> Trigger Incident
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'CPU', value: metrics.cpu, icon: Cpu, color: metrics.cpu > 80 ? '#FF073A' : '#06B6D4' },
          { label: 'Memory', value: metrics.memory, icon: HardDrive, color: metrics.memory > 85 ? '#FF073A' : '#A855F7' },
          { label: 'Bandwidth', value: metrics.bandwidth, icon: Wifi, color: metrics.bandwidth > 80 ? '#FF073A' : '#39FF14' },
          { label: 'Threats', value: metrics.threats, icon: AlertTriangle, color: '#FFD700', isCount: true },
        ].map(m => (
          <GlowCard key={m.label} color="primary" className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">{m.label}</span>
              <m.icon size={16} style={{ color: m.color }} />
            </div>
            <p className="text-2xl font-extrabold text-white">{m.isCount ? m.value : `${Math.round(m.value)}%`}</p>
            {!m.isCount && (
              <div className="h-1.5 rounded-full bg-white/5 mt-2">
                <motion.div className="h-full rounded-full" animate={{ width: `${m.value}%` }} style={{ backgroundColor: m.color }} />
              </div>
            )}
          </GlowCard>
        ))}
      </div>

      {/* Incident Alert */}
      {activeIncident && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-6 rounded-2xl bg-accent-neonRed/5 border-2 border-accent-neonRed/30 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-neonRed/20 flex items-center justify-center animate-pulse">
              <AlertTriangle className="text-accent-neonRed" size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-accent-neonRed">🚨 CRITICAL INCIDENT: {activeIncident.type}</h3>
              <p className="text-gray-400 text-sm">Source: {activeIncident.country} ({activeIncident.source})</p>
            </div>
          </div>
          <p className="text-gray-300 text-sm">{activeIncident.description}</p>

          {incidentResolved ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-accent-neonGreen font-bold">
              <CheckCircle size={20} /> Incident Resolved Successfully! +60 XP
            </motion.div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {['Block IP', 'Patch Vulnerability', 'Isolate Server', 'Alert Team'].map(action => (
                <button key={action} onClick={() => resolveIncident(action)} className="px-4 py-2 rounded-lg bg-accent-neonRed/10 border border-accent-neonRed/20 text-accent-neonRed text-sm font-semibold hover:bg-accent-neonRed/20 transition-all">
                  {action}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* World Map Visualization */}
        <GlowCard color="cyan" className="p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Globe size={16} className="text-accent-neonCyan" /> Attack Origins</h3>
          <div className="relative bg-white/[0.02] rounded-xl p-6 min-h-[200px] flex flex-wrap gap-3 items-center justify-center">
            {COUNTRIES.slice(0, 6).map((c, i) => {
              const count = events.filter(e => e.source === c).length;
              return (
                <motion.div key={c} animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
                  className="text-center p-3 rounded-xl bg-white/[0.03] border border-white/5"
                >
                  <span className="text-2xl">{c.split(' ')[0]}</span>
                  <p className="text-xs text-gray-400 mt-1">{count}</p>
                </motion.div>
              );
            })}
          </div>
        </GlowCard>

        {/* Threat Feed */}
        <GlowCard color="red" className="p-0">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Zap size={16} className="text-accent-neonRed" /> Threat Feed</h3>
            <span className="text-xs text-gray-500">{events.length} events</span>
          </div>
          <div ref={logRef} className="max-h-[280px] overflow-y-auto p-3 space-y-1 font-mono text-xs">
            {events.slice(0, 20).map(e => (
              <motion.div key={e.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 py-1 px-2 rounded hover:bg-white/[0.02]">
                <span className="text-gray-600">{e.time}</span>
                <span className={`font-bold ${sevColor(e.severity)}`}>[{e.severity}]</span>
                <span className="text-gray-300">{e.type}</span>
                <span className="text-gray-600">from</span>
                <span className="text-accent-neonCyan">{e.ip}</span>
                <span className="text-gray-500 ml-auto">{e.source}</span>
              </motion.div>
            ))}
          </div>
        </GlowCard>
      </div>
    </div>
  );
};

export default AttackDashboardPage;
