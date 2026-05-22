'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2, Play, Pause, SkipForward,
  ChefHat, Lightbulb, Music, Wind, ArrowRight, Timer,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { useEventsStore } from '@/store/events.store';

type StepStatus = 'pending' | 'active' | 'completed';

interface WorkflowStep {
  id: number;
  title: string;
  description: string;
  duration: number;
  category: 'prep' | 'cook' | 'plate' | 'serve' | 'ambiance';
  aiTip: string;
  dish: string;
  status: StepStatus;
}

const initialSteps: WorkflowStep[] = [
  { id: 1, title: 'Mise en place',            description: 'Slice shallots, mince garlic, zest lemon, pick herbs. Pat branzino fillets completely dry and season skin generously.',   duration: 480, category: 'prep',     aiTip: 'Dry skin is the only path to a crispy sear. Press the fillet flat with a spatula the moment it hits the pan.',              dish: 'All dishes',      status: 'completed' },
  { id: 2, title: 'Start risotto base',        description: 'Melt butter in a wide heavy pan, add shallots and garlic, sweat on medium-low until completely translucent.',             duration: 240, category: 'cook',     aiTip: 'A wide, heavy-bottomed pan maximises surface area — more even, controlled heat throughout the cook.',                         dish: 'Truffle Risotto',  status: 'completed' },
  { id: 3, title: 'Sear branzino skin-side',   description: 'High heat, 1 tbsp olive oil. Lay fillets skin-down, press flat for 30 seconds. Sear 3–4 min undisturbed until golden.',  duration: 360, category: 'cook',     aiTip: 'Do not move the fish. The skin releases naturally when the crust is fully formed — trust the process.',                      dish: 'Branzino',         status: 'active'    },
  { id: 4, title: 'Add arborio & deglaze',     description: 'Add arborio to risotto pan, toast 2 min stirring. Pour in 150ml dry white wine, stir continuously until absorbed.',      duration: 300, category: 'cook',     aiTip: 'Toasting arborio before liquid creates a nutty, closed-grain base — the structural foundation of great risotto.',            dish: 'Truffle Risotto',  status: 'pending'   },
  { id: 5, title: 'Branzino to oven + stock',  description: 'Flip branzino, transfer pan to 200°C oven for 4 min. Begin ladling warm stock into risotto one ladle at a time.',        duration: 480, category: 'cook',     aiTip: 'Residual pan heat finishes the flesh side gently — this prevents overcooking and keeps the fish perfectly moist.',           dish: 'Both',             status: 'pending'   },
  { id: 6, title: 'Set ambiance',              description: 'Dim lights to 15%, light candles, start playlist. Warm serving plates in oven at 80°C for 5 minutes.',                   duration: 120, category: 'ambiance', aiTip: 'Cold plates drop dish temperature in under 60 seconds. Five minutes in a warm oven changes everything.',                    dish: 'Setup',            status: 'pending'   },
  { id: 7, title: 'Finish risotto',            description: 'Fold in parmesan, 2 tbsp cold butter, and truffle oil off heat. Season. The risotto should flow slowly like a wave.',    duration: 120, category: 'cook',     aiTip: "Great risotto is all'onda — waving and flowing. If it holds its shape, add a splash of warm stock.",                       dish: 'Truffle Risotto',  status: 'pending'   },
  { id: 8, title: 'Rest branzino & sauce',     description: 'Rest fillets 2 min on a warm rack. Deglaze the pan with lemon juice and capers to build a quick pan sauce.',             duration: 180, category: 'cook',     aiTip: 'The pan fond is pure flavour — deglaze immediately while the pan is still hot to capture every bit of it.',                  dish: 'Branzino',         status: 'pending'   },
  { id: 9, title: 'Plate & present',           description: 'Spoon risotto left-center, lay branzino skin-up on the right. Spoon caper sauce over fish, finish with a lemon wheel.',  duration: 180, category: 'plate',    aiTip: 'Skin-side up always — it stays crispy longer and presents a stunning golden surface.',                                       dish: 'Final Plating',    status: 'pending'   },
];

