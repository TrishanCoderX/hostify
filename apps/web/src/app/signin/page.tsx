'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Leaf, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { toast } from 'sonner';

export default function SignInPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') ?? '/dashboard';

  const { login, isLoading, error } = useAuthStore();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.email.includes('@')) errs.email = 'Valid email required';
    if (form.password.length < 1) errs.password = 'Password is required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      router.push(redirect);
    } catch {
      toast.error(error ?? 'Sign in failed');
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
            Welcome<br /><span className="italic">Back</span>
          </h2>
          <p className="text-white/60 text-lg max-w-xs leading-relaxed">
            Your next unforgettable evening begins here.
          </p>
          <div className="mt-12 space-y-4">
            {['AI Hosting Plans', 'Smart Fridge Detection', 'Plating Analyzer', 'Workflow Engine'].map((f) => (
              <div key={f} className="flex items-center gap-3 text-white/70 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
                {f}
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
            Sign In
          </h1>
          <p className="text-[#6B6560] text-sm mb-8">Enter your credentials to access your dashboard</p>

          <form onSubmit={handleSubmit} className="space-y-5">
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
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium tracking-widest text-[#A39C96] uppercase">
                  Password
                </label>
                <Link href="/forgot-password" className="text-xs text-[#2D5016] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Your password"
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
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>

          <p className="text-center text-[#A39C96] text-sm mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-[#2D5016] font-medium hover:underline">
              Create one free
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
