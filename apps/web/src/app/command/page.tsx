'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Users, Clock, ChefHat, Music, Wine,
  ArrowRight, Sparkles, Zap, Check, RefreshCw,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { useEventsStore } from '@/store/events.store';
import type { AIHostingPlan } from '@hostify/types';
import { toast } from 'sonner';

type Step = 'setup' | 'preferences' | 'generating' | 'result';

interface EventConfig {
  occasion: string;
  guestCount: number;
  timeAvailable: number;
  budget: number;
  cuisineType: string;
  dietaryRestrictions: string[];
  appliances: string[];
  ambianceStyle: string;
}

const occasionOptions = [
  { id: 'romantic-dinner',   label: 'Romantic Date Night', img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=120&q=80' },
  { id: 'friends-gathering', label: 'Friends Gathering',   img: 'https://images.unsplash.com/photo-1529543544282-ea669407fca3?auto=format&fit=crop&w=120&q=80' },
  { id: 'family-feast',      label: 'Family Feast',        img: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=120&q=80' },
  { id: 'cocktail-party',    label: 'Cocktail Party',      img: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=120&q=80' },
  { id: 'business-dinner',   label: 'Business Dinner',     img: 'https://images.unsplash.com/photo-1559329007-40df8a9345d8?auto=format&fit=crop&w=120&q=80' },
  { id: 'rooftop-night',     label: 'Rooftop Night',       img: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=120&q=80' },
];

const cuisineOptions = [
  { id: 'italian',       label: 'Italian',       emoji: '🇮🇹' },
  { id: 'japanese',      label: 'Japanese',      emoji: '🇯🇵' },
  { id: 'french',        label: 'French',        emoji: '🇫🇷' },
  { id: 'korean',        label: 'Korean',        emoji: '🇰🇷' },
  { id: 'mediterranean', label: 'Mediterranean', emoji: '🫒' },
  { id: 'indian',        label: 'Indian',        emoji: '🇮🇳' },
];

const dietaryOptions = ['None', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Nut-Free', 'Halal'];
const applianceOptions = ['Oven', 'Stovetop', 'Air Fryer', 'Instant Pot', 'Grill', 'Blender'];

const ambianceOptions = [
  { id: 'romantic',    label: 'Romantic',    desc: 'Candlelight & jazz',   icon: '🕯️' },
  { id: 'vibrant',     label: 'Vibrant',     desc: 'Neon & energy',        icon: '⚡' },
  { id: 'minimal',     label: 'Minimal',     desc: 'Clean & modern',       icon: '◻️' },
  { id: 'traditional', label: 'Traditional', desc: 'Warm & classic',       icon: '🏡' },
];

const mockResult = {
  summary: 'A stunning 3-course Italian experience for 2. Truffle risotto, pan-seared beef tenderloin, and chocolate fondant — all within 45 minutes.',
  confidence: 97,
  courses: [
    { type: 'Appetizer', name: 'Burrata with Heirloom Tomatoes',    time: '5 min',  emoji: '🍅' },
    { type: 'Main',      name: 'Truffle Risotto + Beef Tenderloin', time: '25 min', emoji: '🥩' },
    { type: 'Dessert',   name: 'Chocolate Fondant',                 time: '12 min', emoji: '🍫' },
  ],
  workflow: [
    { time: 'T-45', action: 'Prep mise en place, temper beef',                category: 'prep'  },
    { time: 'T-40', action: 'Start risotto base — shallots & garlic in butter', category: 'cook' },
    { time: 'T-30', action: 'Sear beef 3 min/side on cast iron',              category: 'cook'  },
    { time: 'T-25', action: 'Add arborio, deglaze with white wine',           category: 'cook'  },
    { time: 'T-15', action: 'Ladle warm stock, stir continuously',            category: 'cook'  },
    { time: 'T-10', action: 'Beef in oven at 180°C, prepare fondant batter',  category: 'cook'  },
    { time: 'T-5',  action: 'Fold truffle & parmesan into risotto, rest beef',category: 'cook'  },
    { time: 'T-0',  action: 'Plate & garnish — warm plates first!',           category: 'plate' },
  ],
  ambiance: {
    lighting:   'Warm amber at 15%, candles on table',
    playlist:   'Miles Davis, Norah Jones, Diana Krall',
    tableSetup: 'Linen tablecloth, rose centerpiece, crystal wine glasses',
    fragrance:  'Sandalwood diffuser in room corner',
  },
  drinks: ['Barolo 2019 — pairs with beef', 'Pinot Grigio — pairs with risotto'],
};

const categoryStyle: Record<string, string> = {
  prep:    'bg-amber-50 border-amber-200 text-amber-700',
  cook:    'bg-red-50 border-red-200 text-red-700',
  plate:   'bg-purple-50 border-purple-200 text-purple-700',
  serve:   'bg-[#E8F0E0] border-[#D1E4C0] text-[#2D5016]',
  ambiance:'bg-sky-50 border-sky-200 text-sky-700',
  setup:   'bg-[#F5F3EF] border-[#E8E5DF] text-[#6B6560]',
};

const steps = ['setup', 'preferences', 'result'];

/* ── 3D card transition variants ── */
const cardVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    rotateY: dir * -18,
    scale: 0.94,
    z: -80,
  }),
  center: {
    opacity: 1,
    rotateY: 0,
    scale: 1,
    z: 0,
    transition: { duration: 0.55, type: 'spring' as const, stiffness: 160, damping: 22 },
  },
  exit: (dir: number) => ({
    opacity: 0,
    rotateY: dir * 18,
    scale: 0.94,
    z: -80,
    transition: { duration: 0.35 },
  }),
};

/* ── AI Orb ── */
function AIOrb() {
  return (
    <div className="relative flex items-center justify-center w-44 h-44">
      {/* Outermost pulse ring */}
      <motion.div
        className="absolute inset-0 rounded-full border border-[#2D5016]/15"
        animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Slow outer ring */}
      <motion.div
        className="absolute inset-3 rounded-full"
        style={{ border: '1.5px solid transparent', borderTopColor: '#2D5016', borderRightColor: '#4A7C2F44' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
      />
      {/* Faster inner ring */}
      <motion.div
        className="absolute inset-8 rounded-full"
        style={{ border: '1px solid transparent', borderBottomColor: '#4A7C2F', borderLeftColor: '#2D501633' }}
        animate={{ rotate: -360 }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
      />
      {/* Diagonal ring */}
      <motion.div
        className="absolute inset-5 rounded-full opacity-40"
        style={{ border: '1px solid #D1E4C0', transform: 'rotateX(70deg)' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
      />
      {/* Core orb */}
      <motion.div
        className="relative w-16 h-16 rounded-full flex items-center justify-center"
        style={{ background: 'radial-gradient(circle at 35% 35%, #4A7C2F, #1A3009)' }}
        animate={{ boxShadow: ['0 0 20px #2D501640', '0 0 40px #2D501680', '0 0 20px #2D501640'] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          <Sparkles className="w-7 h-7 text-[#D1E4C0]" />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function CommandPage() {
  const [step, setStep] = useState<Step>('setup');
  const [dir, setDir] = useState(1);
  const [config, setConfig] = useState<EventConfig>({
    occasion: 'romantic-dinner',
    guestCount: 2,
    timeAvailable: 45,
    budget: 3000,
    cuisineType: 'italian',
    dietaryRestrictions: [],
    appliances: ['Oven', 'Stovetop'],
    ambianceStyle: 'romantic',
  });
  const [plan, setPlan] = useState<AIHostingPlan | null>(null);
  const { generatePlan, setEventConfig, savePlan } = useEventsStore();

  function goTo(next: Step, direction = 1) {
    setDir(direction);
    setStep(next);
  }

  const handleGenerate = async () => {
    goTo('generating', 1);
    const params = {
      occasion: config.occasion,
      guestCount: config.guestCount,
      timeAvailable: config.timeAvailable,
      budget: config.budget,
      cuisineType: config.cuisineType,
      dietaryRestrictions: config.dietaryRestrictions,
      appliances: config.appliances,
      ambianceStyle: config.ambianceStyle,
    };
    setEventConfig(config);
    try {
      const result = await generatePlan(params);
      setPlan(result);
      goTo('result', 1);
      // Save to backend in the background — non-blocking, best-effort
      savePlan(params, result);
    } catch {
      toast.error('Failed to generate plan. Please try again.');
      goTo('preferences', -1);
    }
  };

  const result = plan ?? mockResult;
  const activeStepIdx = steps.indexOf(step === 'generating' ? 'preferences' : step);

  return (
    <div
      className="min-h-screen bg-[#FAFAF8] relative"
      style={{
        backgroundImage: `radial-gradient(circle, #2D501608 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
      }}
    >
      <Navbar />

      {/* ── Page Header ── */}
      <div className="max-w-4xl mx-auto px-6 pt-28 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 bg-[#1C1917] text-[#D1E4C0] rounded-full px-5 py-2 mb-7 text-xs font-medium tracking-widest uppercase">
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-[#4A7C2F]"
            />
            AI Hosting Command Center
          </div>
          <h1
            className="text-5xl md:text-[5.5rem] leading-[0.9] text-[#1C1917] mb-5"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
          >
            Design Your{' '}
            <span className="italic text-[#2D5016]">Perfect Evening</span>
          </h1>
          <p className="text-[#6B6560] text-lg max-w-lg mx-auto">
            Tell your AI concierge about the event. It handles the rest.
          </p>
        </motion.div>

        {/* ── Step indicator ── */}
        {step !== 'generating' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-center gap-0 mt-10"
          >
            {['Event Setup', 'Preferences', 'Your Plan'].map((label, i) => (
              <div key={label} className="flex items-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                    i < activeStepIdx
                      ? 'bg-[#2D5016] text-white'
                      : i === activeStepIdx
                        ? 'bg-[#1C1917] text-white ring-4 ring-[#2D5016]/20'
                        : 'bg-white border border-[#E8E5DF] text-[#C8C2BB]'
                  }`}>
                    {i < activeStepIdx ? <Check className="w-4 h-4" /> : i + 1}
                  </div>
                  <span className={`text-[10px] font-medium tracking-wide whitespace-nowrap ${
                    i === activeStepIdx ? 'text-[#1C1917]' : 'text-[#C8C2BB]'
                  }`}>{label}</span>
                </div>
                {i < 2 && (
                  <div className="w-20 md:w-28 h-px mx-2 mb-4 relative overflow-hidden bg-[#E8E5DF]">
                    <motion.div
                      className="h-full bg-[#2D5016]"
                      initial={{ width: '0%' }}
                      animate={{ width: i < activeStepIdx ? '100%' : '0%' }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* ── Step content ── */}
      <div className="max-w-4xl mx-auto px-6 pb-24" style={{ perspective: '1200px' }}>
        <AnimatePresence mode="wait" custom={dir}>

          {/* ━━ Step 1: Setup ━━ */}
          {step === 'setup' && (
            <motion.div
              key="setup"
              custom={dir}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
              style={{ transformPerspective: 1200 }}
              className="space-y-5"
            >
              {/* Occasion */}
              <div className="bg-white/80 backdrop-blur-sm border border-[#E8E5DF] rounded-2xl p-7">
                <p className="text-[10px] font-semibold tracking-[0.15em] text-[#A39C96] uppercase mb-5">
                  What's the occasion?
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {occasionOptions.map((o, i) => (
                    <motion.button
                      key={o.id}
                      whileHover={{ y: -3, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      onClick={() => setConfig({ ...config, occasion: o.id })}
                      style={{ transformPerspective: 600 }}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                        config.occasion === o.id
                          ? 'border-[#2D5016]/40 bg-[#E8F0E0] text-[#1C1917]'
                          : 'border-[#E8E5DF] text-[#6B6560] hover:border-[#D1E4C0] bg-white'
                      }`}
                    >
                      {/* Floating image thumbnail */}
                      <motion.div
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 2.8 + occasionOptions.indexOf(o) * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                        className="relative w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 shadow-sm"
                      >
                        <Image
                          src={o.img}
                          alt={o.label}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                        {config.occasion === o.id && (
                          <div className="absolute inset-0 bg-[#2D5016]/30 rounded-xl" />
                        )}
                      </motion.div>
                      <span className="text-sm font-medium leading-tight">{o.label}</span>
                      {config.occasion === o.id && (
                        <motion.div
                          layoutId="occasion-check"
                          className="ml-auto w-4 h-4 rounded-full bg-[#2D5016] flex items-center justify-center"
                          initial={false}
                        >
                          <Check className="w-2.5 h-2.5 text-white" />
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Guest count + Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="bg-white/80 backdrop-blur-sm border border-[#E8E5DF] rounded-2xl p-7">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-[#A39C96] uppercase mb-5">
                    Guest Count
                  </p>
                  <div className="flex items-center gap-4">
                    <motion.button
                      whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => setConfig({ ...config, guestCount: Math.max(1, config.guestCount - 1) })}
                      className="w-11 h-11 rounded-full bg-[#F5F3EF] border border-[#E8E5DF] text-[#6B6560] hover:border-[#2D5016]/40 hover:text-[#2D5016] text-xl flex items-center justify-center transition-colors"
                    >
                      −
                    </motion.button>
                    <div className="flex-1 text-center">
                      <motion.span
                        key={config.guestCount}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl text-[#1C1917] block"
                        style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                      >
                        {config.guestCount}
                      </motion.span>
                      <span className="text-[#A39C96] text-xs tracking-widest uppercase">guests</span>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => setConfig({ ...config, guestCount: Math.min(20, config.guestCount + 1) })}
                      className="w-11 h-11 rounded-full bg-[#F5F3EF] border border-[#E8E5DF] text-[#6B6560] hover:border-[#2D5016]/40 hover:text-[#2D5016] text-xl flex items-center justify-center transition-colors"
                    >
                      +
                    </motion.button>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-sm border border-[#E8E5DF] rounded-2xl p-7">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-[#A39C96] uppercase mb-5">
                    Time Available
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {[15, 30, 45, 60].map((t) => (
                      <motion.button
                        key={t}
                        whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setConfig({ ...config, timeAvailable: t })}
                        className={`py-3 rounded-xl text-sm font-semibold border transition-colors ${
                          config.timeAvailable === t
                            ? 'border-[#2D5016]/40 bg-[#2D5016] text-white'
                            : 'border-[#E8E5DF] text-[#A39C96] hover:border-[#D1E4C0] bg-white'
                        }`}
                      >
                        {t}m
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Budget */}
              <div className="bg-white/80 backdrop-blur-sm border border-[#E8E5DF] rounded-2xl p-7">
                <div className="flex items-center justify-between mb-5">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-[#A39C96] uppercase">Budget</p>
                  <motion.span
                    key={config.budget}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-2xl text-[#2D5016]"
                    style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
                  >
                    ₹{config.budget.toLocaleString('en-IN')}
                  </motion.span>
                </div>
                <input
                  type="range" min={500} max={10000} step={500}
                  value={config.budget}
                  onChange={(e) => setConfig({ ...config, budget: Number(e.target.value) })}
                  className="w-full accent-[#2D5016] h-1"
                />
                <div className="flex justify-between text-xs text-[#C8C2BB] mt-2">
                  <span>₹500</span><span>₹10,000</span>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => goTo('preferences', 1)}
                  className="flex items-center gap-2.5 bg-[#1C1917] text-white font-medium px-8 py-4 rounded-full shadow-lg hover:bg-[#2D5016] transition-colors"
                >
                  Preferences
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* ━━ Step 2: Preferences ━━ */}
          {step === 'preferences' && (
            <motion.div
              key="preferences"
              custom={dir}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
              style={{ transformPerspective: 1200 }}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Cuisine */}
                <div className="bg-white/80 backdrop-blur-sm border border-[#E8E5DF] rounded-2xl p-6">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-[#A39C96] uppercase mb-4 flex items-center gap-2">
                    <ChefHat className="w-3.5 h-3.5" /> Cuisine Style
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {cuisineOptions.map((c) => (
                      <motion.button
                        key={c.id}
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setConfig({ ...config, cuisineType: c.id })}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm transition-colors ${
                          config.cuisineType === c.id
                            ? 'border-[#2D5016]/40 bg-[#E8F0E0] text-[#1C1917]'
                            : 'border-[#E8E5DF] text-[#6B6560] hover:border-[#D1E4C0] bg-white'
                        }`}
                      >
                        <span className="text-lg">{c.emoji}</span>
                        <span className="font-medium">{c.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Ambiance */}
                <div className="bg-white/80 backdrop-blur-sm border border-[#E8E5DF] rounded-2xl p-6">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-[#A39C96] uppercase mb-4 flex items-center gap-2">
                    <Music className="w-3.5 h-3.5" /> Ambiance Style
                  </p>
                  <div className="space-y-2">
                    {ambianceOptions.map((a) => (
                      <motion.button
                        key={a.id}
                        whileHover={{ x: 3 }}
                        onClick={() => setConfig({ ...config, ambianceStyle: a.id })}
                        className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
                          config.ambianceStyle === a.id
                            ? 'border-[#2D5016]/40 bg-[#E8F0E0]'
                            : 'border-[#E8E5DF] hover:border-[#D1E4C0] bg-white'
                        }`}
                      >
                        <span className="text-lg">{a.icon}</span>
                        <div className="flex-1">
                          <span className={`text-sm font-medium block ${config.ambianceStyle === a.id ? 'text-[#1C1917]' : 'text-[#6B6560]'}`}>
                            {a.label}
                          </span>
                          <span className="text-xs text-[#A39C96]">{a.desc}</span>
                        </div>
                        {config.ambianceStyle === a.id && (
                          <div className="w-5 h-5 rounded-full bg-[#2D5016] flex items-center justify-center flex-shrink-0">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Dietary */}
                <div className="bg-white/80 backdrop-blur-sm border border-[#E8E5DF] rounded-2xl p-6">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-[#A39C96] uppercase mb-4">
                    Dietary Restrictions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {dietaryOptions.map((d) => {
                      const isActive = config.dietaryRestrictions.includes(d) || (d === 'None' && config.dietaryRestrictions.length === 0);
                      return (
                        <motion.button
                          key={d}
                          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            if (d === 'None') {
                              setConfig({ ...config, dietaryRestrictions: [] });
                            } else {
                              const has = config.dietaryRestrictions.includes(d);
                              setConfig({
                                ...config,
                                dietaryRestrictions: has
                                  ? config.dietaryRestrictions.filter((r) => r !== d)
                                  : [...config.dietaryRestrictions, d],
                              });
                            }
                          }}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            isActive
                              ? 'border-[#2D5016]/40 bg-[#2D5016] text-white'
                              : 'border-[#E8E5DF] text-[#A39C96] hover:border-[#D1E4C0] bg-white'
                          }`}
                        >
                          {d}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Appliances */}
                <div className="bg-white/80 backdrop-blur-sm border border-[#E8E5DF] rounded-2xl p-6">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-[#A39C96] uppercase mb-4 flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5" /> Appliances Available
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {applianceOptions.map((a) => {
                      const isActive = config.appliances.includes(a);
                      return (
                        <motion.button
                          key={a}
                          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            const has = config.appliances.includes(a);
                            setConfig({
                              ...config,
                              appliances: has
                                ? config.appliances.filter((x) => x !== a)
                                : [...config.appliances, a],
                            });
                          }}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            isActive
                              ? 'border-[#4A7C2F]/40 bg-[#E8F0E0] text-[#2D5016]'
                              : 'border-[#E8E5DF] text-[#A39C96] hover:border-[#D1E4C0] bg-white'
                          }`}
                        >
                          {a}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <motion.button
                  whileHover={{ x: -3 }}
                  onClick={() => goTo('setup', -1)}
                  className="flex items-center gap-2 text-[#A39C96] hover:text-[#6B6560] text-sm transition-colors"
                >
                  <ArrowRight className="w-4 h-4 rotate-180" />
                  Back
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleGenerate}
                  className="flex items-center gap-2.5 bg-[#2D5016] text-white font-medium px-10 py-4 rounded-full shadow-lg hover:bg-[#3A6B1E] transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate My Plan
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* ━━ Generating ━━ */}
          {step === 'generating' && (
            <motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16"
            >
              {/* Dark backdrop card */}
              <div className="relative w-full max-w-lg bg-[#0F1A09] rounded-3xl p-12 flex flex-col items-center overflow-hidden">
                {/* Background grid glow */}
                <div
                  className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage: 'radial-gradient(circle, #4A7C2F 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0F1A09]" />

                {/* AI Orb */}
                <div className="relative z-10 mb-8">
                  <AIOrb />
                </div>

                <h3
                  className="relative z-10 text-3xl text-white mb-2 text-center"
                  style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                >
                  Crafting Your Evening
                </h3>
                <p className="relative z-10 text-[#6B9E4A] text-sm text-center mb-8">
                  Designing your gourmet plan, timeline & ambiance...
                </p>

                {/* Status chips */}
                <div className="relative z-10 flex flex-col gap-2 w-full">
                  {['Analyzing preferences', 'Building meal plan', 'Crafting timeline', 'Setting ambiance'].map((s, i) => (
                    <motion.div
                      key={s}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.6 }}
                      className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5"
                    >
                      <motion.div
                        animate={{ scale: [1, 1.4, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                        className="w-1.5 h-1.5 rounded-full bg-[#4A7C2F] flex-shrink-0"
                      />
                      <span className="text-sm text-white/70">{s}</span>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ delay: i * 0.6 + 0.3, duration: 0.8 }}
                        className="ml-auto h-px bg-gradient-to-r from-[#2D5016] to-[#4A7C2F] max-w-[80px]"
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ━━ Result ━━ */}
          {step === 'result' && (
            <motion.div
              key="result"
              custom={dir}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
              style={{ transformPerspective: 1200 }}
              className="space-y-5"
            >
              {/* Summary — dark card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="relative bg-[#1C1917] rounded-2xl p-8 overflow-hidden"
              >
                <div
                  className="absolute inset-0 opacity-5"
                  style={{ backgroundImage: 'radial-gradient(circle, #D1E4C0 1px, transparent 1px)', backgroundSize: '20px 20px' }}
                />
                <div className="absolute top-0 right-0 w-80 h-80 bg-[#2D5016]/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                <div className="relative z-10 flex items-start justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <motion.div
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="w-2 h-2 rounded-full bg-[#4A7C2F]"
                      />
                      <span className="text-[#4A7C2F] text-xs font-medium tracking-widest uppercase">AI Plan Ready</span>
                    </div>
                    <h2
                      className="text-white text-4xl mb-3"
                      style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                    >
                      Your Hosting Plan
                    </h2>
                    <p className="text-white/50 leading-relaxed text-sm max-w-xl">
                      {plan ? plan.summary : mockResult.summary}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div
                      className="text-5xl text-white"
                      style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 200 }}
                    >
                      {plan ? plan.confidenceScore : mockResult.confidence}
                      <span className="text-2xl text-white/30">%</span>
                    </div>
                    <div className="text-xs text-white/30 tracking-widest uppercase mt-1">AI Confidence</div>
                  </div>
                </div>
              </motion.div>

              {/* 3 cards row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    icon: <ChefHat className="w-4 h-4 text-[#2D5016]" />,
                    title: 'Menu',
                    delay: 0.15,
                    content: (
                      <div className="space-y-2.5 mt-4">
                        {(plan ? plan.mealPlan.courses : mockResult.courses).map((c) => (
                          <motion.div
                            key={'name' in c ? c.name : ''}
                            whileHover={{ x: 4 }}
                            className="flex items-center gap-3 p-3 bg-[#F5F3EF] rounded-xl"
                          >
                            <span className="text-xl">{'emoji' in c ? (c as {emoji:string}).emoji : '🍽️'}</span>
                            <div>
                              <div className="text-[10px] text-[#A39C96] uppercase tracking-widest">{'type' in c ? String(c.type) : ''}</div>
                              <div className="text-sm text-[#1C1917] font-medium leading-tight">{c.name}</div>
                              <div className="text-xs text-[#2D5016] mt-0.5">
                                {'prepTime' in c ? `${(c.prepTime as number) + (c.cookTime as number)} min` : ('time' in c ? String((c as {time:string}).time) : '')}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ),
                  },
                  {
                    icon: <Music className="w-4 h-4 text-[#6B6560]" />,
                    title: 'Ambiance',
                    delay: 0.2,
                    content: (
                      <div className="space-y-3 mt-4">
                        {plan ? (
                          [
                            { k: 'Lighting', v: plan.ambiance.lightingMood },
                            { k: 'Playlist', v: plan.ambiance.playlistTheme },
                            { k: 'Table', v: plan.ambiance.tableSetup },
                          ].map(({ k, v }) => (
                            <div key={k}>
                              <div className="text-[10px] text-[#A39C96] uppercase tracking-widest mb-0.5">{k}</div>
                              <div className="text-sm text-[#6B6560]">{v}</div>
                            </div>
                          ))
                        ) : (
                          Object.entries(mockResult.ambiance).map(([key, value]) => (
                            <div key={key}>
                              <div className="text-[10px] text-[#A39C96] capitalize uppercase tracking-widest mb-0.5">{key}</div>
                              <div className="text-sm text-[#6B6560]">{value}</div>
                            </div>
                          ))
                        )}
                      </div>
                    ),
                  },
                  {
                    icon: <Wine className="w-4 h-4 text-red-400" />,
                    title: 'Pairings',
                    delay: 0.25,
                    content: (
                      <div className="space-y-3 mt-4">
                        {(plan ? plan.mealPlan.drinkPairings.map((d) => `${d.name} — ${d.description}`) : mockResult.drinks).map((d) => (
                          <div key={d} className="flex items-start gap-2.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-300 mt-1.5 flex-shrink-0" />
                            <span className="text-sm text-[#6B6560]">{d}</span>
                          </div>
                        ))}
                      </div>
                    ),
                  },
                ].map(({ icon, title, delay, content }) => (
                  <motion.div
                    key={title}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay }}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    style={{ transformPerspective: 600 }}
                    className="bg-white border border-[#E8E5DF] rounded-2xl p-6"
                  >
                    <div className="flex items-center gap-2">
                      {icon}
                      <span className="text-sm font-semibold text-[#1C1917]">{title}</span>
                    </div>
                    {content}
                  </motion.div>
                ))}
              </div>

              {/* Workflow timeline */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white border border-[#E8E5DF] rounded-2xl p-6"
              >
                <div className="flex items-center gap-2 mb-5">
                  <Clock className="w-4 h-4 text-[#2D5016]" />
                  <span className="text-sm font-semibold text-[#1C1917]">Cooking Timeline</span>
                </div>
                <div className="space-y-2">
                  {(plan ? plan.workflow : mockResult.workflow).map((s, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.35 + i * 0.04 }}
                      whileHover={{ x: 4 }}
                      className="flex items-center gap-4 p-3 bg-[#FAFAF8] rounded-xl hover:bg-[#F5F3EF] transition-colors group"
                    >
                      <div className="w-12 text-xs font-mono text-[#2D5016] font-bold flex-shrink-0">
                        {'order' in s ? `${i + 1}.` : ('time' in s ? String((s as {time:string}).time) : `${i + 1}.`)}
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${categoryStyle[s.category] ?? categoryStyle.setup}`}>
                        {s.category}
                      </span>
                      <span className="text-sm text-[#6B6560] group-hover:text-[#1C1917] transition-colors">
                        {'title' in s ? s.title : ('action' in s ? String((s as {action:string}).action) : '')}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Action buttons */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row gap-3 pt-2"
              >
                <motion.a
                  href="/workflow"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex-1 flex items-center justify-center gap-2.5 bg-[#1C1917] text-white font-medium py-4 rounded-full hover:bg-[#2D5016] transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  Launch Workflow Engine
                </motion.a>
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => { setPlan(null); goTo('setup', -1); }}
                  className="flex items-center justify-center gap-2 bg-white border border-[#E8E5DF] text-[#6B6560] font-medium py-4 px-8 rounded-full hover:border-[#D1E4C0] transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Plan Another Event
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
