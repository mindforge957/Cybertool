import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { Shield, Eye, EyeOff, User, Mail, Lock, Crown, UserCircle } from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const SignupPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ name, email, password, role });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Massive Abstract Background Orb */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.15, scale: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent-neonPurple rounded-full blur-[150px] pointer-events-none"
      />

      <div className="w-full max-w-sm relative z-10 flex flex-col items-center">
        {/* Form Card */}
        <motion.div
           initial={{ y: 20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ duration: 0.5 }}
           className="w-full"
        >
          <Card className="p-8 w-full">
            <div className="text-center mb-6">
              <Shield className="mx-auto text-primary-400 mb-3" size={32} />
              <h1 className="text-2xl font-extrabold tracking-tight text-white mb-1">Create Account</h1>
              <p className="text-sm text-gray-500 font-medium tracking-wide">Join SecureLab Pro today</p>
            </div>

            {error && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium text-center">
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Full Name"
                type="text"
                icon={User}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
              />

              <Input
                label="Email address"
                type="email"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPass ? 'text' : 'password'}
                  icon={Lock}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="pr-12"
                  minLength={6}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPass(!showPass)} 
                  className="absolute right-4 top-[34px] text-gray-500 hover:text-white transition-colors"
                  tabIndex="-1"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="pt-1">
                <label className="block text-sm font-medium text-gray-400 mb-1.5 ml-1">Account Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setRole('admin')}
                    className={`px-4 py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${role === 'admin' ? 'bg-primary-500/10 border-primary-500/50 text-white shadow-sm' : 'bg-white/[0.02] border-white/10 text-gray-400 hover:border-white/20'}`}>
                    <Crown size={18} className={role === 'admin' ? 'text-primary-400' : ''}/>
                    <span className="text-sm font-semibold">Admin</span>
                  </button>
                  <button type="button" onClick={() => setRole('user')}
                    className={`px-4 py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${role === 'user' ? 'bg-primary-500/10 border-primary-500/50 text-white shadow-sm' : 'bg-white/[0.02] border-white/10 text-gray-400 hover:border-white/20'}`}>
                    <UserCircle size={18} className={role === 'user' ? 'text-primary-400' : ''}/>
                    <span className="text-sm font-semibold">User</span>
                  </button>
                </div>
              </div>

              <div className="pt-4">
                <Button type="submit" className="w-full" isLoading={loading}>
                  Continue securely
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>

        <motion.p 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.3 }}
          className="text-center text-sm font-medium text-gray-500 mt-8"
        >
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-white transition-colors">Sign in</Link>
        </motion.p>
      </div>
    </div>
  );
};

export default SignupPage;
