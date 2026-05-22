'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Star, ChefHat, Clock, Users, Leaf } from 'lucide-react';

const stats = [
  { icon: Users,   value: '50K+',  label: 'Events Hosted' },
  { icon: Star,    value: '4.98',  label: 'Average Rating' },
  { icon: Clock,   value: '15min', label: 'Setup Time' },
  { icon: ChefHat, value: '200+',  label: 'Gourmet Recipes' },
];

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex flex-col items-center justify-center"
      style={{ background: 'radial-gradient(ellipse 80% 55% at 60% -5%, #D1E4C0 0%, #FAFAF8 60%)' }}
    >
      {/* Decorative clipping wrapper — keeps overflow off the section so y-parallax isn't clipped */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Subtle dot pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle, #2D5016 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
          }}
        />
        {/* Green ambient blobs */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(45,80,22,0.08) 0%, transparent 70%)', transform: 'translate(20%, -30%)' }} />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(74,124,47,0.06) 0%, transparent 70%)', transform: 'translate(-30%, 30%)' }} />
        {/* Rotating rings */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden xl:block opacity-10">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
            <div className="w-64 h-64 rounded-full border-2 border-[#2D5016]" />
          </motion.div>
          <motion.div
            className="absolute top-8 left-8 w-48 h-48 rounded-full border border-[#4A7C2F]"
            animate={{ rotate: -360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </div>

      {/* Bottom fade — tall enough for a soft handoff to next section */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#FAFAF8] to-transparent pointer-events-none z-10" />

      <motion.div style={{ y }} className="relative z-10 max-w-6xl mx-auto px-6 text-center pt-24">

        {/* Eyebrow badge */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="inline-flex items-center gap-2 bg-[#E8F0E0] border border-[#D1E4C0] rounded-full px-4 py-2 mb-10"
        >
          <Leaf className="w-3.5 h-3.5 text-[#2D5016]" />
          <span className="text-xs font-medium tracking-widest text-[#2D5016] uppercase">
            AI-Powered Luxury Hosting
          </span>
          <div className="w-1.5 h-1.5 rounded-full bg-[#2D5016] animate-pulse" />
        </motion.div>

        {/* Main headline — serif */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35 }}
          className="mb-7"
        >
          <h1
            className="text-[4rem] md:text-[6rem] lg:text-[7.5rem] leading-[0.9] tracking-[-0.02em] text-[#1C1917]"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
          >
            <span className="block">Host Like a</span>
            <span className="block italic text-[#2D5016]">Michelin Chef</span>
            <span className="block">in 15 Minutes.</span>
          </h1>
        </motion.div>

        {/* Sub headline */}
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.65 }}
          className="text-lg md:text-xl text-[#6B6560] max-w-2xl mx-auto mb-12 leading-relaxed"
        >
          Your AI hosting concierge plans gourmet meals, orchestrates workflows, manages ambiance,
          and guides your plating — all in real time.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.85 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20"
        >
          <Link href="/command">
            <motion.button
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="group flex items-center gap-2.5 bg-[#2D5016] text-white font-medium text-base px-8 py-4 rounded-full shadow-green hover:shadow-green-lg hover:bg-[#3A6B1E] transition-all duration-300"
            >
              Start Your First Hosting
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </Link>
          <Link href="/occasions">
            <motion.button
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2.5 bg-white border border-[#E8E5DF] text-[#1C1917] font-medium text-base px-8 py-4 rounded-full shadow-sm hover:border-[#D1E4C0] hover:shadow-md transition-all duration-300"
            >
              Explore Occasions
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.05 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 + i * 0.08 }}
              className="bg-white border border-[#E8E5DF] rounded-2xl p-4 text-center shadow-sm hover:border-[#D1E4C0] hover:shadow-md transition-all duration-300 group"
            >
              <stat.icon className="w-4 h-4 text-[#2D5016] mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <div className="text-xl font-semibold text-[#1C1917]">{stat.value}</div>
              <div className="text-xs text-[#A39C96] mt-0.5">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
