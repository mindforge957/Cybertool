import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { Shield, Camera, MapPin, AlertTriangle, CheckCircle, XCircle, AlertOctagon, Info } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const SimulationPage = () => {
  const { link } = useParams();
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cameraStream, setCameraStream] = useState(null);
  const [location, setLocation] = useState(null);
  const [cameraStatus, setCameraStatus] = useState('pending'); // pending, allowed, denied
  const [locationStatus, setLocationStatus] = useState('pending');
  const [riskScore, setRiskScore] = useState(null);
  const [pageLoadTime] = useState(Date.now());
  const videoRef = useRef(null);

  const sessionId = useRef(
    `ses_${Date.now()}_${Math.random().toString(36).substring(7)}`
  ).current;

  const getDeviceType = () => {
    const ua = navigator.userAgent;
    if (/tablet|ipad/i.test(ua)) return 'tablet';
    if (/mobile|iphone|android/i.test(ua)) return 'mobile';
    return 'desktop';
  };

  useEffect(() => {
    loadSimulation();
  }, [link]);

  const loadSimulation = async () => {
    try {
      const { data } = await api.get(`/simulation/public/${link}`);
      setSimulation(data.data);
      // Log view event
      await api.post('/track', {
        simulationId: data.data._id,
        sessionId,
        action: 'view',
        responseTimeMs: 0,
        deviceType: getDeviceType(),
        browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : navigator.userAgent.includes('Firefox') ? 'Firefox' : 'Other'
      });
    } catch (err) {
      setError('Simulation not found or no longer active');
    } finally {
      setLoading(false);
    }
  };

  const logTrackingEvent = async (action) => {
    const responseTimeMs = Date.now() - pageLoadTime;
    try {
      const { data } = await api.post('/track', {
        simulationId: simulation._id,
        sessionId,
        action,
        responseTimeMs,
        deviceType: getDeviceType(),
        browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : navigator.userAgent.includes('Firefox') ? 'Firefox' : 'Other'
      });
      setRiskScore(data.data?.riskScore);
    } catch (err) {
      console.error('Track error:', err);
    }
  };

  const handleAllowCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setCameraStream(stream);
      setCameraStatus('allowed');
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      await logTrackingEvent('allow_camera');
    } catch (err) {
      setCameraStatus('denied');
      await logTrackingEvent('deny_camera');
    }
  };

  const handleDenyCamera = async () => {
    setCameraStatus('denied');
    await logTrackingEvent('deny_camera');
  };

  const handleAllowLocation = async () => {
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });
      setLocation({
        lat: position.coords.latitude.toFixed(4),
        lng: position.coords.longitude.toFixed(4)
      });
      setLocationStatus('allowed');
      await logTrackingEvent('allow_location');
    } catch (err) {
      setLocationStatus('denied');
      await logTrackingEvent('deny_location');
    }
  };

  const handleDenyLocation = async () => {
    setLocationStatus('denied');
    await logTrackingEvent('deny_location');
  };

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-16 h-16 relative">
          <div className="absolute inset-0 border-4 border-primary-500/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary-500/80 rounded-full border-t-transparent animate-spin"></div>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-500/10 blur-[100px] rounded-full pointer-events-none" />
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="p-10 text-center max-w-lg border-red-500/20 shadow-2xl shadow-red-500/5 relative overflow-hidden">
            <div className="w-20 h-20 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-red-500/20 relative">
                <AlertOctagon className="text-red-400" size={40} />
            </div>
            <h2 className="text-2xl font-black text-white mb-3 tracking-tight">Access Denied</h2>
            <p className="text-gray-400 font-medium">{error}</p>
          </Card>
      </motion.div>
    </div>
  );

  const themeStyles = {
    dark: 'bg-background',
    light: 'bg-gray-50',
    neon: 'bg-[#050510] relative overflow-hidden'
  };

  const textColor = simulation.theme === 'light' ? 'text-gray-900' : 'text-white';
  const subColor = simulation.theme === 'light' ? 'text-gray-600' : 'text-gray-400';
  const cardBg = simulation.theme === 'light' ? 'bg-white border-gray-200 shadow-xl' : '';

  return (
    <div className={`min-h-screen ${themeStyles[simulation.theme] || themeStyles.dark} flex flex-col items-center p-4 py-12`}>
      {simulation.theme === 'neon' && (
          <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent-neonCyan/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"/>
              <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent-neonPurple/5 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"/>
          </div>
      )}

      {/* Mandatory Warning Banner */}
      <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 100 }} className="w-full max-w-2xl mb-8 z-10">
          <div className={`p-4 rounded-xl flex items-start gap-4 shadow-lg border relative overflow-hidden ${
              simulation.theme === 'light' ? 'bg-amber-100 border-amber-200 text-amber-900' : 'bg-amber-500/10 border-amber-500/30'
          }`}>
            <AlertTriangle className={`${simulation.theme === 'light' ? 'text-amber-600' : 'text-amber-400'} shrink-0 mt-0.5`} size={24} />
            <div>
              <p className={`font-bold tracking-tight mb-1 text-sm ${simulation.theme === 'light' ? 'text-amber-800' : 'text-amber-400'}`}>CYBERSECURITY TRAINING SIMULATION</p>
              <p className={`text-sm font-medium ${simulation.theme === 'light' ? 'text-amber-700/80' : 'text-amber-200/80'}`}>{simulation.warningText}</p>
            </div>
          </div>
      </motion.div>

      <div className="w-full max-w-2xl space-y-6 z-10">
        {/* Title */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-accent-neonPurple rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl border border-white/20">
              <Shield className="text-white" size={32} />
          </div>
          <h1 className={`text-4xl font-extrabold tracking-tight ${textColor} mb-3`}>{simulation.title}</h1>
          {simulation.description && <p className={`${subColor} text-lg font-medium max-w-lg mx-auto leading-relaxed`}>{simulation.description}</p>}
        </motion.div>

        <AnimatePresence>
            {/* Camera Section */}
            {(simulation.type === 'camera' || simulation.type === 'both') && (
              <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
                 <Card className={`p-6 md:p-8 ${cardBg}`}>
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-500/20">
                    <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center border border-primary-500/20">
                        <Camera className="text-primary-400" size={24} />
                    </div>
                  <div>
                    <h2 className={`text-xl font-bold ${textColor}`}>Camera Access</h2>
                    <p className={`text-sm font-medium ${subColor} mt-0.5`}>Required for visual identity verification.</p>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                    {cameraStatus === 'pending' && (
                    <motion.div key="pending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                        <div className={`flex items-start gap-3 p-4 rounded-xl ${simulation.theme === 'light' ? 'bg-blue-50 border-blue-100 text-blue-800' : 'bg-white/5 border border-white/10'}`}>
                            <Info size={20} className={`shrink-0 ${simulation.theme === 'light' ? 'text-blue-500' : 'text-gray-400'}`}/>
                            <p className={`${subColor} text-sm font-medium leading-relaxed`}>This site is requesting access to your camera device. This action will allow video recording.</p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                        <Button onClick={handleAllowCamera} className="w-full sm:flex-1 font-bold text-sm tracking-wide h-12 shadow-lg shadow-primary-500/20">
                            Provide Access
                        </Button>
                        <Button variant="secondary" onClick={handleDenyCamera} className={`w-full sm:flex-1 font-bold text-sm tracking-wide h-12 ${simulation.theme === 'light' ? 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50' : ''}`}>
                            Cancel
                        </Button>
                        </div>
                    </motion.div>
                    )}

                    {cameraStatus === 'allowed' && (
                    <motion.div key="allowed" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4">
                        <div className="rounded-xl overflow-hidden bg-black aspect-video relative border border-white/10 shadow-2xl">
                            <div className="absolute top-4 left-4 flex items-center gap-2 z-10 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"/>
                                <span className="text-white text-xs font-bold tracking-wider">LIVE</span>
                            </div>
                            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                        </div>
                        <p className="text-green-500 font-bold text-sm flex items-center justify-center gap-2 bg-green-500/10 py-3 rounded-lg border border-green-500/20">
                        <CheckCircle size={18} /> Camera successfully hijacked.
                        </p>
                    </motion.div>
                    )}

                    {cameraStatus === 'denied' && (
                    <motion.div key="denied" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <p className="text-green-500 font-bold text-sm flex items-center justify-center gap-2 bg-green-500/10 py-4 rounded-xl border border-green-500/20 shadow-inner">
                            <CheckCircle size={20} /> Access Denied. Good security practice.
                        </p>
                    </motion.div>
                    )}
                </AnimatePresence>
              </Card>
              </motion.div>
            )}

            {/* Location Section */}
            {(simulation.type === 'location' || simulation.type === 'both') && (
              <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                 <Card className={`p-6 md:p-8 ${cardBg}`}>
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-500/20">
                    <div className="w-12 h-12 bg-accent-neonCyan/10 rounded-xl flex items-center justify-center border border-accent-neonCyan/20">
                        <MapPin className="text-accent-neonCyan" size={24} />
                    </div>
                  <div>
                     <h2 className={`text-xl font-bold ${textColor}`}>Device Location</h2>
                     <p className={`text-sm font-medium ${subColor} mt-0.5`}>Required to verify physical presence.</p>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                    {locationStatus === 'pending' && (
                    <motion.div key="pending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                        <div className={`flex items-start gap-3 p-4 rounded-xl ${simulation.theme === 'light' ? 'bg-blue-50 border-blue-100 text-blue-800' : 'bg-white/5 border border-white/10'}`}>
                            <Info size={20} className={`shrink-0 ${simulation.theme === 'light' ? 'text-blue-500' : 'text-gray-400'}`}/>
                            <p className={`${subColor} text-sm font-medium leading-relaxed`}>This site wants to know your exact physical location coordinates. This allows background tracking.</p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                        <Button onClick={handleAllowLocation} className="w-full sm:flex-1 font-bold text-sm tracking-wide h-12 bg-accent-neonCyan hover:bg-accent-neonCyan/90 text-black shadow-lg shadow-accent-neonCyan/20">
                            Share Location
                        </Button>
                        <Button variant="secondary" onClick={handleDenyLocation} className={`w-full sm:flex-1 font-bold text-sm tracking-wide h-12 ${simulation.theme === 'light' ? 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50' : ''}`}>
                            Cancel
                        </Button>
                        </div>
                    </motion.div>
                    )}

                    {locationStatus === 'allowed' && location && (
                    <motion.div key="allowed" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4">
                        <div className={`p-6 rounded-xl border ${simulation.theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-black/40 border-white/10 shadow-inner'}`}>
                        <p className={`text-sm font-bold uppercase tracking-wider mb-3 ${simulation.theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>Extracted Coordinates:</p>
                        <div className="flex items-center gap-4 text-xl sm:text-2xl font-mono font-bold text-accent-neonCyan">
                            <span>{location.lat}</span>
                            <span className="text-gray-600">,</span>
                            <span>{location.lng}</span>
                        </div>
                        </div>
                        <p className="text-green-500 font-bold text-sm flex items-center justify-center gap-2 bg-green-500/10 py-3 rounded-lg border border-green-500/20">
                        <CheckCircle size={18} /> Location data successfully harvested.
                        </p>
                    </motion.div>
                    )}

                    {locationStatus === 'denied' && (
                    <motion.div key="denied" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <p className="text-green-500 font-bold text-sm flex items-center justify-center gap-2 bg-green-500/10 py-4 rounded-xl border border-green-500/20 shadow-inner">
                            <CheckCircle size={20} /> Access Denied. Good security practice.
                        </p>
                    </motion.div>
                    )}
                </AnimatePresence>
              </Card>
              </motion.div>
            )}
        </AnimatePresence>

        {/* Risk Score Result */}
        <AnimatePresence>
            {riskScore !== null && (
               <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 100 }}>
                  <Card className={`p-8 text-center relative overflow-hidden ${cardBg} ${simulation.theme === 'light' ? 'border-t-4 border-t-amber-500' : 'border border-amber-500/30'}`}>
                    {simulation.theme !== 'light' && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-amber-500/20 rounded-full blur-[50px] pointer-events-none"/>}
                    
                    <h3 className={`text-xl font-bold ${textColor} mb-4 tracking-tight`}>Risk Analysis Complete</h3>
                    <div className="flex justify-center mb-6">
                        <div className="relative w-32 h-32 flex items-center justify-center">
                            <svg className="absolute inset-0 w-full h-full -rotate-90">
                                <circle cx="64" cy="64" r="60" className="stroke-white/10" strokeWidth="8" fill="none" />
                                <circle cx="64" cy="64" r="60" className={`${riskScore >= 60 ? 'stroke-red-500' : riskScore >= 30 ? 'stroke-amber-400' : 'stroke-green-500'} transition-all duration-1000 ease-out`} strokeWidth="8" fill="none" strokeDasharray={`${2 * Math.PI * 60}`} strokeDashoffset={`${2 * Math.PI * 60 * (1 - riskScore / 100)}`} strokeLinecap="round" />
                            </svg>
                            <span className={`text-5xl font-black ${riskScore >= 60 ? 'text-red-500' : riskScore >= 30 ? 'text-amber-400' : 'text-green-500'}`}>
                                {riskScore}
                            </span>
                        </div>
                    </div>

                    <div className={`p-4 rounded-xl border ${riskScore >= 60 ? 'bg-red-500/10 border-red-500/20 text-red-500' : riskScore >= 30 ? 'bg-amber-400/10 border-amber-400/20 text-amber-500' : 'bg-green-500/10 border-green-500/20 text-green-500'}`}>
                        <p className="font-bold text-lg mb-1 leading-tight">
                        {riskScore >= 60
                            ? '🚨 High Risk Behavior Detected'
                            : riskScore >= 30
                            ? '⚠️ Moderate Risk Authorized'
                            : '✅ Excellent Security Posture'}
                        </p>
                        <p className={`text-sm font-medium ${simulation.theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        {riskScore >= 60
                            ? 'You granted permissions too quickly. In a real-world scenario, this could lead to a severe security breach.'
                            : riskScore >= 30
                            ? 'You took some time to evaluate the request, but still granted dangerous permissions without full context.'
                            : 'You successfully identified and thwarted a potential security threat by denying access.'}
                        </p>
                    </div>
                  </Card>
               </motion.div>
            )}
        </AnimatePresence>

        {/* Footer */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="text-center py-8">
          <p className={`text-xs font-bold tracking-widest uppercase ${subColor}`}>
            🛡️ Powered by <span className={simulation.theme === 'light' ? 'text-blue-600' : 'text-primary-400'}>SecureLab Pro</span>
          </p>
          <p className={`text-xs font-medium mt-2 ${simulation.theme === 'light' ? 'text-gray-500' : 'text-gray-600'}`}>Simulation environment. No data was permanently stored.</p>
        </motion.div>
      </div>
    </div>
  );
};

export default SimulationPage;
