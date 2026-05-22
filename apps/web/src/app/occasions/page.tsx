'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Clock, Users, Star, Flame, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { OCCASIONS } from '@/lib/constants';

// Curated Unsplash food photography — one per occasion
const OCCASION_IMAGES: Record<string, string> = {
  'romantic-dinner':
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
  'korean-bbq':
    'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1200&q=80',
  'italian-luxury':
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
  'luxury-brunch':
    'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1200&q=80',
  'rooftop-party':
    'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=80',
  'bengali-feast':
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
};

// Warm fallback gradients if image fails
const FALLBACK_GRADIENTS: Record<string, string> = {
  'romantic-dinner': 'from-[#3D1A1A] to-[#1A0A0A]',
  'korean-bbq':      'from-[#3D2010] to-[#1A0A00]',
  'italian-luxury':  'from-[#1A2810] to-[#0A1A05]',
  'luxury-brunch':   'from-[#2D2010] to-[#1A1005]',
  'rooftop-party':   'from-[#10183D] to-[#05081A]',
  'bengali-feast':   'from-[#1A280A] to-[#0A1A05]',
};

const difficultyFilters = ['All', 'Effortless', 'Home Chef', 'Ambitious', 'Masterclass'];
const difficultyMap: Record<string, string> = {
  easy:   'Effortless',
  medium: 'Home Chef',
  hard:   'Ambitious',
  chef:   'Masterclass',
};

interface OccasionCardProps {
  occasion: (typeof OCCASIONS)[number];
  featured?: boolean;
  index: number;
}

function OccasionCard({ occasion, featured = false, index }: OccasionCardProps) {
  const imgSrc = OCCASION_IMAGES[occasion.id];
  const fallback = FALLBACK_GRADIENTS[occasion.id] ?? 'from-[#1A1A1A] to-[#0A0A0A]';
  const diffLabel = difficultyMap[occasion.difficulty];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: index * 0.07 }}
      className={`group relative overflow-hidden rounded-2xl cursor-pointer ${
        featured ? 'h-[540px] md:h-[600px]' : 'h-[340px]'
      }`}
    >
      <Link href={`/occasions/${occasion.id}`} className="absolute inset-0 z-20" />

      {/* Photo */}
      <div className="absolute inset-0">
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={occasion.name}
            fill
            sizes={featured ? '(max-width: 768px) 100vw, 66vw' : '(max-width: 768px) 100vw, 33vw'}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            priority={index < 2}
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${fallback}`} />
        )}
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/5 transition-opacity duration-300 group-hover:from-black/90" />

      {/* Top badges */}
      <div className="absolute top-5 left-5 right-5 flex items-center justify-between z-10">
        <span className="text-xs font-medium text-white/80 bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-1 rounded-full">
          {diffLabel}
        </span>
        {occasion.popularityScore > 90 && (
          <span className="flex items-center gap-1 bg-white text-[#1C1917] rounded-full px-2.5 py-1 text-xs font-semibold">
            <Flame className="w-3 h-3 text-red-500" />
            Popular
          </span>
        )}
      </div>

      {/* Bottom content */}
      <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
        <p className="text-white/50 text-xs italic mb-1">{occasion.tagline}</p>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3
              className={`text-white font-normal leading-tight mb-3 ${
                featured ? 'text-3xl md:text-4xl' : 'text-2xl'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
            >
              {occasion.name}
            </h3>
            <div className="flex items-center gap-4 text-white/50 text-xs">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {occasion.prepTime}m prep
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                {occasion.guestRange[0]}–{occasion.guestRange[1]} guests
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-[#D1E4C0] fill-[#D1E4C0]" />
                {(occasion.popularityScore / 10).toFixed(1)}
              </span>
            </div>
          </div>
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center transition-all duration-300 group-hover:bg-white group-hover:border-white">
            <ArrowRight className="w-4 h-4 text-white group-hover:text-[#1C1917] transition-colors" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function OccasionsPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = OCCASIONS.filter((o) => {
    const matchSearch =
      search === '' ||
      o.name.toLowerCase().includes(search.toLowerCase()) ||
      o.aestheticTags.some((t) => t.includes(search.toLowerCase()));
    const matchFilter = filter === 'All' || difficultyMap[o.difficulty] === filter;
    return matchSearch && matchFilter;
  });

  const isEditorial = filtered.length === OCCASIONS.length;

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />

      {/* Header */}
      <div className="pt-32 pb-14 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            {/* Label + title */}
            <div className="mb-10">
              <div className="divider mb-5" />
              <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">
                Occasion Library
              </p>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <h1
                  className="text-5xl md:text-7xl text-[#1C1917] leading-[0.92]"
                  style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                >
                  Every Occasion,
                  <br />
                  <span className="italic text-[#2D5016]">Perfected.</span>
                </h1>
                <p className="text-[#6B6560] text-base max-w-xs leading-relaxed md:text-right pb-2">
                  AI-curated meal plans and ambiance guidance for every hosting moment.
                </p>
              </div>
            </div>

            {/* Search + filters — minimal horizontal bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-6 border-t border-[#E8E5DF]">
              <div className="relative">
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#A39C96]" />
                <input
                  type="text"
                  placeholder="Search occasions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-6 pr-3 py-1.5 text-sm text-[#1C1917] placeholder-[#C8C2BB] bg-transparent border-b border-[#E8E5DF] focus:border-[#2D5016] outline-none transition-colors w-48"
                />
              </div>
              <div className="flex items-center gap-1 sm:ml-4">
                {difficultyFilters.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                      filter === f
                        ? 'bg-[#1C1917] text-white'
                        : 'text-[#A39C96] hover:text-[#6B6560]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Cards */}
      <div className="max-w-7xl mx-auto px-6 pb-24">
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-[#A39C96] text-lg">No occasions match your search.</p>
          </div>
        ) : isEditorial ? (
          /* ── Editorial bento layout (all 6 occasions) ── */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Row 1: Featured (2 cols) + tall side card */}
            <div className="md:col-span-2">
              <OccasionCard occasion={filtered[0]} featured index={0} />
            </div>
            <div className="flex flex-col gap-4">
              {filtered[1] && <OccasionCard occasion={filtered[1]} index={1} />}
              {filtered[2] && <OccasionCard occasion={filtered[2]} index={2} />}
            </div>
            {/* Row 2: Three equal cards */}
            {filtered.slice(3).map((o, i) => (
              <OccasionCard key={o.id} occasion={o} index={i + 3} />
            ))}
          </div>
        ) : (
          /* ── Standard grid for filtered results ── */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((o, i) => (
              <OccasionCard key={o.id} occasion={o} index={i} />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
