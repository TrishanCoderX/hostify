'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Camera, Sparkles, CheckCircle, Star } from 'lucide-react';

const scores = [
  { label: 'Composition',     score: 91 },
  { label: 'Symmetry',        score: 87 },
  { label: 'Garnish',         score: 94 },
  { label: 'Sauce Balance',   score: 78 },
  { label: 'Restaurant Style',score: 89 },
];

const improvements = [
  { aspect: 'Sauce placement',   suggestion: 'Add a swoosh of jus along the left rim for visual flow' },
  { aspect: 'Height variation',  suggestion: 'Stack the beef slice slightly higher to create depth' },
  { aspect: 'Microgreen scatter',suggestion: "Place 3 microgreens at the 11 o'clock position" },
];

export function PlatingSection() {
  const [analyzed, setAnalyzed] = useState(false);
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <section ref={ref} className="relative py-28 bg-[#F5F3EF]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <div className="divider mx-auto mb-5" />
          <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">AI Vision</p>
          <h2
            className="text-5xl md:text-6xl text-[#1C1917] mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            AI Plating{' '}
            <span className="italic text-[#2D5016]">Analyzer</span>
          </h2>
          <p className="text-[#6B6560] text-lg max-w-2xl mx-auto">
            Upload your plated dish. HOSTIFY's computer vision scores your presentation and gives Michelin-level feedback in seconds.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Upload panel */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div
              className="card border-2 border-dashed border-[#D1E4C0] rounded-3xl p-12 text-center cursor-pointer hover:border-[#2D5016]/40 hover:bg-[#E8F0E0]/30 transition-all duration-300"
              onClick={() => setAnalyzed(true)}
            >
              <motion.div
                whileHover={{ scale: 1.08 }}
                className="w-20 h-20 rounded-2xl bg-[#E8F0E0] border border-[#D1E4C0] flex items-center justify-center mx-auto mb-6"
              >
                <Camera className="w-8 h-8 text-[#2D5016]" />
              </motion.div>
              <h3 className="text-[#1C1917] font-semibold text-lg mb-2">Upload Your Dish</h3>
              <p className="text-[#6B6560] text-sm mb-6">JPG, PNG or HEIC. AI analyzes composition, garnish & plating style.</p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary mx-auto rounded-full px-6"
                onClick={(e) => { e.stopPropagation(); setAnalyzed(true); }}
              >
                {analyzed ? 'Analyze Again' : 'Analyze My Plate'}
              </motion.button>
            </div>

            <AnimatePresence>
              {analyzed && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 space-y-3"
                >
                  <h4 className="text-[#6B6560] text-sm font-medium">AI Improvements</h4>
                  {improvements.map((item, i) => (
                    <motion.div
                      key={item.aspect}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-3 card p-4"
                    >
                      <Sparkles className="w-4 h-4 text-[#2D5016] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-[#2D5016] font-medium mb-1">{item.aspect}</p>
                        <p className="text-xs text-[#6B6560]">{item.suggestion}</p>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Score panel */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="space-y-5"
          >
            <AnimatePresence mode="wait">
              {analyzed ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-[#E8F0E0] border border-[#D1E4C0] rounded-3xl p-8 text-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <Star className="w-8 h-8 text-[#2D5016] fill-[#2D5016]" />
                  </div>
                  <div
                    className="text-7xl text-[#2D5016] mb-2"
                    style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                  >
                    88
                  </div>
                  <div className="text-[#1C1917] font-semibold mb-1">Restaurant Grade</div>
                  <div className="text-[#6B6560] text-sm">Top 15% of HOSTIFY submissions</div>
                </motion.div>
              ) : (
                <div className="card rounded-3xl p-8 text-center">
                  <div className="text-[#A39C96] text-sm">Upload a dish to see your plating score</div>
                </div>
              )}
            </AnimatePresence>

            <div className="card p-6 space-y-4">
              <h4 className="text-[#1C1917] font-semibold text-sm">Score Breakdown</h4>
              {scores.map((item, i) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-[#6B6560]">{item.label}</span>
                    <span className="text-xs font-bold text-[#2D5016]">{analyzed ? item.score : '—'}</span>
                  </div>
                  <div className="h-1.5 bg-[#E8E5DF] rounded-full overflow-hidden">
                    <motion.div
                      animate={{ width: analyzed ? `${item.score}%` : '0%' }}
                      transition={{ duration: 1, delay: analyzed ? i * 0.1 : 0 }}
                      className="h-full bg-[#2D5016] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>

            {analyzed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-[#4A7C2F] text-sm"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Analysis complete — 3 improvements identified</span>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
