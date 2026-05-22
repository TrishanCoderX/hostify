'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ChefHat, Calendar, Star, Zap, TrendingUp, Clock, Users, Plus,
  ArrowRight, Sparkles, Camera, Utensils, Trophy, Crown, Shield
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useEventsStore } from '@/store/events.store';

const TIER_CONFIG = {
  free:    { label: 'Explorer',    icon: Shield, color: 'text-[#6B6560]',  bg: 'bg-[#F5F3EF] border-[#E8E5DF]' },
  premium: { label: 'Premium Host', icon: Crown,  color: 'text-[#2D5016]', bg: 'bg-[#E8F0E0] border-[#D1E4C0]' },
  elite:   { label: 'Elite Host',   icon: Trophy, color: 'text-[#7C3AED]', bg: 'bg-purple-50 border-purple-200' },
};

const STATUS_COLORS: Record<string, string> = {
  planning:  'text-sky-700 bg-sky-50 border-sky-200',
  active:    'text-[#2D5016] bg-[#E8F0E0] border-[#D1E4C0]',
  completed: 'text-[#A39C96] bg-[#F5F3EF] border-[#E8E5DF]',
  cancelled: 'text-red-600 bg-red-50 border-red-200',
};

const QUICK_ACTIONS = [
  { label: 'New AI Plan',      icon: Sparkles, href: '/command',   description: 'Generate a hosting plan' },
  { label: 'Plating AI',       icon: Camera,   href: '/plating',   description: 'Analyse your dish' },
  { label: 'Scan Fridge',      icon: Utensils, href: '/fridge',    description: 'Find meal ideas' },
  { label: 'Browse Occasions', icon: Calendar, href: '/occasions', description: 'Explore templates' },
];

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function DashboardPage() {
  useAuth(true);
  const { user } = useAuth();
  const { events, fetchEvents, isLoading } = useEventsStore();

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const tier = TIER_CONFIG[(user?.subscription ?? 'free') as keyof typeof TIER_CONFIG];
  const TierIcon = tier.icon;

  const stats = [
    { label: 'Events Hosted', value: user?.eventsHosted ?? events.length, icon: Calendar, suffix: '' },
    { label: 'Host Score',    value: user?.hostingScore ?? 0,             icon: Star,     suffix: '/100' },
    { label: 'Badges Earned', value: user?.badges?.length ?? 0,           icon: Trophy,   suffix: '' },
    { label: 'Avg Rating',    value: '4.8',                               icon: TrendingUp, suffix: '★' },
  ];

  const recentEvents = events.slice(0, 5);
  const upcomingEvents = events.filter(
    (e) => e.status === 'planning' && new Date(e.scheduledAt) > new Date()
  );

  return (
    <div className="min-h-screen bg-[#FAFAF8] pt-20">
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="text-[#A39C96] text-sm mb-1">Welcome back,</p>
            <h1
              className="text-4xl text-[#1C1917]"
              style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
            >
              {user?.name ?? 'Host'}
            </h1>
            <div className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-medium border ${tier.bg} ${tier.color}`}>
              <TierIcon className="w-3 h-3" />
              {tier.label}
            </div>
          </div>
          <Link
            href="/command"
            className="btn-primary rounded-xl px-5 py-2.5 text-sm"
          >
            <Plus className="w-4 h-4" />
            New Event
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="card p-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Icon className="w-4 h-4 text-[#2D5016]" />
                  <span className="text-xs text-[#A39C96] font-medium">{stat.label}</span>
                </div>
                <p className="text-2xl font-bold text-[#1C1917]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  {stat.value}<span className="text-sm text-[#A39C96] ml-0.5 font-normal">{stat.suffix}</span>
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main: Recent Events */}
          <div className="lg:col-span-2 space-y-6">

            {/* Upcoming */}
            {upcomingEvents.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-[#1C1917] mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#2D5016]" />
                  Upcoming
                </h2>
                <div className="space-y-3">
                  {upcomingEvents.map((event) => (
                    <Link key={event.id} href={`/workflow?event=${event.id}`}>
                      <div className="card border-[#D1E4C0] px-5 py-4 flex items-center justify-between hover:border-[#2D5016]/30 transition-all group">
                        <div>
                          <p className="text-[#1C1917] font-medium text-sm">{event.occasion.replace(/-/g, ' ')}</p>
                          <p className="text-[#A39C96] text-xs mt-0.5 flex items-center gap-2">
                            <span>{formatDate(event.scheduledAt)}</span>
                            <span>·</span>
                            <Users className="w-3 h-3" />
                            <span>{event.guestCount} guests</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[event.status]}`}>
                            {event.status}
                          </span>
                          <ArrowRight className="w-4 h-4 text-[#A39C96] group-hover:text-[#2D5016] transition-colors" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Recent Events */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-[#1C1917] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#2D5016]" />
                  Recent Events
                </h2>
                <Link href="/events" className="text-xs text-[#A39C96] hover:text-[#2D5016] transition-colors flex items-center gap-1">
                  View all <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-20 bg-[#F5F3EF] rounded-2xl animate-pulse" />
                  ))}
                </div>
              ) : recentEvents.length === 0 ? (
                <div className="card p-10 text-center">
                  <ChefHat className="w-10 h-10 text-[#D1E4C0] mx-auto mb-3" />
                  <p className="text-[#A39C96] text-sm mb-4">No events yet. Host your first!</p>
                  <Link
                    href="/command"
                    className="btn-primary rounded-xl px-5 py-2.5 text-sm inline-flex"
                  >
                    <Sparkles className="w-4 h-4" />
                    Generate Plan
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentEvents.map((event, i) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      <Link href={`/workflow?event=${event.id}`}>
                        <div className="card px-5 py-4 flex items-center justify-between hover:border-[#D1E4C0] transition-all group">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-[#E8F0E0] flex items-center justify-center flex-shrink-0">
                              <ChefHat className="w-5 h-5 text-[#2D5016]" />
                            </div>
                            <div>
                              <p className="text-[#1C1917] font-medium text-sm capitalize">{event.occasion.replace(/-/g, ' ')}</p>
                              <p className="text-[#A39C96] text-xs mt-0.5 flex items-center gap-2">
                                <span>{formatDate(event.scheduledAt)}</span>
                                <span>·</span>
                                <Users className="w-3 h-3" />
                                <span>{event.guestCount}</span>
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[event.status]}`}>
                              {event.status}
                            </span>
                            <ArrowRight className="w-4 h-4 text-[#D1E4C0] group-hover:text-[#2D5016] transition-colors" />
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </section>

            {/* Badges */}
            {user?.badges && user.badges.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-[#1C1917] mb-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#2D5016]" />
                  Badges
                </h2>
                <div className="flex flex-wrap gap-3">
                  {user.badges.map((badge) => (
                    <div key={badge.id} className="card px-4 py-3 flex items-center gap-2">
                      <span className="text-xl">{badge.icon}</span>
                      <div>
                        <p className="text-[#1C1917] text-xs font-medium">{badge.name}</p>
                        <p className="text-[#A39C96] text-xs">{badge.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">

            {/* Quick Actions */}
            <section>
              <h2 className="text-lg font-semibold text-[#1C1917] mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#2D5016]" />
                Quick Actions
              </h2>
              <div className="space-y-2">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link key={action.label} href={action.href}>
                      <div className="card px-4 py-3 flex items-center gap-3 hover:border-[#D1E4C0] transition-all group">
                        <div className="w-8 h-8 rounded-lg bg-[#E8F0E0] flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4 text-[#2D5016]" />
                        </div>
                        <div>
                          <p className="text-[#1C1917] text-sm font-medium">{action.label}</p>
                          <p className="text-[#A39C96] text-xs">{action.description}</p>
                        </div>
                        <ArrowRight className="w-3 h-3 text-[#D1E4C0] group-hover:text-[#2D5016] transition-colors ml-auto" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Host Score */}
            <section>
              <h2 className="text-lg font-semibold text-[#1C1917] mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#2D5016]" />
                Host Score
              </h2>
              <div className="card p-5">
                <div className="flex items-end gap-1 mb-3">
                  <span
                    className="text-4xl text-[#1C1917]"
                    style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                  >
                    {user?.hostingScore ?? 0}
                  </span>
                  <span className="text-[#A39C96] text-sm mb-1">/100</span>
                </div>
                <div className="w-full bg-[#E8E5DF] rounded-full h-1.5 mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${user?.hostingScore ?? 0}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-1.5 rounded-full bg-[#2D5016]"
                  />
                </div>
                <p className="text-[#A39C96] text-xs">
                  {(user?.hostingScore ?? 0) >= 80
                    ? 'Elite tier — top 10% of hosts'
                    : (user?.hostingScore ?? 0) >= 50
                    ? 'Rising host — keep going!'
                    : 'New host — complete your first event'}
                </p>
              </div>
            </section>

            {/* Upgrade CTA */}
            {user?.subscription === 'free' && (
              <div className="card border-[#D1E4C0] bg-[#E8F0E0] p-5">
                <Crown className="w-5 h-5 text-[#2D5016] mb-3" />
                <h3 className="text-[#1C1917] font-semibold text-sm mb-1">Upgrade to Premium</h3>
                <p className="text-[#6B6560] text-xs mb-4">Unlimited AI plans, plating analysis, and more.</p>
                <Link
                  href="/pricing"
                  className="btn-primary w-full justify-center rounded-xl py-2.5 text-sm"
                >
                  View Plans
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
