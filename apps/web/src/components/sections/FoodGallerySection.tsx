'use client';

import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Star, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface Dish {
  name: string;
  cuisine: string;
  time: string;
  rating: number;
  emoji: string;
  bg: string;
  textAccent: string;
}

const row1: Dish[] = [
  { name: 'Truffle Carbonara',   cuisine: 'Italian',      time: '20 min', rating: 9.4, emoji: '🍝', bg: '#EDE8DF', textAccent: '#8B7355' },
  { name: 'Beef Tenderloin',     cuisine: 'French',       time: '35 min', rating: 9.7, emoji: '🥩', bg: '#EBE2E2', textAccent: '#8B5555' },
  { name: 'Burrata Caprese',     cuisine: 'Italian',      time: '10 min', rating: 8.9, emoji: '🫙', bg: '#E3EAE0', textAccent: '#4A7C2F' },
  { name: 'Miso Black Cod',      cuisine: 'Japanese',     time: '25 min', rating: 9.5, emoji: '🐟', bg: '#DDE8E8', textAccent: '#2D6B6B' },
  { name: 'Lobster Bisque',      cuisine: 'French',       time: '40 min', rating: 9.2, emoji: '🦞', bg: '#EDE2DF', textAccent: '#8B4A35' },
  { name: 'Chocolate Fondant',   cuisine: 'French',       time: '20 min', rating: 9.6, emoji: '🍫', bg: '#EAE0ED', textAccent: '#6B3A7C' },
];

const row2: Dish[] = [
  { name: 'Osso Buco Milanese',  cuisine: 'Italian',      time: '2 hrs',  rating: 9.8, emoji: '🍖', bg: '#EDEBE0', textAccent: '#7C6B2D' },
  { name: 'Korean BBQ Galbi',    cuisine: 'Korean',       time: '30 min', rating: 9.1, emoji: '🔥', bg: '#EDE5DC', textAccent: '#8B5E35' },
  { name: 'Pan-Seared Scallops', cuisine: 'French',       time: '15 min', rating: 9.3, emoji: '🐚', bg: '#E0E8ED', textAccent: '#2D5B7C' },
  { name: "Duck à l'Orange",     cuisine: 'French',       time: '45 min', rating: 9.5, emoji: '🦆', bg: '#E0E3ED', textAccent: '#353D7C' },
  { name: 'Shakshuka Royale',    cuisine: 'Middle Eastern', time: '20 min', rating: 8.8, emoji: '🍳', bg: '#EEE0DC', textAccent: '#7C3A2D' },
  { name: 'Tiramisu Classico',   cuisine: 'Italian',      time: '1 hr',   rating: 9.0, emoji: '☕', bg: '#EDE8E4', textAccent: '#6B4A2D' },
];

function DishCard({ dish }: { dish: Dish }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="w-[280px] h-[200px] rounded-2xl flex-shrink-0 overflow-hidden cursor-pointer relative"
      style={{ backgroundColor: dish.bg }}
    >
      {/* Large emoji backdrop */}
      <div
        className="absolute right-4 bottom-4 text-[80px] opacity-20 select-none leading-none"
        aria-hidden
      >
        {dish.emoji}
      </div>

      {/* Content */}
      <div className="relative z-10 p-5 h-full flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <span className="text-4xl">{dish.emoji}</span>
          <div
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
            style={{ backgroundColor: 'rgba(255,255,255,0.6)', color: dish.textAccent }}
          >
            <Star className="w-3 h-3 fill-current" />
            {dish.rating}
          </div>
        </div>

        <div>
          <h3
            className="text-[#1C1917] text-xl leading-tight mb-1"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 500 }}
          >
            {dish.name}
          </h3>
          <div className="flex items-center gap-3 text-xs" style={{ color: dish.textAccent }}>
            <span className="font-medium">{dish.cuisine}</span>
            <span className="opacity-50">·</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {dish.time}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function FoodGallerySection() {
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <section ref={ref} className="py-28 bg-[#FAFAF8] overflow-hidden">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
        className="max-w-3xl mx-auto px-6 text-center mb-16"
      >
        <div className="divider mx-auto mb-5" />
        <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">
          Curated for Excellence
        </p>
        <h2
          className="text-5xl md:text-6xl text-[#1C1917] mb-5"
          style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
        >
          Every Dish,{' '}
          <span className="italic text-[#2D5016]">Extraordinary</span>
        </h2>
        <p className="text-[#6B6560] text-lg">
          From intimate date nights to lavish feasts — HOSTIFY helps you cook like a professional, every time.
        </p>
      </motion.div>

      {/* Row 1 — moves left */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="overflow-hidden mb-5"
      >
        <motion.div
          className="flex gap-5 w-max"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
        >
          {[...row1, ...row1].map((dish, i) => (
            <DishCard key={i} dish={dish} />
          ))}
        </motion.div>
      </motion.div>

      {/* Row 2 — moves right */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="overflow-hidden"
      >
        <motion.div
          className="flex gap-5 w-max"
          animate={{ x: ['-50%', '0%'] }}
          transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
        >
          {[...row2, ...row2].map((dish, i) => (
            <DishCard key={i} dish={dish} />
          ))}
        </motion.div>
      </motion.div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="text-center mt-16"
      >
        <Link href="/command">
          <motion.button
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2.5 bg-[#2D5016] text-white font-medium px-8 py-4 rounded-full shadow-green hover:bg-[#3A6B1E] transition-all"
          >
            Plan Your Perfect Dinner
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </Link>
        <p className="text-[#A39C96] text-sm mt-4">No credit card · Free to start</p>
      </motion.div>
    </section>
  );
}
