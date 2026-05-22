'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ChevronDown } from 'lucide-react';

const faqs = [
  { q: 'Do I need to be a good cook to use HOSTIFY?', a: 'Absolutely not. HOSTIFY adapts its guidance to your skill level, breaking down every step into simple, actionable instructions with real-time AI tips.' },
  { q: 'How does the AI Plating Analyzer work?', a: 'Upload a photo of your plated dish and our computer vision scores it across 5 dimensions: composition, symmetry, garnish, sauce balance, and restaurant aesthetics — with specific improvement suggestions in seconds.' },
  { q: 'What is the Smart Fridge feature?', a: "Take a photo of your open fridge or pantry. HOSTIFY's AI detects all ingredients using computer vision, then generates gourmet meal ideas based on what you already have at home." },
  { q: 'Can I customize the AI hosting plans?', a: 'Yes. Specify guest count, time, budget, dietary restrictions, cuisine preferences, appliances, and hosting style. The AI generates a fully personalized plan.' },
  { q: 'How does the Workflow Engine help during cooking?', a: "It's real-time cooking mission control — every step in optimal sequence, intelligent timers, multi-dish synchronization, and AI tips at each stage." },
  { q: 'Is HOSTIFY available on mobile?', a: 'Yes. A dedicated React Native app for iOS and Android includes live AI assistance, plating uploads from your camera, ingredient scanning, and push notification reminders.' },
  { q: 'What payment methods does HOSTIFY support?', a: 'HOSTIFY uses Razorpay — supporting UPI, credit/debit cards, net banking, and EMI. All transactions are fully secure and encrypted.' },
  { q: 'Can I cancel my subscription anytime?', a: 'Yes, cancel at any time with no questions asked. Access continues until the end of your billing period.' },
];

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <section ref={ref} className="relative py-28 bg-[#FAFAF8]">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <div className="divider mx-auto mb-5" />
          <p className="text-xs font-medium tracking-widest text-[#2D5016] uppercase mb-4">Common Questions</p>
          <h2
            className="text-5xl md:text-6xl text-[#1C1917]"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            Everything You{' '}
            <span className="italic text-[#2D5016]">Need to Know</span>
          </h2>
        </motion.div>

        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className={`card overflow-hidden transition-all duration-300 ${open === i ? 'border-[#2D5016]/20' : 'hover:border-[#D1E4C0]'}`}
            >
              <button
                className="w-full text-left p-5 flex items-start justify-between gap-4"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className={`font-medium text-sm leading-relaxed transition-colors ${open === i ? 'text-[#1C1917]' : 'text-[#6B6560]'}`}>
                  {faq.q}
                </span>
                <motion.div
                  animate={{ rotate: open === i ? 180 : 0 }}
                  transition={{ duration: 0.22 }}
                  className="flex-shrink-0 mt-0.5"
                >
                  <ChevronDown className={`w-4 h-4 transition-colors ${open === i ? 'text-[#2D5016]' : 'text-[#A39C96]'}`} />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28 }}
                  >
                    <div className="px-5 pb-5">
                      <div className="h-px bg-[#E8E5DF] mb-4" />
                      <p className="text-[#6B6560] text-sm leading-relaxed">{faq.a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5 }}
          className="text-center mt-10"
        >
          <p className="text-[#A39C96] text-sm">
            Still have questions?{' '}
            <a href="mailto:support@hostify.app" className="text-[#2D5016] hover:underline">
              Talk to our team
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
