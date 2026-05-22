'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { CheckCircle2, Circle, Timer, ChefHat, Sparkles, Play, Pause } from 'lucide-react';

const workflowSteps = [
  { id: 1, title: 'Prep mise en place', description: 'Dice shallots, mince garlic, measure truffle oil, temper beef', duration: 8, category: 'prep', aiTip: 'Keep beef at room temp 20 min before searing for even cooking', status: 'completed' as const },
  { id: 2, title: 'Start risotto base', description: 'Toast arborio rice in butter, add shallots and garlic', duration: 4, category: 'cook', aiTip: 'Keep heat at medium — high heat cooks arborio unevenly', status: 'completed' as const },
  { id: 3, title: 'Sear beef tenderloin', description: "High heat, 3 min per side. Don't move it — let the crust form", duration: 6, category: 'cook', aiTip: 'Use cast iron for maximum crust. Baste with butter and thyme', status: 'active' as const },
  { id: 4, title: 'Ladle stock into risotto', description: 'One ladle at a time, stirring constantly until absorbed', duration: 12, category: 'cook', aiTip: 'Warm your stock separately — cold stock shocks the pan temperature', status: 'pending' as const },
  { id: 5, title: 'Rest beef & finish risotto', description: 'Transfer beef to rack, fold truffle into risotto, add parmesan', duration: 5, category: 'cook', aiTip: 'Resting is non-negotiable — 5 min minimum or you lose all the juices', status: 'pending' as const },
  { id: 6, title: 'Plate & garnish', description: 'Spoon risotto center, slice beef at angle, drizzle jus, microgreens', duration: 3, category: 'plate', aiTip: 'Warm plates in oven at 80°C for 5 min — cold plates kill presentation', status: 'pending' as const },
];

const categoryStyle: Record<string, { bg: string; text: string }> = {
  prep:  { bg: 'bg-amber-50  border border-amber-200',  text: 'text-amber-700' },
  cook:  { bg: 'bg-red-50    border border-red-200',    text: 'text-red-700' },
  plate: { bg: 'bg-[#E8F0E0] border border-[#D1E4C0]', text: 'text-[#2D5016]' },
  serve: { bg: 'bg-sky-50    border border-sky-200',    text: 'text-sky-700' },
};

export function WorkflowDemoSection() {
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(360);
  const [ref, inView] = useInView({ threshold: 0.15, triggerOnce: true });

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => setTimeLeft((t) => (t <= 1 ? (setIsRunning(false), 0) : t - 1)), 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const completed = workflowSteps.filter((s) => s.status === 'completed').length;

  return (
    <section ref={ref} className="relative py-28 bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <div className="divider mx-auto mb-5" />
          <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">Mission Control</p>
          <h2
            className="text-5xl md:text-6xl text-[#1C1917] mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            Real-Time{' '}
            <span className="italic text-[#2D5016]">Gourmet Workflow</span>
          </h2>
          <p className="text-[#6B6560] text-lg max-w-2xl mx-auto">
            Multi-dish synchronization, AI tips, and live timers — all in one command center.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Progress panel */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="card p-6 h-fit"
          >
            <h3 className="text-[#1C1917] font-semibold mb-6 flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-[#2D5016]" />
              Event Progress
            </h3>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#A39C96]">Overall Completion</span>
                <span className="text-sm font-bold text-[#2D5016]">{completed}/{workflowSteps.length}</span>
              </div>
              <div className="h-2 bg-[#E8E5DF] rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${(completed / workflowSteps.length) * 100}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-[#2D5016] rounded-full"
                />
              </div>
            </div>

            <div className="bg-[#E8F0E0] border border-[#D1E4C0] rounded-2xl p-5 mb-6 text-center">
              <div className="text-xs text-[#4A7C2F] mb-1 font-medium tracking-widest uppercase">Active Timer</div>
              <div
                className="text-4xl font-bold text-[#2D5016] mb-3"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {fmt(timeLeft)}
              </div>
              <div className="text-xs text-[#6B6560] mb-4">Searing beef tenderloin</div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsRunning(!isRunning)}
                className={`flex items-center gap-2 mx-auto px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  isRunning
                    ? 'bg-red-50 border border-red-200 text-red-600'
                    : 'bg-[#2D5016] text-white'
                }`}
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? 'Pause' : 'Start Timer'}
              </motion.button>
            </div>

            <div className="space-y-2">
              {Object.entries(categoryStyle).map(([cat, s]) => (
                <div key={cat} className="flex items-center gap-2">
                  <div className={`px-2 py-0.5 rounded text-xs ${s.bg} ${s.text}`}>{cat}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Steps */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="lg:col-span-2 space-y-3"
          >
            {workflowSteps.map((step, i) => {
              const isActive = step.status === 'active';
              const isDone  = step.status === 'completed';
              const cs = categoryStyle[step.category];

              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.3 + i * 0.07 }}
                  className={`card p-5 transition-all duration-300 ${
                    isActive ? 'border-[#2D5016]/30 bg-[#E8F0E0]/40' : isDone ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-0.5">
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-[#4A7C2F]" />
                      ) : isActive ? (
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
                          <Timer className="w-5 h-5 text-[#2D5016]" />
                        </motion.div>
                      ) : (
                        <Circle className="w-5 h-5 text-[#D4CFC9]" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cs.bg} ${cs.text}`}>
                          {step.category}
                        </span>
                        <span className="text-xs text-[#A39C96]">{step.duration} min</span>
                        {isActive && (
                          <span className="ml-auto text-xs text-[#2D5016] font-medium flex items-center gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#2D5016] animate-pulse" />
                            IN PROGRESS
                          </span>
                        )}
                      </div>

                      <h4 className={`font-semibold mb-1 ${isDone ? 'text-[#A39C96] line-through' : 'text-[#1C1917]'}`}>
                        {step.title}
                      </h4>
                      <p className="text-[#6B6560] text-sm">{step.description}</p>

                      {(isActive || (!isDone && i === 3)) && (
                        <AnimatePresence>
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3 flex items-start gap-2 bg-[#E8F0E0] border border-[#D1E4C0] rounded-xl p-3"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#2D5016] flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-[#2D5016]">
                              <span className="font-semibold">AI Tip:</span> {step.aiTip}
                            </p>
                          </motion.div>
                        </AnimatePresence>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
