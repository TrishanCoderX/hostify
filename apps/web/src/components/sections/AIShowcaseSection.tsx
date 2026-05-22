'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Sparkles, ChevronRight, Brain, Clock, Users, Utensils, Music, Wine } from 'lucide-react';

const aiOutputs = [
  {
    label: 'Meal Plan',
    icon: Utensils,
    steps: [
      'Sear beef tenderloin 3 min each side on high heat',
      'Deglaze pan with red wine — let reduce 2 min',
      'Finish in oven at 180°C for 8 min',
      'Rest 5 min, slice, plate on truffle risotto bed',
    ],
    title: 'Truffle Risotto + Beef Tenderloin',
  },
  {
    label: 'Timeline',
    icon: Clock,
    steps: [
      'T-15: Start risotto base, soften shallots & garlic',
      'T-12: Sear beef tenderloin on all sides',
      'T-8: Add arborio rice, deglaze with white wine',
      'T-3: Plate risotto, rest beef, finish with truffle oil',
    ],
    title: 'T-15 Minute War Room',
  },
  {
    label: 'Ambiance',
    icon: Music,
    steps: [
      'Lighting: Warm amber candles, dimmer at 20%',
      'Playlist: Norah Jones, Diana Krall, Chet Baker',
      'Table: Linen cloth, single rose, bone china',
      'Fragrance: Sandalwood reed diffuser',
    ],
    title: 'Romantic Evening Setup',
  },
  {
    label: 'Pairings',
    icon: Wine,
    steps: [
      'Red: Barolo 2019 — pairs with the beef',
      'White: Aged Chardonnay — pairs with risotto',
      'Dessert: Dark chocolate fondant + vanilla gelato',
      'Digestif: Aged grappa or tawny port',
    ],
    title: 'Wine & Dessert Pairings',
  },
];

const userInputs = [
  { label: 'Guests',    value: '2',           icon: Users },
  { label: 'Time',      value: '45 min',       icon: Clock },
  { label: 'Budget',    value: '₹3,000',       icon: Sparkles },
  { label: 'Occasion',  value: 'Anniversary',  icon: Brain },
];

export function AIShowcaseSection() {
  const [activeTab, setActiveTab] = useState(0);
  const [ref, inView] = useInView({ threshold: 0.15, triggerOnce: true });

  return (
    <section ref={ref} className="relative py-28 bg-[#F5F3EF] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <div className="divider mx-auto mb-5" />
          <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">AI Hosting Intelligence</p>
          <h2
            className="text-5xl md:text-6xl text-[#1C1917] mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            Your Personal{' '}
            <span className="italic text-[#2D5016]">AI Hosting Concierge</span>
          </h2>
          <p className="text-[#6B6560] text-lg max-w-2xl mx-auto">
            Tell us your guests, time, and occasion. HOSTIFY orchestrates everything — from first sizzle to last bite.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Input panel */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="card p-8"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg bg-[#E8F0E0] flex items-center justify-center">
                <Brain className="w-4 h-4 text-[#2D5016]" />
              </div>
              <span className="text-[#1C1917] font-medium">Tell HOSTIFY about your event</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-7">
              {userInputs.map((input, i) => (
                <motion.div
                  key={input.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="bg-[#F5F3EF] border border-[#E8E5DF] rounded-xl p-4 hover:border-[#D1E4C0] transition-colors"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <input.icon className="w-3.5 h-3.5 text-[#A39C96]" />
                    <span className="text-xs text-[#A39C96]">{input.label}</span>
                  </div>
                  <span className="text-[#1C1917] font-semibold">{input.value}</span>
                </motion.div>
              ))}
            </div>

            <div className="mb-7">
              <p className="text-xs text-[#A39C96] mb-2.5">Dietary Restrictions</p>
              <div className="flex flex-wrap gap-2">
                {['None', 'Vegetarian', 'Gluten-Free', 'Nut-Free'].map((d) => (
                  <span
                    key={d}
                    className={`px-3 py-1 rounded-full text-xs border cursor-pointer transition-all ${
                      d === 'None'
                        ? 'bg-[#E8F0E0] border-[#D1E4C0] text-[#2D5016] font-medium'
                        : 'border-[#E8E5DF] text-[#A39C96] hover:border-[#D1E4C0]'
                    }`}
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary w-full justify-center py-3.5 rounded-xl text-base font-medium"
            >
              <Sparkles className="w-4 h-4" />
              Generate My Hosting Plan
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </motion.div>

          {/* Output panel */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.35 }}
          >
            <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
              {aiOutputs.map((output, i) => (
                <button
                  key={output.label}
                  onClick={() => setActiveTab(i)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                    activeTab === i
                      ? 'bg-[#2D5016] text-white shadow-green'
                      : 'bg-white border border-[#E8E5DF] text-[#6B6560] hover:border-[#D1E4C0]'
                  }`}
                >
                  <output.icon className="w-3.5 h-3.5" />
                  {output.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.25 }}
                className="card p-7"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-[#E8F0E0] flex items-center justify-center">
                    {(() => { const Icon = aiOutputs[activeTab].icon; return <Icon className="w-4 h-4 text-[#2D5016]" />; })()}
                  </div>
                  <span className="text-[#1C1917] font-medium">{aiOutputs[activeTab].title}</span>
                  <div className="ml-auto flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#4A7C2F] animate-pulse" />
                    <span className="text-xs text-[#A39C96]">AI Generated</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {aiOutputs[activeTab].steps.map((step, i) => (
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className="flex items-start gap-3"
                    >
                      <div className="w-5 h-5 rounded-full flex-shrink-0 bg-[#E8F0E0] text-[#2D5016] flex items-center justify-center text-xs font-semibold mt-0.5">
                        {i + 1}
                      </div>
                      <p className="text-[#6B6560] text-sm leading-relaxed">{step}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-7 pt-6 border-t border-[#E8E5DF]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#A39C96]">AI Confidence</span>
                    <span className="text-xs text-[#2D5016] font-semibold">97%</span>
                  </div>
                  <div className="h-1.5 bg-[#E8E5DF] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={inView ? { width: '97%' } : {}}
                      transition={{ duration: 1.5, delay: 0.5 }}
                      className="h-full rounded-full bg-[#2D5016]"
                    />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
