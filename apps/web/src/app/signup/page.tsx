'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Leaf, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { toast } from 'sonner';

export default function SignUpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') ?? '/dashboard';

  const { register, isLoading, error } = useAuthStore();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.includes('@')) errs.email = 'Valid email required';
    if (form.password.length < 8) errs.password = 'Minimum 8 characters';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register(form.name, form.email, form.password);
      toast.success('Welcome to HOSTIFY!');
      router.push(redirect);
    } catch {
      toast.error(error ?? 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3EF] flex">
      {/* Left panel — decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#2D5016] flex-col items-center justify-center p-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#4A7C2F]/20 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#1A3A0A]/30 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-8">
            <Leaf className="w-8 h-8 text-white" />
          </div>
          <h2
            className="text-5xl text-white mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            Host Like<br /><span className="italic">a Pro</span>
          </h2>
          <p className="text-white/60 text-lg max-w-xs leading-relaxed">
            Join thousands of hosts creating unforgettable dining experiences.
          </p>
          <div className="mt-12 grid grid-cols-2 gap-4">
            {[
              { value: '2,400+', label: 'Active Hosts' },
              { value: '18,000+', label: 'Events Hosted' },
              { value: '4.9★', label: 'Avg Rating' },
              { value: 'Free', label: 'To Start' },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 rounded-2xl p-4 text-center">
                <div className="text-xl font-bold text-white">{s.value}</div>
                <div className="text-xs text-white/50 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <Link href="/" className="flex items-center gap-2 mb-10">
            <div className="w-8 h-8 rounded-xl bg-[#2D5016] flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span
              className="text-xl tracking-widest text-[#1C1917]"
              style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 500 }}
            >
              HOSTIFY
            </span>
          </Link>

          <h1
            className="text-4xl text-[#1C1917] mb-2"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            Create Account
          </h1>
          <p className="text-[#6B6560] text-sm mb-8">Start hosting restaurant-quality experiences today</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-medium tracking-widest text-[#A39C96] uppercase mb-2 block">
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Arjun Mehta"
                className={`w-full bg-white border rounded-xl px-4 py-3 text-[#1C1917] placeholder-[#C8C2BB] outline-none transition-all text-sm
                  ${fieldErrors.name ? 'border-red-400 focus:border-red-500' : 'border-[#E8E5DF] focus:border-[#2D5016]/40 focus:ring-2 focus:ring-[#2D5016]/10'}`}
              />
              {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
            </div>

            <div>
              <label className="text-xs font-medium tracking-widest text-[#A39C96] uppercase mb-2 block">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className={`w-full bg-white border rounded-xl px-4 py-3 text-[#1C1917] placeholder-[#C8C2BB] outline-none transition-all text-sm
                  ${fieldErrors.email ? 'border-red-400 focus:border-red-500' : 'border-[#E8E5DF] focus:border-[#2D5016]/40 focus:ring-2 focus:ring-[#2D5016]/10'}`}
              />
              {fieldErrors.email && <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="text-xs font-medium tracking-widest text-[#A39C96] uppercase mb-2 block">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min. 8 characters"
                  className={`w-full bg-white border rounded-xl px-4 py-3 pr-11 text-[#1C1917] placeholder-[#C8C2BB] outline-none transition-all text-sm
                    ${fieldErrors.password ? 'border-red-400 focus:border-red-500' : 'border-[#E8E5DF] focus:border-[#2D5016]/40 focus:ring-2 focus:ring-[#2D5016]/10'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A39C96] hover:text-[#6B6560] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>}
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm"
              >
                {error}
              </motion.div>
            )}

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: isLoading ? 1 : 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="w-full btn-primary justify-center py-3.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>

          <p className="text-center text-[#A39C96] text-sm mt-6">
            Already have an account?{' '}
            <Link href="/signin" className="text-[#2D5016] font-medium hover:underline">Sign in</Link>
          </p>

          <p className="text-center text-[#C8C2BB] text-xs mt-4">
            By signing up, you agree to our{' '}
            <Link href="/terms" className="underline hover:text-[#6B6560]">Terms</Link> and{' '}
            <Link href="/privacy" className="underline hover:text-[#6B6560]">Privacy Policy</Link>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
