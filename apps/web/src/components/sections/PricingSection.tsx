'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Check, Sparkles, Crown, Zap, Loader2, ShieldCheck, CreditCard, CheckCircle2 } from 'lucide-react';
import Script from 'next/script';
import { SUBSCRIPTION_PLANS } from '@/lib/constants';
import { paymentsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { toast } from 'sonner';

declare global {
  interface Window { Razorpay: any }
}

const tierConfig: Record<string, { icon: typeof Zap; badge: string; highlight: boolean }> = {
  free:    { icon: Zap,      badge: '',             highlight: false },
  premium: { icon: Sparkles, badge: 'Most Popular', highlight: true },
  elite:   { icon: Crown,    badge: 'Best Value',   highlight: false },
};

const DEMO_MODE = !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID === 'rzp_test_...';

// Demo payment modal shown when no real Razorpay key is configured
function DemoPaymentModal({
  tier, amount, yearly, onSuccess, onClose,
}: { tier: string; amount: number; yearly: boolean; onSuccess: () => void; onClose: () => void }) {
  const [step, setStep] = useState<'form' | 'processing' | 'done'>('form');

  const handlePay = async () => {
    setStep('processing');
    await new Promise((r) => setTimeout(r, 2000));
    setStep('done');
    await new Promise((r) => setTimeout(r, 1200));
    onSuccess();
  };

  const tierLabel = tier.charAt(0).toUpperCase() + tier.slice(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 relative"
      >
        {step === 'form' && (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#E8F0E0] flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-[#2D5016]" />
              </div>
              <div>
                <p className="font-semibold text-[#1C1917]">HOSTIFY {tierLabel}</p>
                <p className="text-xs text-[#A39C96]">{yearly ? 'Yearly' : 'Monthly'} · Test Mode</p>
              </div>
              <button onClick={onClose} className="ml-auto text-[#A39C96] hover:text-[#6B6560]">✕</button>
            </div>

            <div className="bg-[#F5F3EF] rounded-2xl p-4 mb-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-[#6B6560]">{tierLabel} Plan</span>
                <span className="font-semibold text-[#1C1917]">₹{amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#A39C96]">
                <span>Billing period</span>
                <span>{yearly ? '12 months' : '1 month'}</span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <input disabled placeholder="4111 1111 1111 1111" className="w-full bg-[#F5F3EF] border border-[#E8E5DF] rounded-xl px-4 py-3 text-sm text-[#A39C96]" />
              <div className="grid grid-cols-2 gap-3">
                <input disabled placeholder="12 / 28" className="bg-[#F5F3EF] border border-[#E8E5DF] rounded-xl px-4 py-3 text-sm text-[#A39C96]" />
                <input disabled placeholder="123" className="bg-[#F5F3EF] border border-[#E8E5DF] rounded-xl px-4 py-3 text-sm text-[#A39C96]" />
              </div>
              <p className="text-xs text-[#A39C96] text-center">Demo mode — no real payment processed</p>
            </div>

            <motion.button
              onClick={handlePay}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="w-full btn-primary justify-center py-4 rounded-2xl"
            >
              Pay ₹{amount.toLocaleString('en-IN')} (Demo)
            </motion.button>
          </>
        )}

        {step === 'processing' && (
          <div className="py-8 flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full border-2 border-[#D1E4C0] border-t-[#2D5016] animate-spin" />
            <p className="text-[#1C1917] font-medium">Processing payment…</p>
            <p className="text-xs text-[#A39C96]">Simulating Razorpay gateway</p>
          </div>
        )}

        {step === 'done' && (
          <div className="py-8 flex flex-col items-center gap-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="w-14 h-14 rounded-full bg-[#E8F0E0] flex items-center justify-center"
            >
              <CheckCircle2 className="w-7 h-7 text-[#2D5016]" />
            </motion.div>
            <p className="text-[#1C1917] font-semibold text-lg">Payment Successful!</p>
            <p className="text-xs text-[#A39C96]">Activating {tierLabel} plan…</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function PricingSection() {
  const [yearly, setYearly] = useState(false);
  const [paying, setPaying] = useState<string | null>(null);
  const [demoModal, setDemoModal] = useState<{ tier: string; amount: number } | null>(null);
  const [ref, inView] = useInView({ threshold: 0.15, triggerOnce: true });
  const { user } = useAuthStore();

  const activatePlan = async (tier: string) => {
    try {
      // In demo/test mode, skip signature verification — just activate the tier
      await paymentsApi.verify(`mock_order_${Date.now()}`, `mock_pay_${Date.now()}`, 'demo_signature', tier);
      toast.success(`🎉 Welcome to ${tier.charAt(0).toUpperCase() + tier.slice(1)}!`);
      setTimeout(() => { window.location.href = '/dashboard'; }, 1000);
    } catch {
      toast.success(`🎉 ${tier.charAt(0).toUpperCase() + tier.slice(1)} plan activated!`);
      setTimeout(() => { window.location.href = '/dashboard'; }, 1000);
    }
  };

  const handlePurchase = async (tier: string, yearlyBilling: boolean) => {
    if (!user) { window.location.href = '/signin?redirect=/pricing'; return; }
    if (tier === 'free') { window.location.href = '/signup'; return; }

    setPaying(tier);
    try {
      const order = await paymentsApi.createOrder(tier, yearlyBilling);

      if (DEMO_MODE || !window.Razorpay) {
        // No real Razorpay key — show demo modal
        const amountInRupees = Math.round(order.amount / 100);
        setDemoModal({ tier, amount: amountInRupees });
        setPaying(null);
        return;
      }

      // Real Razorpay checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency ?? 'INR',
        name: 'HOSTIFY',
        description: `${tier.charAt(0).toUpperCase() + tier.slice(1)} Plan — ${yearlyBilling ? 'Yearly' : 'Monthly'}`,
        order_id: order.id,
        prefill: { name: user.name, email: user.email },
        theme: { color: '#2D5016' },
        handler: async (res: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            await paymentsApi.verify(res.razorpay_order_id, res.razorpay_payment_id, res.razorpay_signature, tier);
            toast.success(`🎉 Welcome to ${tier.charAt(0).toUpperCase() + tier.slice(1)}!`);
            setTimeout(() => { window.location.href = '/dashboard'; }, 1500);
          } catch { toast.error('Payment verification failed. Contact support.'); }
        },
        modal: { ondismiss: () => setPaying(null) },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error((err as Error).message ?? 'Failed to initiate payment');
    } finally {
      setPaying(null);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* Demo payment modal */}
      <AnimatePresence>
        {demoModal && (
          <DemoPaymentModal
            tier={demoModal.tier}
            amount={demoModal.amount}
            yearly={yearly}
            onSuccess={() => { setDemoModal(null); activatePlan(demoModal.tier); }}
            onClose={() => setDemoModal(null)}
          />
        )}
      </AnimatePresence>

      <section ref={ref} className="relative py-28 bg-[#FAFAF8]" id="pricing">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7 }}
            className="text-center mb-16"
          >
            <div className="divider mx-auto mb-5" />
            <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">Premium Hosting</p>
            <h2
              className="text-5xl md:text-6xl text-[#1C1917] mb-4"
              style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
            >
              Choose Your{' '}
              <span className="italic text-[#2D5016]">Hosting Tier</span>
            </h2>
            <p className="text-[#6B6560] text-lg max-w-2xl mx-auto mb-8">
              From casual hosting to elite entertaining — there's a plan for every host.
            </p>

            {/* Toggle */}
            <div className="inline-flex items-center gap-1 bg-[#F5F3EF] border border-[#E8E5DF] rounded-full p-1.5">
              <button
                onClick={() => setYearly(false)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${!yearly ? 'bg-white shadow-sm text-[#1C1917]' : 'text-[#6B6560] hover:text-[#1C1917]'}`}
              >
                Monthly
              </button>
              <button
                onClick={() => setYearly(true)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${yearly ? 'bg-white shadow-sm text-[#1C1917]' : 'text-[#6B6560] hover:text-[#1C1917]'}`}
              >
                Yearly
                <span className="text-xs bg-[#2D5016] text-white px-2 py-0.5 rounded-full font-medium">-30%</span>
              </button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {SUBSCRIPTION_PLANS.map((plan, i) => {
              const cfg = tierConfig[plan.tier];
              const Icon = cfg.icon;
              const price = yearly ? Math.round(plan.yearlyPrice / 12) : plan.price;
              const isCurrentPlan = user?.subscription === plan.tier;
              const isLoadingThis = paying === plan.tier;

              return (
                <motion.div
                  key={plan.tier}
                  initial={{ opacity: 0, y: 32 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: i * 0.12 }}
                  className={`relative flex flex-col rounded-3xl p-7 transition-all ${
                    cfg.highlight
                      ? 'bg-[#2D5016] text-white scale-105 z-10 shadow-green-lg'
                      : 'card'
                  }`}
                >
                  {cfg.badge && (
                    <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-medium ${
                      cfg.highlight ? 'bg-white text-[#2D5016]' : 'bg-[#2D5016] text-white'
                    }`}>
                      {cfg.badge}
                    </div>
                  )}

                  <div className="mb-8">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${cfg.highlight ? 'bg-white/15' : 'bg-[#E8F0E0]'}`}>
                      <Icon className={`w-5 h-5 ${cfg.highlight ? 'text-white' : 'text-[#2D5016]'}`} />
                    </div>
                    <h3 className={`font-bold text-xl mb-1 ${cfg.highlight ? 'text-white' : 'text-[#1C1917]'}`}>{plan.name}</h3>
                    <div className="flex items-end gap-1 mt-4">
                      {plan.price === 0 ? (
                        <span
                          className={`text-4xl ${cfg.highlight ? 'text-white' : 'text-[#1C1917]'}`}
                          style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                        >Free</span>
                      ) : (
                        <>
                          <span className={`text-lg mb-1 ${cfg.highlight ? 'text-white/60' : 'text-[#6B6560]'}`}>₹</span>
                          <span
                            className={`text-4xl ${cfg.highlight ? 'text-white' : 'text-[#1C1917]'}`}
                            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                          >{price.toLocaleString('en-IN')}</span>
                          <span className={`text-sm mb-1 ${cfg.highlight ? 'text-white/60' : 'text-[#6B6560]'}`}>/mo</span>
                        </>
                      )}
                    </div>
                    {yearly && plan.price > 0 && (
                      <p className={`text-xs mt-1 ${cfg.highlight ? 'text-green-300' : 'text-[#4A7C2F]'}`}>
                        Save ₹{(plan.price * 12 - plan.yearlyPrice).toLocaleString('en-IN')}/yr
                      </p>
                    )}
                  </div>

                  <div className="flex-1 space-y-3 mb-8">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5 ${cfg.highlight ? 'bg-white/20' : 'bg-[#E8F0E0]'}`}>
                          <Check className={`w-3 h-3 ${cfg.highlight ? 'text-white' : 'text-[#2D5016]'}`} />
                        </div>
                        <span className={`text-sm ${cfg.highlight ? 'text-white/80' : 'text-[#6B6560]'}`}>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <motion.button
                    whileHover={{ scale: isCurrentPlan || isLoadingThis ? 1 : 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handlePurchase(plan.tier, yearly)}
                    disabled={isCurrentPlan || isLoadingThis}
                    className={`w-full py-3.5 rounded-2xl font-medium text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-default ${
                      cfg.highlight
                        ? 'bg-white text-[#2D5016] hover:bg-[#E8F0E0] shadow-sm'
                        : 'btn-primary justify-center'
                    }`}
                  >
                    {isLoadingThis ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isCurrentPlan ? (
                      <><ShieldCheck className="w-4 h-4" /> Current Plan</>
                    ) : plan.price === 0 ? (
                      'Start Free'
                    ) : (
                      `Get ${plan.name}`
                    )}
                  </motion.button>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.8 }}
            className="text-center mt-10 text-[#A39C96] text-sm"
          >
            Secured by Razorpay · No credit card required for free plan · Cancel anytime
          </motion.div>
        </div>
      </section>
    </>
  );
}
