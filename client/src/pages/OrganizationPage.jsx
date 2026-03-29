import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { Building2, UserPlus, Copy, Trash2, Mail, Users, Tag, CheckCircle2 } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const OrganizationPage = () => {
  const { user, checkUserLoggedIn } = useContext(AuthContext);
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orgName, setOrgName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => { loadOrg(); }, []);

  const loadOrg = async () => {
    try {
      const { data } = await api.get('/org');
      setOrg(data.data);
    } catch (err) {
      setOrg(null);
    } finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/org/create', { name: orgName });
      await checkUserLoggedIn();
      await loadOrg();
      setMessage('Organization created successfully.');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to create');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/org/invite', { email: inviteEmail });
      setInviteCode(data.data.inviteCode);
      setInviteEmail('');
      setMessage(`Invite code generated for ${data.data.email}`);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to invite');
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    try {
      await api.post('/org/join', { inviteCode: joinCode });
      await checkUserLoggedIn();
      await loadOrg();
      setMessage('Joined organization successfully!');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Invalid invite code');
    }
  };

  const handleRemove = async (userId) => {
    if (!window.confirm('Remove this member?')) return;
    try {
      await api.delete(`/org/members/${userId}`);
      loadOrg();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to remove');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-12 h-12 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Organization</h1>
        <p className="text-gray-400 font-medium">Manage your team settings and members</p>
      </motion.div>

      <AnimatePresence>
        {message && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="p-4 rounded-xl bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 size={16} /> {message}
          </motion.div>
        )}
      </AnimatePresence>

      {!org ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <Card className="p-8 h-full flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center mb-6 border border-primary-500/20">
                  <Building2 size={24} className="text-primary-400" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Create Organization</h2>
                <p className="text-sm text-gray-400 mb-6 font-medium">Start a new workspace to begin simulating phishing and tracking your team's security awareness.</p>
              </div>
              <form onSubmit={handleCreate} className="space-y-4">
                <Input
                  label="Workspace Name"
                  type="text"
                  value={orgName}
                  onChange={e => setOrgName(e.target.value)}
                  placeholder="Acme Corp"
                  required
                />
                <Button type="submit" className="w-full">Create Workspace</Button>
              </form>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <Card className="p-8 h-full flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-accent-neonPurple/10 rounded-xl flex items-center justify-center mb-6 border border-accent-neonPurple/20">
                  <Users size={24} className="text-accent-neonPurple" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Join Existing</h2>
                <p className="text-sm text-gray-400 mb-6 font-medium">Have an invite code from your administrator? Enter it below to join their workspace directly.</p>
              </div>
              <form onSubmit={handleJoin} className="space-y-4">
                <Input
                  label="Invite Code"
                  type="text"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value)}
                  placeholder="Enter secure code"
                  required
                />
                <Button type="submit" variant="secondary" className="w-full">Join Workspace</Button>
              </form>
            </Card>
          </motion.div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            {/* Org Info */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="p-6 relative overflow-hidden">
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary-500 rounded-full blur-[40px] opacity-20" />
                <div className="flex items-center gap-4 mb-6">
                   <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-neonCyan flex items-center justify-center text-white font-black text-xl shadow-lg border border-white/10 shrink-0">
                     {org.name?.charAt(0)?.toUpperCase()}
                   </div>
                   <div>
                     <h2 className="text-xl font-bold text-white tracking-tight">{org.name}</h2>
                     <p className="text-xs text-gray-400 font-semibold uppercase tracking-widest mt-1">Workspace</p>
                   </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-white/5">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400 flex items-center gap-1.5"><Tag size={14}/> Plan</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${org.plan === 'pro' ? 'bg-accent-neonCyan/20 text-accent-neonCyan' : 'bg-primary-500/20 text-primary-400'}`}>
                      {org.plan}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                    <span className="text-gray-400">Simulations Used</span>
                    <span className="text-white font-semibold">{org.simulationsUsed} / {org.maxSimulations}</span>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Invite Section */}
            {user?.role === 'admin' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <Card className="p-6">
                  <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                    <UserPlus size={18} className="text-primary-400" /> Invite Teammates
                  </h3>
                  <form onSubmit={handleInvite} className="space-y-4">
                    <Input
                      type="email"
                      icon={Mail}
                      value={inviteEmail}
                      onChange={e => setInviteEmail(e.target.value)}
                      placeholder="teammate@company.com"
                      required
                    />
                    <Button type="submit" variant="secondary" className="w-full text-sm">Generate Invite</Button>
                  </form>
                  {inviteCode && (
                    <div className="mt-4 p-4 rounded-xl bg-primary-500/5 border border-primary-500/20 flex flex-col gap-2">
                      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Share this code:</span>
                      <div className="flex items-center justify-between">
                        <code className="text-primary-400 font-bold tracking-widest text-lg">{inviteCode}</code>
                        <button onClick={copyToClipboard}
                          className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
                          {copied ? <CheckCircle2 size={16} className="text-green-400" /> : <Copy size={16} />}
                        </button>
                      </div>
                    </div>
                  )}
                </Card>
              </motion.div>
            )}
          </div>

          {/* Members List */}
          <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="p-0 overflow-hidden h-full flex flex-col">
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                  <Users size={18} className="text-gray-400"/> Directory
                </h3>
                <span className="px-2.5 py-1 rounded-md bg-white/5 text-gray-400 text-xs font-bold">{org.members?.length || 0} Members</span>
              </div>
              
              <div className="divide-y divide-white/5 overflow-y-auto max-h-[600px]">
                {org.members?.map(member => (
                  <div key={member._id} className="flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-800 to-gray-700 flex items-center justify-center text-sm font-bold text-white border border-white/5 shadow-inner">
                        {member.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{member.name}</p>
                        <p className="text-xs text-gray-500 font-medium">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs font-bold text-gray-400">Score</p>
                        <p className="text-sm font-semibold text-white">{member.awarenessScore || 100}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-extrabold tracking-widest ${member.role === 'admin' ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' : 'bg-white/5 text-gray-400 border border-white/5'}`}>
                        {member.role}
                      </span>
                      {user?.role === 'admin' && member._id !== org.owner?._id && (
                        <button onClick={() => handleRemove(member._id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 size={16} />
                        </button>
                      )}
                      {!(user?.role === 'admin' && member._id !== org.owner?._id) && (
                        <div className="w-8 h-8" /> 
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default OrganizationPage;
