'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { TESTIMONIALS } from '@/lib/constants';

export function TestimonialsSection() {
  const [active, setActive] = useState(0);
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true });
  const next = () => setActive((a) => (a + 1) % TESTIMONIALS.length);
  const prev = () => setActive((a) => (a - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const t = TESTIMONIALS[active];

  return (
    <section ref={ref} className="relative py-28 bg-[#F5F3EF]">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <div className="divider mx-auto mb-5" />
          <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">Social Proof</p>
          <h2
            className="text-5xl md:text-6xl text-[#1C1917]"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            Hosts Who{' '}
            <span className="italic text-[#2D5016]">Changed Their Game</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mb-10"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -32 }}
              transition={{ duration: 0.35 }}
              className="card p-10"
            >
              <Quote className="w-10 h-10 text-[#D1E4C0] mb-6" />
              <div className="flex items-center gap-1 mb-6">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-[#4A7C2F] fill-[#4A7C2F]" />
                ))}
              </div>
              <p
                className="text-[#1C1917] text-xl md:text-2xl leading-relaxed mb-8"
                style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
              >
                "{t.text}"
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#2D5016] flex items-center justify-center text-white font-semibold text-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-[#1C1917]">{t.name}</p>
                    <p className="text-sm text-[#6B6560]">{t.role}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#A39C96] mb-0.5">Hosted</div>
                  <div className="text-sm text-[#2D5016] font-medium">{t.occasion}</div>
                  <div className="flex items-center gap-1 justify-end mt-1">
                    <Star className="w-3 h-3 text-[#4A7C2F] fill-[#4A7C2F]" />
                    <span className="text-xs text-[#4A7C2F] font-bold">{t.score}/100</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <button onClick={prev} className="w-10 h-10 rounded-full bg-white border border-[#E8E5DF] flex items-center justify-center text-[#6B6560] hover:border-[#D1E4C0] hover:text-[#2D5016] transition-all shadow-sm">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            {TESTIMONIALS.map((_, i) => (
              <button key={i} onClick={() => setActive(i)}
                className={`rounded-full transition-all duration-300 ${i === active ? 'w-8 h-2 bg-[#2D5016]' : 'w-2 h-2 bg-[#D1E4C0] hover:bg-[#4A7C2F]'}`}
              />
            ))}
          </div>
          <button onClick={next} className="w-10 h-10 rounded-full bg-white border border-[#E8E5DF] flex items-center justify-center text-[#6B6560] hover:border-[#D1E4C0] hover:text-[#2D5016] transition-all shadow-sm">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Mini cards */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3"
        >
          {TESTIMONIALS.map((t, i) => (
            <button key={i} onClick={() => setActive(i)}
              className={`text-left card p-4 transition-all duration-300 ${i === active ? 'border-[#2D5016]/30 bg-[#E8F0E0]' : 'hover:border-[#D1E4C0]'}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-[#2D5016] flex items-center justify-center text-white font-semibold text-xs">
                  {t.avatar}
                </div>
                <span className="text-xs font-medium text-[#1C1917] truncate">{t.name.split(' ')[0]}</span>
              </div>
              <div className="text-[#2D5016] text-xs font-bold">{t.score}/100</div>
              <div className="text-[#A39C96] text-xs truncate">{t.occasion}</div>
            </button>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
