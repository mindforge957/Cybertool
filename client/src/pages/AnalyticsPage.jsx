import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Download, Filter, Lock, BrainCircuit, Activity, ShieldAlert, Crosshair } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const COLORS = ['#0ea5e9', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b'];

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => { loadAnalytics(); }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateRange.start) params.startDate = dateRange.start;
      if (dateRange.end) params.endDate = dateRange.end;
      const { data } = await api.get('/analytics', { params });
      setAnalytics(data.data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  const exportCSV = () => {
    if (!analytics?.recentActivity) return;
    const headers = 'Timestamp,Action,Risk Score,Response Time (ms),Device\n';
    const rows = analytics.recentActivity.map(e =>
      `${new Date(e.createdAt).toISOString()},${e.action},${e.riskScore},${e.responseTimeMs},${e.deviceType}`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `securelab-analytics-${Date.now()}.csv`;
    a.click();
  };

  const exportPDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');

    const doc = new jsPDF();
    const now = new Date().toLocaleString();

    // Header
    doc.setFillColor(11, 15, 25);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(6, 182, 212); // cyan
    doc.setFontSize(22);
    doc.text('SecureLab Pro', 14, 18);
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 170);
    doc.text('Cybersecurity Awareness Analytics Report', 14, 26);
    doc.text(`Generated: ${now}`, 14, 33);

    // Summary
    doc.setTextColor(30, 30, 40);
    doc.setFontSize(14);
    doc.text('Summary', 14, 50);
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 80);
    doc.text(`Total Events: ${analytics?.totalEvents || 0}`, 14, 60);
    doc.text(`Average Risk Score: ${Math.round(analytics?.avgRiskScore || 0)}/100`, 14, 68);
    doc.text(`Total Simulations: ${analytics?.totalSimulations || 0}`, 14, 76);

    // Acceptance Rate
    doc.setFontSize(14);
    doc.setTextColor(30, 30, 40);
    doc.text('Permission Acceptance Rate', 14, 92);
    const acceptRows = analytics?.acceptanceRate?.map(a => [
      a._id?.replace('_', ' ') || 'N/A',
      String(a.count)
    ]) || [];
    autoTable(doc, {
      startY: 96,
      head: [['Action', 'Count']],
      body: acceptRows.length ? acceptRows : [['No data', '-']],
      theme: 'grid',
      headStyles: { fillColor: [6, 182, 212] },
      margin: { left: 14 }
    });

    // AI Insights
    const insightY = doc.lastAutoTable?.finalY + 14 || 140;
    doc.setFontSize(14);
    doc.setTextColor(30, 30, 40);
    doc.text('AI Security Insights', 14, insightY);
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 80);
    let yPos = insightY + 10;
    if (analytics?.insights?.length) {
      analytics.insights.forEach(i => {
        if (yPos > 270) { doc.addPage(); yPos = 20; }
        doc.text(`[${i.type.toUpperCase()}] ${i.title}`, 14, yPos);
        yPos += 6;
        const lines = doc.splitTextToSize(i.message, 180);
        doc.text(lines, 14, yPos);
        yPos += lines.length * 5 + 6;
      });
    } else {
      doc.text('Not enough data for insights. Run more simulations.', 14, yPos);
    }

    doc.setFontSize(8);
    doc.setTextColor(150, 150, 170);
    doc.text('SecureLab Pro - Cybersecurity Awareness Platform | This is a training simulation report.', 14, 285);
    doc.save(`securelab-report-${Date.now()}.pdf`);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-12 h-12 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
    </div>
  );

  const acceptanceData = analytics?.acceptanceRate?.map(a => ({
    name: a._id?.replace('_', ' ').replace(/^\w/, c => c.toUpperCase()),
    count: a.count
  })) || [];

  const riskData = analytics?.riskDistribution?.map(r => ({
    range: r._id === 100 ? '80-100' : `${r._id}-${r._id + 19}`,
    count: r.count
  })) || [];

  const deviceData = analytics?.deviceBreakdown?.map(d => ({
    name: (d._id || 'Unknown').charAt(0).toUpperCase() + (d._id || 'unknown').slice(1),
    value: d.count,
  })) || [];

  const StatBox = ({ label, value, icon: Icon, delay }) => (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay, duration: 0.4 }}>
      <Card className="p-6 h-full flex flex-col relative overflow-hidden group">
        <div className="absolute -right-4 -top-4 w-20 h-20 bg-primary-500/10 rounded-full blur-2xl group-hover:bg-primary-500/20 transition-all" />
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold text-gray-400 tracking-wider uppercase">{label}</p>
          <Icon size={20} className="text-primary-400" />
        </div>
        <p className="text-4xl font-extrabold text-white tracking-tight">{value}</p>
      </Card>
    </motion.div>
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Analytics</h1>
          <p className="text-gray-400 font-medium">Track behavioral metrics and security posture</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={exportCSV} variant="secondary" className="flex items-center gap-2" size="sm">
            <Download size={16} /> CSV
          </Button>
          {analytics?.plan === 'pro' ? (
            <Button onClick={exportPDF} className="flex items-center gap-2" size="sm">
              <Download size={16} /> Pro Report
            </Button>
          ) : (
            <Button disabled className="flex items-center gap-2 opacity-50 cursor-not-allowed" size="sm">
              <Lock size={16} /> Pro Report
            </Button>
          )}
        </div>
      </motion.div>

      {/* Date Filter */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <Card className="p-4 flex flex-wrap items-center gap-4 bg-white/[0.02]">
          <Filter size={18} className="text-primary-400 ml-2" />
          <div className="flex items-center gap-2">
            <input type="date" value={dateRange.start} onChange={e => setDateRange({ ...dateRange, start: e.target.value })}
              className="px-3 py-2 bg-surface border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500 transition-colors" />
            <span className="text-gray-500 font-medium px-1">to</span>
            <input type="date" value={dateRange.end} onChange={e => setDateRange({ ...dateRange, end: e.target.value })}
              className="px-3 py-2 bg-surface border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500 transition-colors" />
          </div>
          <Button onClick={loadAnalytics} variant="ghost" size="sm" className="bg-primary-500/10 text-primary-400 hover:bg-primary-500/20">
            Apply Filters
          </Button>
        </Card>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatBox label="Total Events" value={analytics?.totalEvents || 0} icon={Activity} delay={0.1} />
        <StatBox label="Avg Risk Score" value={`${Math.round(analytics?.avgRiskScore || 0)}`} icon={ShieldAlert} delay={0.2} />
        <StatBox label="Simulations" value={analytics?.totalSimulations || 0} icon={Crosshair} delay={0.3} />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Acceptance Rate Bar Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-6">
            <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider">Permission Actions</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={acceptanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#ffffff05' }} contentStyle={{ background: '#0B0F19', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }} />
                <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Risk Score Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="p-6 relative overflow-hidden h-full">
            <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider">Risk Score Distribution</h3>
            {analytics?.plan === 'pro' ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={riskData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                  <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#ffffff05' }} contentStyle={{ background: '#0B0F19', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                  <Bar dataKey="count" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md z-10">
                <Lock className="text-accent-neonPurple mb-3" size={32} />
                <span className="text-white font-bold mb-2">Pro Feature</span>
                <p className="text-sm text-gray-400 text-center px-6 mb-4">Upgrade to view detailed risk distributions.</p>
                <a href="/pricing" className="px-5 py-2.5 bg-accent-neonPurple/20 text-accent-neonPurple rounded-xl text-sm font-bold hover:bg-accent-neonPurple/30 transition-colors">Upgrade Plan</a>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Device Breakdown Pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="p-6">
            <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider">Device Breakdown</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={deviceData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2}>
                  {deviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0)" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0B0F19', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* AI Insights */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="p-6 relative overflow-hidden h-full">
            <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2">
              <BrainCircuit size={18} className="text-primary-400" /> AI Insights
            </h3>
            {analytics?.plan === 'pro' ? (
              <div className="space-y-4 overflow-y-auto max-h-[250px] pr-2">
                {analytics?.insights?.length > 0 ? analytics.insights.map((insight, i) => (
                  <div key={i} className={`p-4 rounded-xl border ${
                    insight.type === 'critical' ? 'border-red-500/20 bg-red-500/5' :
                    insight.type === 'warning' ? 'border-amber-500/20 bg-amber-500/5' :
                    insight.type === 'success' ? 'border-green-500/20 bg-green-500/5' :
                    'border-primary-500/20 bg-primary-500/5'
                  }`}>
                    <p className="text-sm font-bold text-white flex items-center gap-2">{insight.icon} {insight.title}</p>
                    <p className="text-xs text-gray-300 mt-1.5 leading-relaxed bg-black/20 p-2 rounded-lg">{insight.message}</p>
                  </div>
                )) : (
                  <div className="flex flex-col items-center justify-center py-10 opacity-50">
                     <BrainCircuit size={40} className="mb-4 text-gray-500"/>
                     <p className="text-sm font-medium">Run simulations to generate AI insights</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md z-10">
                <Lock className="text-primary-400 mb-3" size={32} />
                <span className="text-white font-bold mb-2">Pro Feature</span>
                <p className="text-sm text-gray-400 text-center px-6 mb-4">Upgrade to unlock behavioral AI risk analysis.</p>
                <a href="/pricing" className="px-5 py-2.5 bg-primary-500/20 text-primary-400 rounded-xl text-sm font-bold hover:bg-primary-500/30 transition-colors">Upgrade Plan</a>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Activity Log Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card className="p-0 overflow-hidden">
          <div className="p-6 border-b border-white/5 bg-white/[0.01]">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Recent Activity</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-white/[0.02]">
                  <th className="px-6 py-4 text-gray-400 font-bold uppercase tracking-wider text-xs">Time</th>
                  <th className="px-6 py-4 text-gray-400 font-bold uppercase tracking-wider text-xs">Action</th>
                  <th className="px-6 py-4 text-gray-400 font-bold uppercase tracking-wider text-xs">Score</th>
                  <th className="px-6 py-4 text-gray-400 font-bold uppercase tracking-wider text-xs">Response</th>
                  <th className="px-6 py-4 text-gray-400 font-bold uppercase tracking-wider text-xs">Device</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {analytics?.recentActivity?.slice(0, 20).map((event, i) => (
                  <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 text-gray-300 font-medium">{new Date(event.createdAt).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold tracking-widest uppercase border ${
                        event.action.startsWith('allow') ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                        event.action.startsWith('deny') ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                        'bg-primary-500/10 text-primary-400 border-primary-500/20'
                      }`}>
                        {event.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-black tracking-tight ${event.riskScore >= 60 ? 'text-red-400' : event.riskScore >= 30 ? 'text-amber-400' : 'text-green-400'}`}>
                        {event.riskScore}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 font-medium">{(event.responseTimeMs / 1000).toFixed(1)}s</td>
                    <td className="px-6 py-4 text-gray-400 font-medium capitalize">{event.deviceType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!analytics?.recentActivity || analytics.recentActivity.length === 0) && (
              <div className="text-center py-12">
                <Activity size={32} className="mx-auto text-gray-600 mb-3" />
                <p className="text-gray-500 font-medium">No activity recorded yet</p>
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default AnalyticsPage;
