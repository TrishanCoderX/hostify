'use client';

import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import Link from 'next/link';
import { Clock, Users, Star, ArrowRight, Flame } from 'lucide-react';
import { OCCASIONS } from '@/lib/constants';

function getDifficultyLabel(d: string): string {
  const map: Record<string, string> = {
    easy:   'Effortless',
    medium: 'Home Chef',
    hard:   'Ambitious',
    chef:   'Masterclass',
  };
  return map[d] || d;
}

function getOccasionIcon(type: string): string {
  const map: Record<string, string> = {
    'romantic-dinner': '🕯️',
    'korean-bbq':      '🔥',
    'italian-luxury':  '🍝',
    'luxury-brunch':   '🥂',
    'rooftop-party':   '🌿',
    'bengali-feast':   '🐟',
  };
  return map[type] || '✨';
}

function OccasionCard({ occasion, index }: { occasion: typeof OCCASIONS[0]; index: number }) {
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.08 }}
    >
      <Link href={`/occasions/${occasion.id}`}>
        <motion.div
          whileHover={{ y: -6 }}
          transition={{ duration: 0.25 }}
          className="group card card-hover cursor-pointer overflow-hidden"
        >
          {/* Card top — colored band */}
          <div className="h-40 relative overflow-hidden bg-[#E8F0E0] flex items-center justify-center">
            <span className="text-6xl opacity-60 select-none group-hover:scale-110 transition-transform duration-500">
              {getOccasionIcon(occasion.type)}
            </span>

            <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
              <span className="bg-white/80 backdrop-blur-sm border border-[#E8E5DF] rounded-full px-2.5 py-0.5 text-xs text-[#6B6560]">
                {getDifficultyLabel(occasion.difficulty)}
              </span>
              {occasion.popularityScore > 90 && (
                <span className="flex items-center gap-1 bg-[#2D5016] text-white rounded-full px-2.5 py-0.5 text-xs font-medium">
                  <Flame className="w-3 h-3" />
                  Popular
                </span>
              )}
            </div>
          </div>

          {/* Card body */}
          <div className="p-5">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3
                  className="text-lg text-[#1C1917] group-hover:text-[#2D5016] transition-colors"
                  style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 600 }}
                >
                  {occasion.name}
                </h3>
                <p className="text-[#2D5016] text-xs font-medium italic mt-0.5">{occasion.tagline}</p>
              </div>
              <div className="w-7 h-7 rounded-full bg-[#E8F0E0] border border-[#D1E4C0] flex items-center justify-center flex-shrink-0 ml-2 group-hover:bg-[#2D5016] transition-all duration-300">
                <ArrowRight className="w-3 h-3 text-[#2D5016] group-hover:text-white transition-colors" />
              </div>
            </div>

            <p className="text-[#6B6560] text-sm leading-relaxed mb-4 line-clamp-2">
              {occasion.description}
            </p>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {occasion.aestheticTags.slice(0, 3).map((tag) => (
                <span key={tag} className="px-2 py-0.5 rounded-full bg-[#F5F3EF] border border-[#E8E5DF] text-xs text-[#A39C96]">
                  #{tag}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-4 pt-4 border-t border-[#E8E5DF]">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#2D5016]" />
                <span className="text-xs text-[#6B6560]">{occasion.prepTime} min</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#A39C96]" />
                <span className="text-xs text-[#6B6560]">{occasion.guestRange[0]}–{occasion.guestRange[1]} guests</span>
              </div>
              <div className="flex items-center gap-1 ml-auto">
                <Star className="w-3.5 h-3.5 text-[#4A7C2F] fill-[#4A7C2F]" />
                <span className="text-xs text-[#6B6560]">{(occasion.popularityScore / 10).toFixed(1)}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}

export function OccasionsSection() {
  const [headerRef, headerInView] = useInView({ threshold: 0.3, triggerOnce: true });

  return (
    <section className="relative py-28 bg-[#FAFAF8] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 32 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <div className="divider mx-auto mb-5" />
          <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">
            Occasion Experience Engine
          </p>
          <h2
            className="text-5xl md:text-6xl text-[#1C1917] mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            Every Occasion,{' '}
            <span className="italic text-[#2D5016]">Perfectly Orchestrated</span>
          </h2>
          <p className="text-[#6B6560] text-lg max-w-2xl mx-auto">
            Choose your vibe. HOSTIFY handles everything from meal planning to ambiance.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {OCCASIONS.map((occasion, i) => (
            <OccasionCard key={occasion.id} occasion={occasion} index={i} />
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="text-center mt-12"
        >
          <Link href="/occasions">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn-outline rounded-full px-8 py-3.5 inline-flex items-center gap-2"
            >
              Explore All Occasions
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
