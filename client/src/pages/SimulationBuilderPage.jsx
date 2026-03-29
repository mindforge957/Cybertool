import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { Plus, Copy, Trash2, ToggleLeft, ToggleRight, ExternalLink, Send, Mail, X, PenTool, CheckCircle2, ShieldAlert } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const SimulationBuilderPage = () => {
  const [simulations, setSimulations] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'camera', theme: 'dark', warningText: 'This is a cybersecurity awareness simulation. No real data is collected.', description: '' });
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState('');
  const [emailModal, setEmailModal] = useState(null);
  const [emailTo, setEmailTo] = useState('');
  const [emailSending, setEmailSending] = useState(false);
  const [emailMsg, setEmailMsg] = useState('');

  useEffect(() => { loadSimulations(); }, []);

  const loadSimulations = async () => {
    try {
      const { data } = await api.get('/simulation');
      setSimulations(data.data || []);
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/simulation/create', form);
      setShowCreate(false);
      setForm({ title: '', type: 'camera', theme: 'dark', warningText: 'This is a cybersecurity awareness simulation. No real data is collected.', description: '' });
      loadSimulations();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create simulation');
    } finally { setLoading(false); }
  };

  const toggleSim = async (id) => {
    try {
      await api.put(`/simulation/${id}/toggle`);
      loadSimulations();
    } catch (err) { console.error(err); }
  };

  const deleteSim = async (id) => {
    if (!window.confirm('Delete this simulation?')) return;
    try {
      await api.delete(`/simulation/${id}`);
      loadSimulations();
    } catch (err) { console.error(err); }
  };

  const copyLink = (link) => {
    const url = `${window.location.origin}/sim/${link}`;
    navigator.clipboard.writeText(url);
    setCopied(link);
    setTimeout(() => setCopied(''), 2000);
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setEmailSending(true);
    setEmailMsg('');
    try {
      const { data } = await api.post('/email/send-simulation', {
        email: emailTo,
        simulationId: emailModal._id
      });
      setEmailMsg(data.message || 'Email sent successfully!');
      setEmailTo('');
    } catch (err) {
      setEmailMsg(err.response?.data?.error || 'Failed to send email');
    } finally { setEmailSending(false); }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Builder</h1>
          <p className="text-gray-400 font-medium mt-1">Design and deploy security awareness campaigns</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)} className="flex items-center gap-2">
          {showCreate ? <X size={18} /> : <Plus size={18} />}
          {showCreate ? 'Cancel' : 'New Campaign'}
        </Button>
      </motion.div>

      {/* Create Form */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
            animate={{ opacity: 1, height: 'auto', overflow: 'visible' }}
            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <Card className="p-8 relative overflow-hidden">
               <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary-500 rounded-full blur-[80px] opacity-10 pointer-events-none" />
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/5">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center border border-primary-500/20">
                      <PenTool size={20} className="text-primary-400"/>
                  </div>
                <h3 className="text-xl font-bold text-white tracking-tight">Campaign Configuration</h3>
              </div>

              <form onSubmit={handleCreate} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Campaign Title"
                    type="text"
                    value={form.title}
                    onChange={e => setForm({...form, title: e.target.value})}
                    placeholder="e.g. Q3 Camera Permission Test"
                    required
                  />

                  <div>
                    <label className="block text-sm font-bold text-gray-300 mb-2 tracking-wide uppercase">Attack Vector</label>
                    <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-medium appearance-none">
                      <option value="camera" className="bg-background">📷 Camera Hijack</option>
                      <option value="location" className="bg-background">📍 Location Spoofing</option>
                      <option value="both" className="bg-background">📷📍 Multi-Vector (Both)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-300 mb-2 tracking-wide uppercase">Visual Theme</label>
                    <select value={form.theme} onChange={e => setForm({...form, theme: e.target.value})}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-medium appearance-none">
                      <option value="dark" className="bg-background">🌙 Modern Dark</option>
                      <option value="light" className="bg-background">☀️ Corporate Light</option>
                      <option value="neon" className="bg-background">⚡ Hacker Neon</option>
                    </select>
                  </div>

                  <Input
                    label="Description (Internal)"
                    type="text"
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                    placeholder="Brief objective of this test"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-300 mb-2 tracking-wide uppercase">User Education Message (Post-Action)</label>
                  <textarea value={form.warningText} onChange={e => setForm({...form, warningText: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-medium h-24 resize-none leading-relaxed" required />
                    <p className="text-xs text-gray-500 mt-2 font-medium">This text is shown to the user after they interact with the simulation, explaining it was a training exercise.</p>
                </div>

                <div className="flex gap-4 pt-4 border-t border-white/5">
                  <Button type="submit" disabled={loading} className="px-8">
                    {loading ? 'Deploying...' : 'Deploy Campaign'}
                  </Button>
                  <Button type="button" variant="secondary" onClick={() => setShowCreate(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Simulations List */}
      <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        {simulations.length === 0 ? (
          <Card className="p-16 text-center border-dashed border-2 border-white/10 flex flex-col items-center justify-center">
             <ShieldAlert className="text-gray-600 mb-4 opacity-50" size={48} />
             <h3 className="text-xl font-bold text-gray-300 tracking-tight">No Active Campaigns</h3>
            <p className="text-gray-500 mt-2 font-medium max-w-sm">Create your first simulation to start training your team.</p>
          </Card>
        ) : (
          simulations.map((sim, i) => (
            <motion.div 
               key={sim._id} 
               initial={{ opacity: 0, y: 20 }} 
               animate={{ opacity: 1, y: 0 }} 
               transition={{ delay: i * 0.05 }}
               className="group"
            >
              <Card className="p-0 overflow-hidden hover:border-white/20 transition-all duration-300">
                <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-white tracking-tight truncate">{sim.title}</h3>
                      <span className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-extrabold tracking-widest border ${sim.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-500/10 text-gray-500 border-gray-500/20'}`}>
                        {sim.isActive ? 'Active' : 'Draft'}
                      </span>
                      <span className="px-2.5 py-1 rounded-md text-[10px] uppercase font-extrabold tracking-widest bg-primary-500/10 text-primary-400 border border-primary-500/20">{sim.type}</span>
                    </div>
                    {sim.description && <p className="text-sm text-gray-400 truncate mb-3">{sim.description}</p>}
                    
                    <div className="flex items-center gap-6 text-xs text-gray-500 font-medium">
                      <span className="flex items-center gap-1.5" title="Views"><div className="w-1.5 h-1.5 rounded-full bg-gray-600"/> {sim.totalViews} Hits</span>
                      <span className="flex items-center gap-1.5" title="Allowed"><div className="w-1.5 h-1.5 rounded-full bg-red-500"/> {sim.totalAllows} Failures</span>
                      <span className="flex items-center gap-1.5" title="Denied"><div className="w-1.5 h-1.5 rounded-full bg-green-500"/> {sim.totalDenies} Passed</span>
                      <span className="flex items-center gap-1.5 opacity-50"><div className="w-1.5 h-1.5 rounded-full bg-gray-700"/> {new Date(sim.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 lg:opacity-60 lg:group-hover:opacity-100 transition-opacity self-end sm:self-center">
                    <button onClick={() => copyLink(sim.shareableLink)}
                      className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all border ${copied === sim.shareableLink ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-white/5 text-gray-400 border-white/5 hover:text-white hover:bg-white/10 hover:border-white/10'}`}
                      title="Copy Link">
                      {copied === sim.shareableLink ? <CheckCircle2 size={18}/> : <Copy size={18} />}
                    </button>
                    <button onClick={() => { setEmailModal(sim); setEmailMsg(''); }}
                      className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-gray-400 border border-white/5 hover:text-primary-400 hover:bg-primary-500/10 hover:border-primary-500/20 transition-all" title="Send via Email">
                      <Send size={18} className="transform -translate-y-px translate-x-px" />
                    </button>
                    <a href={`/sim/${sim.shareableLink}`} target="_blank" rel="noopener noreferrer"
                      className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-gray-400 border border-white/5 hover:text-white hover:bg-white/10 hover:border-white/10 transition-all" title="Preview">
                      <ExternalLink size={18} />
                    </a>
                    <div className="w-px h-6 bg-white/10 mx-1" />
                    <button onClick={() => toggleSim(sim._id)}
                      className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-gray-400 border border-white/5 hover:text-white hover:bg-white/10 hover:border-white/10 transition-all" title={sim.isActive ? "Deactivate" : "Activate"}>
                      {sim.isActive ? <ToggleRight size={22} className="text-green-400"/> : <ToggleLeft size={22} />}
                    </button>
                    <button onClick={() => deleteSim(sim._id)}
                      className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-gray-400 border border-white/5 hover:text-red-400 hover:bg-red-400/10 hover:border-red-400/20 transition-all" title="Delete">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Email Modal */}
      <AnimatePresence>
        {emailModal && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }} 
              className="w-full max-w-md"
            >
              <Card className="p-8 shadow-2xl shadow-primary-500/10 border-primary-500/20 overflow-visible relative">
                <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-3 tracking-tight">
                    <div className="w-10 h-10 bg-primary-500/10 border border-primary-500/20 rounded-xl flex items-center justify-center text-primary-400">
                        <Mail size={20} />
                    </div>
                    Dispatch Campaign
                  </h3>
                  <button onClick={() => setEmailModal(null)} className="text-gray-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-2 rounded-xl">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/5">
                    <p className="text-sm text-gray-400 mb-1">Target Scenario:</p>
                    <p className="font-bold text-white truncate">{emailModal.title}</p>
                </div>
                
                <AnimatePresence>
                  {emailMsg && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="mb-6 p-4 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-start gap-3">
                        {emailMsg.includes('success') ? <CheckCircle2 size={18} className="text-green-400 shrink-0 mt-0.5" /> : <ShieldAlert size={18} className="text-amber-400 shrink-0 mt-0.5" />}
                        <p className={`text-sm font-semibold leading-relaxed ${emailMsg.includes('success') ? 'text-primary-400' : 'text-amber-400'}`}>{emailMsg}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <form onSubmit={handleSendEmail} className="space-y-6">
                  <Input
                    label="Target Email Address"
                    icon={Mail}
                    type="email"
                    value={emailTo}
                    onChange={e => setEmailTo(e.target.value)}
                    placeholder="victim@company.com"
                    required
                  />
                  <div className="flex gap-3">
                    <Button type="submit" disabled={emailSending} className="flex-1">
                      {emailSending ? 'Dispatching...' : 'Send Phishing Email'}
                    </Button>
                    <Button type="button" variant="secondary" onClick={() => setEmailModal(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SimulationBuilderPage;
