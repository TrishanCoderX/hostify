'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Scan, ChefHat, Sparkles, Clock, Star, Upload, ArrowRight, RefreshCw } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useIngredientScan } from '@/hooks/useIngredientScan';

type Phase = 'upload' | 'scanning' | 'result';

const detected = [
  { name: 'Eggs',       freshness: 'fresh',    category: 'protein' },
  { name: 'Heavy Cream',freshness: 'fresh',    category: 'dairy'   },
  { name: 'Parmesan',   freshness: 'good',     category: 'dairy'   },
  { name: 'Pancetta',   freshness: 'fresh',    category: 'protein' },
  { name: 'Spaghetti',  freshness: 'good',     category: 'pantry'  },
  { name: 'Garlic',     freshness: 'good',     category: 'produce' },
  { name: 'Truffle Oil',freshness: 'good',     category: 'pantry'  },
  { name: 'Lemon × 2', freshness: 'fresh',    category: 'produce' },
  { name: 'Butter',     freshness: 'good',     category: 'dairy'   },
  { name: 'Sage',       freshness: 'use-soon', category: 'produce' },
];

const suggestions = [
  { name: 'Truffle Carbonara',       time: 20, wowFactor: 9.4, cuisine: 'Italian', difficulty: 'Medium', emoji: '🍝', desc: 'Creamy carbonara elevated with truffle oil finish — restaurant-quality in 20 minutes.' },
  { name: 'Brown Butter Sage Pasta', time: 15, wowFactor: 8.6, cuisine: 'Italian', difficulty: 'Easy',   emoji: '🧈', desc: 'Classic Italian brown butter and crispy sage — quick, elegant, unforgettable.' },
  { name: 'Pancetta Frittata',       time: 25, wowFactor: 8.2, cuisine: 'Italian', difficulty: 'Easy',   emoji: '🥚', desc: 'Baked frittata with crispy pancetta and parmesan — perfect for brunch or a light dinner.' },
  { name: 'Lemon Cream Pasta',       time: 18, wowFactor: 8.9, cuisine: 'Italian', difficulty: 'Easy',   emoji: '🍋', desc: 'Bright, luxurious lemon cream pasta — simple ingredients, sophisticated result.' },
];

const catStyle: Record<string, string> = {
  protein: 'bg-red-50 border-red-200 text-red-700',
  dairy:   'bg-sky-50 border-sky-200 text-sky-700',
  pantry:  'bg-amber-50 border-amber-200 text-amber-700',
  produce: 'bg-[#E8F0E0] border-[#D1E4C0] text-[#2D5016]',
};

const freshnessColor: Record<string, string> = {
  fresh:    'bg-[#4A7C2F]',
  good:     'bg-amber-500',
  'use-soon': 'bg-red-500',
};

