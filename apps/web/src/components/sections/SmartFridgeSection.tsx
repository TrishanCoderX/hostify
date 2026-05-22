'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Camera, Scan, ChefHat, Sparkles, Clock, Star } from 'lucide-react';

const detectedIngredients = [
  { name: 'Eggs',        category: 'protein',  freshness: 'fresh' as const },
  { name: 'Heavy Cream', category: 'dairy',    freshness: 'fresh' as const },
  { name: 'Parmesan',    category: 'dairy',    freshness: 'good' as const },
  { name: 'Pancetta',    category: 'protein',  freshness: 'fresh' as const },
  { name: 'Pasta',       category: 'pantry',   freshness: 'good' as const },
  { name: 'Garlic',      category: 'produce',  freshness: 'good' as const },
  { name: 'Truffle Oil', category: 'pantry',   freshness: 'good' as const },
  { name: 'Lemon',       category: 'produce',  freshness: 'fresh' as const },
];

const mealSuggestions = [
  { name: 'Truffle Carbonara',    description: 'Elevated pasta carbonara with truffle finish — pure luxury in 20 min', time: 20, wowFactor: 9.4, cuisine: 'Italian',  difficulty: 'Medium' },
  { name: 'Egg Mimosa Tartine',   description: 'French-style open tartine with whipped egg yolk and lemon zest',       time: 15, wowFactor: 8.8, cuisine: 'French',   difficulty: 'Easy' },
  { name: 'Pancetta Frittata',    description: 'Italian baked frittata with crispy pancetta and herbs',                 time: 25, wowFactor: 8.2, cuisine: 'Italian',  difficulty: 'Easy' },
];

const catStyle: Record<string, string> = {
  protein: 'bg-red-50 border-red-200 text-red-700',
  dairy:   'bg-sky-50 border-sky-200 text-sky-700',
  pantry:  'bg-amber-50 border-amber-200 text-amber-700',
  produce: 'bg-[#E8F0E0] border-[#D1E4C0] text-[#2D5016]',
  spice:   'bg-orange-50 border-orange-200 text-orange-700',
};

const freshnessStyle = { fresh: 'bg-[#4A7C2F]', good: 'bg-amber-500', 'use-soon': 'bg-red-500' };

export function SmartFridgeSection() {
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true });

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => { setScanning(false); setScanned(true); }, 2000);
  };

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
          <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">Smart Fridge AI</p>
          <h2
            className="text-5xl md:text-6xl text-[#1C1917] mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            What's in Your{' '}
            <span className="italic text-[#2D5016]">Fridge Tonight?</span>
          </h2>
          <p className="text-[#6B6560] text-lg max-w-2xl mx-auto">
            Snap your fridge. HOSTIFY detects ingredients, finds gourmet combinations, and generates luxury meal ideas instantly.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Scanner */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="space-y-5"
          >
            <div className="card overflow-hidden">
              <div className="relative h-52 bg-[#E8F0E0] flex items-center justify-center">
                {!scanned && !scanning && (
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-2xl bg-white border border-[#D1E4C0] flex items-center justify-center mx-auto mb-4 shadow-sm">
                      <Camera className="w-8 h-8 text-[#2D5016]" />
                    </div>
                    <p className="text-[#6B6560] text-sm">Fridge image will appear here</p>
                  </div>
                )}
                {scanning && (
                  <div className="text-center">
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="w-16 h-16 rounded-2xl bg-white border border-[#D1E4C0] flex items-center justify-center mx-auto mb-4 shadow-sm"
                    >
                      <Scan className="w-8 h-8 text-[#2D5016]" />
                    </motion.div>
                    <p className="text-[#2D5016] text-sm font-medium">Scanning ingredients...</p>
                  </div>
                )}
                {scanned && (
                  <p className="text-[#2D5016] text-sm font-medium flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    8 ingredients detected
                  </p>
                )}
              </div>
              <div className="p-5">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleScan}
                  disabled={scanning}
                  className="btn-primary w-full justify-center rounded-xl py-3.5 disabled:opacity-50"
                >
                  <Camera className="w-4 h-4" />
                  {scanning ? 'Scanning...' : scanned ? 'Scan Again' : 'Scan My Fridge'}
                </motion.button>
              </div>
            </div>

            <AnimatePresence>
              {scanned && (
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
                  <h4 className="text-[#1C1917] font-semibold text-sm mb-4 flex items-center gap-2">
                    <Scan className="w-4 h-4 text-[#2D5016]" />
                    Detected Ingredients
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {detectedIngredients.map((item, i) => (
                      <motion.div
                        key={item.name}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border ${catStyle[item.category]}`}
                      >
                        <div className={`w-1.5 h-1.5 rounded-full ${freshnessStyle[item.freshness]}`} />
                        {item.name}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Suggestions */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="space-y-4"
          >
            {scanned ? (
              <>
                <h4 className="text-[#1C1917] font-semibold flex items-center gap-2">
                  <ChefHat className="w-4 h-4 text-[#2D5016]" />
                  AI-Generated Gourmet Ideas
                </h4>
                {mealSuggestions.map((meal, i) => (
                  <motion.div
                    key={meal.name}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.1 }}
                    className="card card-hover p-5 cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h5
                          className="font-semibold text-[#1C1917] group-hover:text-[#2D5016] transition-colors"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        >{meal.name}</h5>
                        <span className="text-xs text-[#A39C96]">{meal.cuisine} · {meal.difficulty}</span>
                      </div>
                      <div className="flex items-center gap-1 bg-[#E8F0E0] border border-[#D1E4C0] rounded-full px-2.5 py-1">
                        <Star className="w-3 h-3 text-[#4A7C2F] fill-[#4A7C2F]" />
                        <span className="text-xs text-[#2D5016] font-bold">{meal.wowFactor}</span>
                      </div>
                    </div>
                    <p className="text-[#6B6560] text-sm mb-3">{meal.description}</p>
                    <div className="flex items-center gap-1.5 text-[#A39C96]">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-xs">{meal.time} min prep</span>
                    </div>
                  </motion.div>
                ))}
              </>
            ) : (
              <div className="h-full flex items-center justify-center py-16">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-2xl bg-[#E8F0E0] border border-[#D1E4C0] flex items-center justify-center mx-auto mb-4">
                    <ChefHat className="w-8 h-8 text-[#D1E4C0]" />
                  </div>
                  <p className="text-[#A39C96] text-sm">Scan your fridge to discover<br />gourmet meal possibilities</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