const catDot: Record<string, string> = {
  prep:     'bg-amber-500',
  cook:     'bg-rose-500',
  plate:    'bg-violet-500',
  serve:    'bg-[#2D5016]',
  ambiance: 'bg-sky-500',
};
const catText: Record<string, string> = {
  prep:     'text-amber-600',
  cook:     'text-rose-600',
  plate:    'text-violet-600',
  serve:    'text-[#2D5016]',
  ambiance: 'text-sky-600',
};

/* ── Flip digit ── */
function FlipDigit({ value }: { value: string }) {
  return (
    <span className="relative inline-block" style={{ width: '0.58em' }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ rotateX: -80, opacity: 0, y: 6 }}
          animate={{ rotateX: 0,   opacity: 1, y: 0 }}
          exit={{    rotateX:  80, opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          style={{ transformPerspective: 200, display: 'inline-block', position: 'absolute', left: 0 }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
      <span className="invisible">{value}</span>
    </span>
  );
}

function TimerDisplay({ seconds }: { seconds: number }) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return (
    <>
      <FlipDigit value={m[0]} /><FlipDigit value={m[1]} />
      <span className="text-[#C8C2BB] mx-1">:</span>
      <FlipDigit value={s[0]} /><FlipDigit value={s[1]} />
    </>
  );
}

/* ── SVG arc ring ── */
function ArcRing({ ratio }: { ratio: number }) {
  const r = 64, cx = 72, cy = 72;
  const circ = 2 * Math.PI * r;
  return (
    <svg width="144" height="144" viewBox="0 0 144 144" className="absolute inset-0 -rotate-90">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#E8E5DF" strokeWidth="1.5" />
      <motion.circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="#2D5016"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray={circ}
        animate={{ strokeDashoffset: circ * (1 - ratio) }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      />
    </svg>
  );
}

function apiStepsToLocal(apiSteps: import('@hostify/types').WorkflowStep[]): WorkflowStep[] {
  return apiSteps.map((s, i) => ({
    id: i + 1,
    title: s.title,
    description: s.description,
    duration: s.duration,
    category: (s.category as WorkflowStep['category']) in catDot
      ? s.category as WorkflowStep['category']
      : 'cook',
    aiTip: s.aiTip ?? 'Execute this step with precision and confidence.',
    dish: '',
    status: i === 0 ? 'active' : 'pending',
  }));
}

export default function WorkflowPage() {
  const { currentPlan, eventConfig } = useEventsStore();

  const resolvedSteps = useMemo<WorkflowStep[]>(() => {
    if (currentPlan?.workflow && currentPlan.workflow.length > 0) {
      return apiStepsToLocal(currentPlan.workflow);
    }
    return initialSteps;
  }, [currentPlan]);

  const eventLabel = useMemo(() => {
    if (currentPlan?.mealPlan?.name) return currentPlan.mealPlan.name;
    return 'Truffle Risotto & Branzino';
  }, [currentPlan]);

  const guestLabel = useMemo(() => {
    if (eventConfig?.guestCount) return `${eventConfig.guestCount} guest${eventConfig.guestCount !== 1 ? 's' : ''}`;
    return '2 guests';
  }, [eventConfig]);

  const [steps, setSteps]       = useState<WorkflowStep[]>(resolvedSteps);
  const [running, setRunning]   = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => resolvedSteps[0]?.duration ?? 360);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setSteps(resolvedSteps);
    setTimeLeft(resolvedSteps[0]?.duration ?? 360);
  }, [resolvedSteps]);

  const activeStep     = steps.find((s) => s.status === 'active');
  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const progress       = completedCount / steps.length;
  const totalElapsed   = steps.filter((s) => s.status === 'completed').reduce((a, s) => a + s.duration, 0);
  const allDone        = completedCount === steps.length;

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() =>
        setTimeLeft((t) => { if (t <= 1) { setRunning(false); return 0; } return t - 1; }), 1000);
    } else if (intervalRef.current) clearInterval(intervalRef.current);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const completeStep = () => {
    const idx = steps.findIndex((s) => s.status === 'active');
    if (idx === -1) return;
    setSteps(steps.map((s, i) => {
      if (i === idx)     return { ...s, status: 'completed' as StepStatus };
      if (i === idx + 1) { setTimeLeft(s.duration); return { ...s, status: 'active' as StepStatus }; }
      return s;
    }));
    setRunning(false);
  };

  const fmtMin = (s: number) => `${Math.floor(s / 60)}m`;
  const ratio  = activeStep ? timeLeft / activeStep.duration : 0;

  return (
    <div
      className="min-h-screen bg-[#FAFAF8]"
      style={{
        backgroundImage: 'radial-gradient(circle, #2D501606 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}
    >
      <Navbar />

      {/* ── top progress line ── */}
      <div className="fixed top-16 left-0 right-0 z-40 h-px bg-[#E8E5DF]">
        <motion.div
          className="h-full bg-[#2D5016]"
          animate={{ width: `${progress * 100}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </div>

      {/* ── sticky header ── */}
      <div className="sticky top-16 z-30 border-b border-[#E8E5DF] bg-[#FAFAF8]/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-12 flex items-center gap-5">
          <span className="text-[10px] font-semibold tracking-[0.2em] text-[#A39C96] uppercase">
            Workflow Engine
          </span>
          <div className="h-3 w-px bg-[#E8E5DF]" />
          <span className="text-[10px] text-[#C8C2BB] tracking-wider">
            {eventLabel} · {guestLabel}
          </span>
          <div className="ml-auto flex items-center gap-5">
            <span className="text-[10px] text-[#A39C96] hidden sm:block font-mono">
              +{fmtMin(totalElapsed)} elapsed
            </span>
            <span className="text-[10px] font-mono text-[#2D5016]">
              {completedCount}/{steps.length} complete
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-12">

          {/* ── Left: timer + controls ── */}
          <div className="space-y-6 lg:sticky lg:top-32 self-start">

            {/* Timer */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="relative w-36 h-36 mx-auto flex items-center justify-center mb-8">
                <ArcRing ratio={ratio} />
                <div className="relative z-10 text-center">
                  <div className="text-4xl font-mono font-semibold tracking-tighter text-[#1C1917]">
                    <TimerDisplay seconds={timeLeft} />
                  </div>
                  {activeStep && (
                    <div className="text-[10px] text-[#A39C96] mt-1 font-mono tracking-widest">
                      / {fmtMin(activeStep.duration)}
                    </div>
                  )}
                </div>
              </div>

              {activeStep && (
                <div className="text-center mb-7">
                  <div className="text-[10px] text-[#A39C96] tracking-[0.2em] uppercase mb-1.5">
                    Now executing
                  </div>
                  <div
                    className="text-xl text-[#1C1917] tracking-tight"
                    style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 500 }}
                  >
                    {activeStep.title}
                  </div>
                  <div className={`text-[10px] mt-1 font-mono tracking-widest ${catText[activeStep.category]}`}>
                    {activeStep.category.toUpperCase()} · {activeStep.dish}
                  </div>
                </div>
              )}

              {/* Controls */}
              <div className="flex items-center justify-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={() => setRunning((r) => !r)}
                  disabled={allDone}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-medium tracking-wider transition-all disabled:opacity-30 ${
                    running
                      ? 'border border-[#E8E5DF] text-[#6B6560] hover:border-[#2D5016]/30 hover:text-[#2D5016]'
                      : 'bg-[#1C1917] text-white hover:bg-[#2D5016]'
                  }`}
                >
                  {running ? <><Pause className="w-3 h-3" /> PAUSE</> : <><Play className="w-3 h-3" /> START</>}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={completeStep}
                  disabled={!activeStep}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium tracking-wider border border-[#E8E5DF] text-[#A39C96] hover:border-[#2D5016]/30 hover:text-[#2D5016] transition-all disabled:opacity-30"
                >
                  <SkipForward className="w-3 h-3" />
                  DONE
                </motion.button>
              </div>
            </motion.div>

            <div className="h-px bg-[#E8E5DF]" />

            {/* AI tip */}
            <AnimatePresence mode="wait">
              {activeStep && (
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-3 h-3 text-[#2D5016]" />
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-[#A39C96] uppercase">
                      Chef Insight
                    </span>
                  </div>
                  <p className="text-sm text-[#6B6560] leading-relaxed font-normal">
                    {activeStep.aiTip}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="h-px bg-[#E8E5DF]" />

            {/* Ambiance */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Music className="w-3 h-3 text-[#A39C96]" />
                <span className="text-[10px] font-semibold tracking-[0.2em] text-[#A39C96] uppercase">
                  Ambiance
                </span>
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-[#2D5016]"
                />
              </div>
              <div className="space-y-3.5">
                {[
                  { icon: Music,     label: 'PLAYLIST', value: currentPlan?.ambiance?.playlistTheme ?? 'Norah Jones — Come Away With Me' },
                  { icon: Lightbulb, label: 'LIGHTING', value: currentPlan?.ambiance?.lightingMood ?? 'Warm amber · 15% brightness'    },
                  { icon: Wind,      label: 'SCENT',    value: currentPlan?.ambiance?.scentSuggestion ?? 'Sandalwood diffuser'          },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <Icon className="w-3 h-3 text-[#C8C2BB] mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-[9px] font-mono tracking-[0.2em] text-[#C8C2BB] mb-0.5">{label}</div>
                      <div className="text-xs text-[#6B6560] font-normal">{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right: step list ── */}
          <div>
            {/* Header */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-baseline justify-between mb-8"
            >
              <div>
                <div className="text-[10px] font-mono tracking-[0.2em] text-[#A39C96] mb-1.5 uppercase">
                  Cooking Sequence
                </div>
                <div
                  className="text-3xl text-[#1C1917] tracking-tight"
                  style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
                >
                  {completedCount} <span className="text-[#C8C2BB]">of</span> {steps.length}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-mono text-[#2D5016] mb-1.5">
                  {Math.round(progress * 100)}%
                </div>
                <div className="w-24 h-px bg-[#E8E5DF] relative overflow-hidden">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-[#2D5016]"
                    animate={{ width: `${progress * 100}%` }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
              </div>
            </motion.div>

            {/* Steps */}
            <div className="space-y-0">
              {steps.map((step, i) => {
                const isActive = step.status === 'active';
                const isDone   = step.status === 'completed';
                const isNext   = !isDone && !isActive && i === steps.findIndex((s) => s.status === 'active') + 1;

                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.04 }}
                  >
                    <div className={`h-px ${isActive ? 'bg-[#E8E5DF]' : 'bg-[#EEEAE3]'}`} />

                    <motion.div
                      whileHover={!isDone ? { x: 4, transition: { duration: 0.15 } } : {}}
                      className={`flex gap-5 py-5 transition-all duration-300 ${
                        isActive
                          ? 'pl-4 border-l-2 border-[#2D5016]'
                          : isDone
                            ? 'pl-4 border-l-2 border-[#E8E5DF] opacity-40'
                            : 'pl-4 border-l-2 border-transparent hover:border-[#D1E4C0]'
                      }`}
                    >
                      {/* Index / status */}
                      <div className="w-8 flex-shrink-0 flex flex-col items-center pt-0.5">
                        <AnimatePresence mode="wait" initial={false}>
                          {isDone ? (
                            <motion.div
                              key="done"
                              initial={{ scale: 0, rotate: -90 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#2D5016]" />
                            </motion.div>
                          ) : isActive ? (
                            <motion.div key="active" className="relative w-4 h-4 flex items-center justify-center">
                              <motion.div
                                animate={{ scale: [1, 1.8, 1], opacity: [0.4, 0, 0.4] }}
                                transition={{ duration: 1.8, repeat: Infinity }}
                                className="absolute inset-0 rounded-full bg-[#2D5016]/20"
                              />
                              <div className="w-2 h-2 rounded-full bg-[#2D5016]" />
                            </motion.div>
                          ) : (
                            <motion.div key="pending" className="w-4 h-4 flex items-center justify-center">
                              <span className={`font-mono text-[10px] ${isNext ? 'text-[#6B6560]' : 'text-[#C8C2BB]'}`}>
                                {String(i + 1).padStart(2, '0')}
                              </span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                          <div className="flex items-center gap-1.5">
                            <div className={`w-1.5 h-1.5 rounded-full ${catDot[step.category]} ${isActive ? '' : 'opacity-50'}`} />
                            <span className={`text-[9px] font-mono tracking-[0.15em] uppercase ${isActive ? catText[step.category] : 'text-[#C8C2BB]'}`}>
                              {step.category}
                            </span>
                          </div>
                          <span className="text-[9px] font-mono text-[#C8C2BB]">{fmtMin(step.duration)}</span>
                          <span className="text-[9px] font-mono text-[#D8D4CF] ml-auto">{step.dish}</span>
                        </div>

                        <h4
                          className={`leading-snug mb-1 transition-colors ${
                            isDone   ? 'text-[#C8C2BB] line-through decoration-[#D8D4CF]' :
                            isActive ? 'text-[#1C1917]' : 'text-[#6B6560]'
                          }`}
                          style={{
                            fontFamily: 'Cormorant Garamond, serif',
                            fontWeight: isActive ? 600 : 400,
                            fontSize: isActive ? '1.1rem' : '1rem',
                          }}
                        >
                          {step.title}
                        </h4>

                        {isActive && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="text-xs text-[#6B6560] leading-relaxed font-normal mt-1"
                          >
                            {step.description}
                          </motion.p>
                        )}

                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="mt-3 flex items-start gap-2 border-l border-[#2D5016]/30 pl-3"
                          >
                            <Lightbulb className="w-3 h-3 text-[#2D5016]/60 flex-shrink-0 mt-0.5" />
                            <p className="text-[11px] text-[#4A7C2F] leading-relaxed font-normal">
                              {step.aiTip}
                            </p>
                          </motion.div>
                        )}

                        {isNext && (
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <Timer className="w-3 h-3 text-[#C8C2BB]" />
                            <span className="text-[10px] text-[#C8C2BB] font-mono">up next</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}

              <div className="h-px bg-[#EEEAE3]" />
            </div>

            {/* All done */}
            <AnimatePresence>
              {allDone && (
                <motion.div
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.6, type: 'spring', stiffness: 120 }}
                  className="mt-10 relative overflow-hidden rounded-2xl bg-[#1C1917] p-10"
                >
                  <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: 'radial-gradient(circle, #D1E4C0 1px, transparent 1px)', backgroundSize: '20px 20px' }}
                  />
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#2D5016]/60 to-transparent" />
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[#2D5016]/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                  <div className="relative z-10 text-center">
                    <div className="w-12 h-12 rounded-full border border-[#2D5016]/40 flex items-center justify-center mx-auto mb-5">
                      <ChefHat className="w-5 h-5 text-[#4A7C2F]" />
                    </div>
                    <div className="text-[10px] font-mono tracking-[0.25em] text-white/20 uppercase mb-2">
                      All steps complete
                    </div>
                    <h3
                      className="text-4xl text-white tracking-tight mb-2"
                      style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
                    >
                      Dinner is served.
                    </h3>
                    <p className="text-sm text-white/40 font-normal mb-8 max-w-xs mx-auto leading-relaxed">
                      Every step executed. Your restaurant-quality meal is ready to present.
                    </p>
                    <motion.a
                      href="/plating"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="inline-flex items-center gap-2.5 border border-white/15 text-white/60 hover:text-white hover:border-white/30 text-xs font-medium px-7 py-3 rounded-full transition-all tracking-wider"
                    >
                      ANALYZE PLATING
                      <ArrowRight className="w-3.5 h-3.5" />
                    </motion.a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
