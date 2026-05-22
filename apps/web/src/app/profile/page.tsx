'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Leaf, User, Mail, Shield, Crown, Trophy, Star, TrendingUp,
  Save, LogOut, ArrowRight, Loader2, CheckCircle2, Camera,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { usersApi } from '@/lib/api';
import { toast } from 'sonner';

const TIER_CONFIG = {
  free:    { label: 'Explorer',     icon: Shield, color: 'text-[#6B6560]',  bg: 'bg-[#F5F3EF] border-[#E8E5DF]',       next: 'premium' },
  premium: { label: 'Premium Host', icon: Crown,  color: 'text-[#2D5016]',  bg: 'bg-[#E8F0E0] border-[#D1E4C0]',       next: 'elite' },
  elite:   { label: 'Elite Host',   icon: Trophy, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200',       next: null },
};

const CUISINE_PREFS = ['Italian', 'Japanese', 'French', 'Korean', 'Indian', 'Mediterranean', 'Thai', 'Mexican'];
const DIETARY_PREFS = ['None', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Halal'];

export default function ProfilePage() {
  useAuth(true);
  const { user, logout } = useAuth();
  const { user: storeUser } = useAuthStore();

  const [name, setName] = useState('');
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name ?? '');
    }
  }, [user]);

  const tier = TIER_CONFIG[(user?.subscription ?? 'free') as keyof typeof TIER_CONFIG];
  const TierIcon = tier.icon;

  const toggleCuisine = (c: string) =>
    setSelectedCuisines((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const toggleDietary = (d: string) =>
    setSelectedDietary((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]);

  const handleSave = async () => {
    if (!name.trim()) { toast.error('Name cannot be empty'); return; }
    setIsSaving(true);
    try {
      await usersApi.updatePreferences({ name: name.trim(), cuisinePreferences: selectedCuisines, dietaryPreferences: selectedDietary });
      setSaved(true);
      toast.success('Profile updated');
      setTimeout(() => setSaved(false), 2000);
    } catch {
      toast.error('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  if (!user) return null;

  const scorePercent = user.hostingScore ?? 0;

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />

      <div className="pt-28 pb-24 max-w-4xl mx-auto px-6">

        {/* Header */}
        <div className="flex items-center gap-5 mb-10">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-[#2D5016] flex items-center justify-center text-white text-2xl font-light"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              {(user.name ?? 'H').charAt(0).toUpperCase()}
            </div>
          </div>
          <div>
            <h1 className="text-3xl text-[#1C1917]" style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}>
              {user.name}
            </h1>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium mt-1.5 ${tier.bg} ${tier.color}`}>
              <TierIcon className="w-3 h-3" />
              {tier.label}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="ml-auto flex items-center gap-2 text-sm text-[#A39C96] hover:text-red-600 transition-colors px-4 py-2 rounded-xl border border-transparent hover:border-red-100 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Left col — stats */}
          <div className="space-y-4">

            {/* Host Score */}
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-[#2D5016]" />
                <span className="text-xs font-medium text-[#A39C96] uppercase tracking-widest">Host Score</span>
              </div>
              <div className="flex items-end gap-1 mb-2">
                <span className="text-4xl text-[#1C1917]" style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}>
                  {scorePercent}
                </span>
                <span className="text-[#A39C96] text-sm mb-1">/100</span>
              </div>
              <div className="w-full bg-[#E8E5DF] rounded-full h-1.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${scorePercent}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-1.5 rounded-full bg-[#2D5016]"
                />
              </div>
              <p className="text-[#A39C96] text-xs mt-2">
                {scorePercent >= 80 ? 'Elite tier — top 10%' : scorePercent >= 50 ? 'Rising host' : 'Complete your first event'}
              </p>
            </div>

            {/* Stats */}
            <div className="card p-5 space-y-4">
              {[
                { icon: Star, label: 'Events Hosted', value: user.eventsHosted ?? 0 },
                { icon: Trophy, label: 'Badges', value: (user.badges ?? []).length },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#6B6560] text-sm">
                    <Icon className="w-3.5 h-3.5 text-[#2D5016]" />
                    {label}
                  </div>
                  <span className="text-[#1C1917] font-semibold">{value}</span>
                </div>
              ))}
            </div>

            {/* Upgrade CTA */}
            {tier.next && (
              <Link href="/pricing">
                <div className="card border-[#D1E4C0] bg-[#E8F0E0] p-5 cursor-pointer hover:shadow-md transition-shadow">
                  <Crown className="w-4 h-4 text-[#2D5016] mb-2" />
                  <p className="text-[#1C1917] text-sm font-semibold mb-1">Upgrade Plan</p>
                  <p className="text-[#6B6560] text-xs mb-3">Unlock unlimited AI plans and advanced features.</p>
                  <span className="text-[#2D5016] text-xs font-medium flex items-center gap-1">
                    View Plans <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            )}
          </div>

          {/* Right col — settings form */}
          <div className="md:col-span-2 space-y-5">

            {/* Account info */}
            <div className="card p-6">
              <h2 className="text-[#1C1917] font-semibold mb-5 flex items-center gap-2">
                <User className="w-4 h-4 text-[#2D5016]" />
                Account Details
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-[#A39C96] font-medium uppercase tracking-widest mb-1.5 block">Display Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-[#E8E5DF] focus:border-[#2D5016]/40 focus:ring-2 focus:ring-[#2D5016]/10 rounded-xl px-4 py-3 text-[#1C1917] outline-none transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#A39C96] font-medium uppercase tracking-widest mb-1.5 block">Email</label>
                  <div className="flex items-center gap-2 w-full bg-[#F5F3EF] border border-[#E8E5DF] rounded-xl px-4 py-3 text-[#6B6560] text-sm">
                    <Mail className="w-3.5 h-3.5 text-[#A39C96] flex-shrink-0" />
                    {user.email}
                  </div>
                </div>
              </div>
            </div>

            {/* Cuisine preferences */}
            <div className="card p-6">
              <h2 className="text-[#1C1917] font-semibold mb-4 flex items-center gap-2">
                <Star className="w-4 h-4 text-[#2D5016]" />
                Cuisine Preferences
              </h2>
              <div className="flex flex-wrap gap-2">
                {CUISINE_PREFS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCuisine(c)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      selectedCuisines.includes(c)
                        ? 'bg-[#E8F0E0] border-[#D1E4C0] text-[#2D5016]'
                        : 'bg-white border-[#E8E5DF] text-[#6B6560] hover:border-[#D1E4C0]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Dietary preferences */}
            <div className="card p-6">
              <h2 className="text-[#1C1917] font-semibold mb-4 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#2D5016]" />
                Dietary Preferences
              </h2>
              <div className="flex flex-wrap gap-2">
                {DIETARY_PREFS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDietary(d)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      selectedDietary.includes(d)
                        ? 'bg-[#E8F0E0] border-[#D1E4C0] text-[#2D5016]'
                        : 'bg-white border-[#E8E5DF] text-[#6B6560] hover:border-[#D1E4C0]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Save button */}
            <motion.button
              onClick={handleSave}
              disabled={isSaving}
              whileHover={{ scale: isSaving ? 1 : 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="w-full btn-primary justify-center py-4 rounded-2xl disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saved ? (
                <><CheckCircle2 className="w-4 h-4" /> Saved!</>
              ) : (
                <><Save className="w-4 h-4" /> Save Changes</>
              )}
            </motion.button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