export default function FridgePage() {
  const [phase, setPhase] = useState<Phase>('upload');
  const { scanImage, scan, reset } = useIngredientScan();

  const startScan = async (file?: File) => {
    setPhase('scanning');
    if (file) {
      await scanImage(file);
    } else {
      await new Promise((r) => setTimeout(r, 2500));
    }
    setPhase('result');
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) startScan(file);
  };

  const handleReset = () => {
    reset();
    setPhase('upload');
  };

  const displayDetected = scan
    ? scan.detectedIngredients.map((i) => ({ name: i.name, freshness: i.freshnessEstimate ?? 'good', category: i.category }))
    : detected;

  const displaySuggestions = scan
    ? scan.gourmetCombinations.map((g) => ({
        name: g.name, time: g.prepTime, wowFactor: g.wowFactor, cuisine: g.cuisineType,
        difficulty: g.difficulty, emoji: '🍽️', desc: g.description,
      }))
    : suggestions;

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />

      {/* Hero */}
      <div className="pt-28 pb-12 text-center bg-[#F5F3EF]">
        <div className="max-w-3xl mx-auto px-6">
          <div className="inline-flex items-center gap-2 bg-[#E8F0E0] border border-[#D1E4C0] rounded-full px-4 py-2 mb-6">
            <Scan className="w-3.5 h-3.5 text-[#2D5016]" />
            <span className="text-xs font-medium tracking-widest text-[#2D5016] uppercase">Smart Fridge AI</span>
          </div>
          <h1
            className="text-5xl md:text-7xl text-[#1C1917] mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            What's in Your <span className="italic text-[#2D5016]">Fridge?</span>
          </h1>
          <p className="text-[#6B6560] text-lg">
            Snap your fridge. AI detects ingredients and generates gourmet hosting ideas in seconds.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-24 pt-12">
        <AnimatePresence mode="wait">

          {/* Upload */}
          {phase === 'upload' && (
            <motion.div key="upload" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="border-2 border-dashed border-[#D1E4C0] bg-white hover:border-[#2D5016]/30 hover:bg-[#E8F0E0]/20 rounded-3xl p-16 text-center transition-all duration-300">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="w-24 h-24 rounded-3xl bg-[#E8F0E0] border border-[#D1E4C0] flex items-center justify-center mx-auto mb-8"
                >
                  <Camera className="w-10 h-10 text-[#2D5016]" />
                </motion.div>
                <h3
                  className="text-[#1C1917] text-2xl mb-3"
                  style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
                >
                  Take a Fridge Photo
                </h3>
                <p className="text-[#6B6560] text-sm mb-8 max-w-sm mx-auto leading-relaxed">
                  Open your fridge or pantry, take a clear photo, and HOSTIFY AI detects every ingredient instantly.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileInput} />
                    <motion.span
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="btn-primary rounded-full px-8 py-4 inline-flex"
                    >
                      <Upload className="w-4 h-4" />
                      Upload Fridge Photo
                    </motion.span>
                  </label>
                  <button
                    onClick={() => startScan()}
                    className="flex items-center gap-2 bg-white border border-[#E8E5DF] text-[#6B6560] hover:text-[#2D5016] hover:border-[#D1E4C0] px-8 py-4 rounded-full text-sm transition-all"
                  >
                    Try with Demo Photo
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Scanning */}
          {phase === 'scanning' && (
            <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32">
              <div className="relative mb-8">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="w-20 h-20 rounded-full border-2 border-[#D1E4C0] border-t-[#2D5016]"
                />
                <Scan className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 text-[#2D5016]" />
              </div>
              <h3
                className="text-[#1C1917] text-2xl mb-2"
                style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
              >
                Scanning Your Fridge
              </h3>
              <p className="text-[#6B6560] text-sm text-center max-w-sm mb-8">
                Computer vision is identifying ingredients and checking freshness indicators...
              </p>
              <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 1.4, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                    className="w-2 h-2 rounded-full bg-[#2D5016]"
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* Result */}
          {phase === 'result' && (
            <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">

              {/* Detected ingredients */}
              <div className="card p-7">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-[#1C1917] font-semibold flex items-center gap-2">
                    <Scan className="w-4 h-4 text-[#2D5016]" />
                    {displayDetected.length} Ingredients Detected
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-[#4A7C2F]" />
                    <span className="text-xs text-[#4A7C2F] font-medium">Scan Complete</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {displayDetected.map((item, i) => (
                    <motion.div
                      key={item.name}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border ${catStyle[item.category] ?? 'bg-[#F5F3EF] border-[#E8E5DF] text-[#6B6560]'}`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${freshnessColor[item.freshness]}`} />
                      {item.name}
                    </motion.div>
                  ))}
                </div>
                <div className="flex items-center gap-5 mt-4 pt-4 border-t border-[#E8E5DF] text-xs text-[#A39C96]">
                  <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#4A7C2F] inline-block" /> Fresh</span>
                  <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" /> Good</span>
                  <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" /> Use Soon</span>
                </div>
              </div>

              {/* Meal suggestions */}
              <div>
                <h3 className="text-[#1C1917] font-semibold mb-5 flex items-center gap-2">
                  <ChefHat className="w-4 h-4 text-[#2D5016]" />
                  AI-Generated Gourmet Ideas
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {displaySuggestions.map((meal, i) => (
                    <motion.div
                      key={meal.name}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.08 }}
                      className="card card-hover p-6 cursor-pointer group"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{meal.emoji}</span>
                          <div>
                            <h4
                              className="font-semibold text-[#1C1917] group-hover:text-[#2D5016] transition-colors"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              {meal.name}
                            </h4>
                            <span className="text-xs text-[#A39C96]">{meal.cuisine} · {meal.difficulty}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-[#E8F0E0] border border-[#D1E4C0] rounded-full px-2.5 py-1 flex-shrink-0">
                          <Star className="w-3 h-3 text-[#4A7C2F] fill-[#4A7C2F]" />
                          <span className="text-xs text-[#2D5016] font-bold">{meal.wowFactor}</span>
                        </div>
                      </div>
                      <p className="text-[#6B6560] text-sm mb-4 leading-relaxed">{meal.desc}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[#A39C96] text-xs">
                          <Clock className="w-3.5 h-3.5" />
                          {meal.time} min
                        </div>
                        <div className="flex items-center gap-1 text-[#2D5016] text-xs font-medium">
                          Start Cooking
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleReset}
                  className="flex items-center gap-2 bg-white border border-[#E8E5DF] text-[#6B6560] font-medium px-6 py-4 rounded-2xl hover:border-[#D1E4C0] transition-all"
                >
                  <RefreshCw className="w-4 h-4" />
                  Scan Again
                </motion.button>
                <motion.a
                  href="/command"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 btn-primary justify-center py-4 rounded-2xl"
                >
                  <Sparkles className="w-4 h-4" />
                  Plan Full Hosting Event
                </motion.a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Footer />
    </div>
  );
}
