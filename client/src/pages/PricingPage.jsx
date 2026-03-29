import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { Check, Shield, Zap, HelpCircle, ChevronRight, Lock } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const PricingCard = ({ plan, currentPlan, isYearly, handleUpgrade, loading, delay }) => {
  const isPro = plan.value === 'pro';
  const price = isYearly ? plan.priceYearly : plan.priceMonthly;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, type: 'spring' }}
      className={`relative h-full ${isPro ? 'md:scale-105 z-10' : 'z-0'}`}
    >
      {isPro && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-accent-neonPurple/20 blur-xl rounded-3xl" />
      )}
      
      <Card 
        className={`relative h-full flex flex-col p-8 ${
          isPro 
            ? 'glass-card border-primary-500/30 shadow-glow-primary' 
            : 'border-white/5 opacity-90'
        }`}
      >
        {/* Badge */}
        {isPro && (
          <div className="absolute -top-4 inset-x-0 flex justify-center">
            <div className="bg-gradient-to-r from-primary-400 to-accent-neonCyan text-white text-[11px] font-extrabold px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.5)]">
              <Zap size={14} /> MOST POPULAR
            </div>
          </div>
        )}

        <div className="flex-1">
          <h3 className={`text-2xl font-extrabold tracking-tight ${isPro ? 'text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-neonCyan' : 'text-white'}`}>{plan.name}</h3>
          <p className="text-gray-400 mt-3 text-sm h-12 leading-relaxed">{plan.description}</p>
          
          <div className="mt-6 mb-8">
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-extrabold text-white tracking-tight">₹{price}</span>
              <span className="text-gray-500 font-medium">/mo</span>
            </div>
            {isYearly && (
              <p className="text-xs text-accent-neonCyan mt-2 font-medium">Billed annually at ₹{plan.priceYearly * 12}</p>
            )}
            {!isYearly && <p className="text-xs text-transparent mt-2 select-none">Spacer</p>}
          </div>

          <Button
            onClick={() => handleUpgrade(plan.value)}
            disabled={currentPlan === plan.value || (currentPlan === 'pro' && plan.value === 'starter')}
            isLoading={loading}
            variant={currentPlan === plan.value ? 'ghost' : isPro ? 'primary' : 'secondary'}
            className={`w-full py-3.5 mb-8 ${currentPlan === plan.value && 'bg-white/5 border border-white/5 cursor-not-allowed opacity-100'} ${currentPlan === 'pro' && plan.value === 'starter' && 'hidden'}`}
          >
            {currentPlan === plan.value ? (
              <>Current Plan <Check size={16} /></>
            ) : currentPlan === 'pro' && plan.value === 'starter' ? (
              'Downgrade unavailable'
            ) : (
               plan.ctaText
            )}
          </Button>

          <div className="space-y-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Features included</p>
            <ul className="space-y-3.5">
              {plan.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className={`mt-0.5 rounded-full p-0.5 ${isPro ? 'bg-primary-500/20 text-primary-400' : 'bg-white/10 text-gray-300'}`}>
                    <Check size={12} strokeWidth={3} />
                  </div>
                  <span className="text-gray-300 text-sm font-medium leading-tight">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

const PricingPage = () => {
  const [currentPlan, setCurrentPlan] = useState('free');
  const [loading, setLoading] = useState(false);
  const [isYearly, setIsYearly] = useState(false);

  const plans = [
    {
      name: 'Starter',
      description: 'Perfect for small teams getting started with cyber awareness.',
      priceMonthly: 799,
      priceYearly: 699,
      value: 'starter',
      ctaText: 'Get Started',
      features: [
        'Up to 50 users',
        'Basic permission simulations',
        'Basic analytics dashboard',
        'Email Support',
      ]
    },
    {
      name: 'Pro',
      description: 'The ultimate toolkit for comprehensive behavioral tracking.',
      priceMonthly: 1999,
      priceYearly: 1699,
      value: 'pro',
      ctaText: 'Upgrade to Pro',
      features: [
        'Unlimited users',
        'Advanced analytics & behavior tracking',
        'AI Risk scoring engine',
        'Downloadable PDF reports',
        'Priority 24/7 Support'
      ]
    }
  ];

  useEffect(() => {
    loadBillingStatus();
  }, []);

  const loadBillingStatus = async () => {
    try {
      const { data } = await api.get('/billing/status');
      setCurrentPlan(data.data?.plan || 'free');
    } catch (err) { console.error(err); }
  };

  const handleUpgrade = async (planValue) => {
    if (planValue === currentPlan) return;
    setLoading(true);

    try {
      const { data: checkoutData } = await api.post('/billing/checkout', { plan: planValue });
      const { data, mockMode } = checkoutData;

      if (mockMode) {
        await api.post('/billing/verify', { plan: planValue });
        setCurrentPlan(planValue);
        alert(`Successfully upgraded to ${planValue} plan (Mock Mode)!`);
        setLoading(false);
        return;
      }

      const options = {
        key: process.env.VITE_RAZORPAY_KEY_ID || '', 
        subscription_id: data.id,
        name: 'SecureLab Pro',
        description: `Upgrade to ${planValue === 'starter' ? 'Starter' : 'Pro'} Plan`,
        image: 'https://cdn-icons-png.flaticon.com/512/2716/2716652.png',
        handler: async function (response) {
          try {
            await api.post('/billing/verify', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_subscription_id: response.razorpay_subscription_id,
              razorpay_signature: response.razorpay_signature,
              plan: planValue
            });
            setCurrentPlan(planValue);
            alert(`🎉 Successfully upgraded to ${planValue} plan!`);
          } catch (err) {
            alert('Payment verification failed.');
          }
        },
        prefill: {
          name: 'Admin User',
          email: 'admin@example.com'
        },
        theme: {
          color: planValue === 'starter' ? '#4F46E5' : '#4F46E5'
        }
      };

      const razorpayInstance = new window.Razorpay(options);
      
      razorpayInstance.on('payment.failed', function (response){
        console.error('Payment Failed:', response.error);
        alert(`Payment failed: ${response.error.description}`);
      });

      razorpayInstance.open();

    } catch (err) {
      alert(err.response?.data?.error || 'Failed to initiate checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-24 pt-8">
      
      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary-500/10 rounded-full blur-[150px]" />
      </div>

      {/* 1. Hero Section */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-3xl mx-auto mb-16 px-4"
      >
        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Simple, Transparent Pricing
        </h1>
        <p className="text-lg text-gray-400 mt-4 max-w-xl mx-auto font-medium">
          Choose the perfect plan for your needs. Scale your cybersecurity awareness training seamlessly.
        </p>

        {/* Monthly / Yearly Toggle */}
        <div className="mt-10 inline-flex items-center gap-2 bg-white/[0.03] p-1.5 rounded-xl border border-white/10 shadow-sm backdrop-blur-md">
          <button 
            onClick={() => setIsYearly(false)}
            className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              !isYearly ? 'bg-white/10 text-white shadow-sm' : 'text-gray-400 hover:text-white'
            }`}
          >
            Monthly billing
          </button>
          <button 
            onClick={() => setIsYearly(true)}
            className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
              isYearly ? 'bg-white/10 text-white shadow-sm' : 'text-gray-400 hover:text-white'
            }`}
          >
            Yearly billing <span className="text-[10px] bg-accent-neonCyan/20 text-accent-neonCyan px-1.5 py-0.5 rounded font-extrabold uppercase tracking-wider">Save 15%</span>
          </button>
        </div>
      </motion.div>

      {/* 2. Pricing Section */}
      <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch mb-12">
        {plans.map((plan, i) => (
          <PricingCard 
            key={plan.value} 
            plan={plan} 
            currentPlan={currentPlan} 
            isYearly={isYearly} 
            handleUpgrade={handleUpgrade}
            loading={loading}
            delay={0.1 * (i + 1)}
          />
        ))}
      </div>

      {/* Trust Line */}
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center flex flex-col items-center justify-center gap-3 mb-24">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-400">
          <Shield size={16} className="text-primary-500" /> <span>Payments securely processed via Razorpay in INR. </span>
        </div>
        <p className="text-sm font-semibold text-gray-300 bg-white/5 py-2 px-4 rounded-full border border-white/5 flex items-center gap-2">
          <Check size={16} className="text-accent-neonCyan" /> 14-day free trial on signup <span className="text-gray-600 px-1">•</span> Cancel anytime
        </p>
      </motion.div>

      {/* 3. Trust Section */}
      <div className="max-w-5xl mx-auto border-y border-white/5 py-12 mb-24">
        <p className="text-center text-xs font-bold text-gray-500 uppercase tracking-widest mb-8">Trusted by innovative teams worldwide</p>
        <div className="flex flex-wrap justify-center items-center gap-12 sm:gap-20 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
           <div className="text-xl font-black font-serif italic text-white flex items-center gap-2"><div className="w-6 h-6 rounded bg-gradient-to-br from-gray-200 to-gray-500"></div> Acme Corp</div>
           <div className="text-xl font-bold tracking-tighter text-white flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-gradient-to-tr from-gray-200 to-gray-500"></div> GlobalNet</div>
           <div className="text-xl font-semibold uppercase tracking-widest text-white flex items-center gap-2"><div className="w-6 h-6 rotate-45 bg-gradient-to-b from-gray-200 to-gray-500"></div> Stratos</div>
           <div className="text-xl font-medium tracking-tight text-white flex items-center gap-2"><div className="w-6 h-2 bg-gray-300"></div> Initech</div>
        </div>
      </div>

      {/* 4. FAQ Section */}
      <div className="max-w-3xl mx-auto px-4 mb-24">
        <div className="text-center mb-10">
          <HelpCircle size={32} className="mx-auto text-primary-500 mb-4 opacity-80" />
          <h2 className="text-3xl font-bold text-white tracking-tight">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-4">
          {[
            { q: "Can I cancel my subscription anytime?", a: "Yes. You can downgrade or cancel your subscription at any time right from your organization dashboard. Your access remains active until the end of your billing cycle." },
            { q: "How are the simulations billed?", a: "Starter limits you to 50 users receiving simulations. The Pro plan supports unlimited organization members and gives you unrestricted access to all simulation templates." },
            { q: "Do you offer refunds?", a: "We offer a 7-day money-back guarantee for your first payment. Just contact our support team and we'll process the refund immediately." },
            { q: "What's included in the AI Risk scoring?", a: "Our proprietary risk engine tracks user response times, hesitation metrics, and device vulnerability info to automatically flag high-risk users." }
          ].map((faq, i) => (
            <Card key={i} className="p-6">
              <h4 className="text-base font-bold text-white mb-2">{faq.q}</h4>
              <p className="text-sm text-gray-400 leading-relaxed font-medium">{faq.a}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* 5. Final CTA */}
      <div className="max-w-4xl mx-auto glass-panel p-12 text-center rounded-3xl border border-primary-500/20 relative overflow-hidden backdrop-blur-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
        <h2 className="text-3xl font-extrabold text-white mb-4 relative z-10 tracking-tight">Ready to fortify your team?</h2>
        <p className="text-gray-400 mb-8 max-w-lg mx-auto relative z-10 font-medium leading-relaxed">
          Transform your workforce into your strongest defense mechanism. Upgrade to Pro and unlock the full potential of SecureLab.
        </p>
        <button 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
          className="relative z-10 bg-white text-black px-8 py-3.5 rounded-xl font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] flex items-center gap-2 mx-auto"
        >
          Get Started Now <ChevronRight size={18} />
        </button>
      </div>

    </div>
  );
};

export default PricingPage;
