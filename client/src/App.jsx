import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { GameProvider } from './context/GameContext';
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';
import XPNotification from './components/ui/XPNotification';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import SimulationBuilderPage from './pages/SimulationBuilderPage';
import SimulationPage from './pages/SimulationPage';
import AnalyticsPage from './pages/AnalyticsPage';
import OrganizationPage from './pages/OrganizationPage';
import PricingPage from './pages/PricingPage';
import LeaderboardPage from './pages/LeaderboardPage';
import PhishingSimulatorPage from './pages/PhishingSimulatorPage';
import PasswordLabPage from './pages/PasswordLabPage';
import SocialEngineeringPage from './pages/SocialEngineeringPage';
import SpotTheHackPage from './pages/SpotTheHackPage';
import AttackDashboardPage from './pages/AttackDashboardPage';
import SecurityScorePage from './pages/SecurityScorePage';
import BreachCheckPage from './pages/BreachCheckPage';
import CyberLabsPage from './pages/CyberLabsPage';
import DailyChallengesPage from './pages/DailyChallengesPage';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="w-14 h-14 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto" />
        <p className="text-gray-500 mt-4 text-sm font-medium tracking-wide">Initializing workspace...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" />;
  return children;
};

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = React.useState(window.innerWidth >= 768);
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (window.innerWidth < 768) setSidebarOpen(false);
  }, [location.pathname]);

  const paths = location.pathname.split('/').filter(Boolean);
  const isInnerPage = location.pathname !== '/dashboard' && location.pathname !== '/';

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex flex-1 pt-16">
        <Sidebar isOpen={sidebarOpen} />
        <main className={`flex-1 p-4 sm:p-6 lg:p-8 transition-all duration-500 ease-in-out ${sidebarOpen ? 'md:ml-64' : 'ml-0'} min-h-full`}>
          <div className="w-full max-w-7xl mx-auto">
            {isInnerPage && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05, x: -3 }} whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(-1)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-colors shadow-sm"
                  title="Go Back"
                >
                  <ChevronLeft size={20} />
                </motion.button>
                <div className="flex items-center gap-2.5 text-sm font-medium">
                  <Link to="/dashboard" className="text-gray-500 hover:text-primary-400 transition-colors">Dashboard</Link>
                  {paths.filter(p => p !== 'dashboard').map((path, index, arr) => {
                    const isLast = index === arr.length - 1;
                    const title = path.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                    return (
                      <React.Fragment key={path}>
                        <ChevronRight size={14} className="text-gray-600" />
                        {isLast ? (
                          <span className="text-gray-200 font-bold tracking-wide">{title}</span>
                        ) : (
                          <span className="text-gray-500">{title}</span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </motion.div>
            )}
            <AnimatePresence mode="wait">
              <motion.div key={location.pathname} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      <XPNotification />
    </div>
  );
};

const P = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;
const DL = ({ children }) => <DashboardLayout>{children}</DashboardLayout>;

const AnimatedRoutes = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <SignupPage />} />
        <Route path="/sim/:link" element={<SimulationPage />} />

        <Route path="/dashboard" element={<P><DL><DashboardPage /></DL></P>} />
        <Route path="/" element={<Navigate to="/dashboard" />} />

        {/* Existing */}
        <Route path="/simulations" element={<P><DL><SimulationBuilderPage /></DL></P>} />
        <Route path="/analytics" element={<P><DL><AnalyticsPage /></DL></P>} />
        <Route path="/organization" element={<P><DL><OrganizationPage /></DL></P>} />
        <Route path="/pricing" element={<P><DL><PricingPage /></DL></P>} />

        {/* New Gamified Features */}
        <Route path="/phishing" element={<P><DL><PhishingSimulatorPage /></DL></P>} />
        <Route path="/password-lab" element={<P><DL><PasswordLabPage /></DL></P>} />
        <Route path="/social-engineering" element={<P><DL><SocialEngineeringPage /></DL></P>} />
        <Route path="/spot-the-hack" element={<P><DL><SpotTheHackPage /></DL></P>} />
        <Route path="/attack-dashboard" element={<P><DL><AttackDashboardPage /></DL></P>} />
        <Route path="/security-score" element={<P><DL><SecurityScorePage /></DL></P>} />
        <Route path="/breach-check" element={<P><DL><BreachCheckPage /></DL></P>} />
        <Route path="/cyber-labs" element={<P><DL><CyberLabsPage /></DL></P>} />
        <Route path="/daily-challenges" element={<P><DL><DailyChallengesPage /></DL></P>} />
        <Route path="/leaderboard" element={<P><DL><LeaderboardPage /></DL></P>} />

        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <AuthProvider>
      <GameProvider>
        <Router>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#121826', color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)'
              },
              success: { iconTheme: { primary: '#06B6D4', secondary: '#121826' } },
              error: { iconTheme: { primary: '#EF4444', secondary: '#121826' } },
            }}
          />
          <AnimatedRoutes />
        </Router>
      </GameProvider>
    </AuthProvider>
  );
}

export default App;
