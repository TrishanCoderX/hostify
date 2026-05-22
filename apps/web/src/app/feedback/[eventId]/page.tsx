'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Star, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { eventsApi } from '@/lib/api';

const HIGHLIGHTS = [
  'Amazing food', 'Beautiful presentation', 'Perfect ambiance', 'Great host',
  'Innovative menu', 'Memorable evening', 'Wonderful atmosphere', 'Excellent pairings',
];

type Phase = 'rating' | 'details' | 'submitted';

interface Ratings { food: number; ambiance: number; hosting: number }

function StarRating({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div>
      <p className="text-xs text-[#A39C96] font-medium uppercase tracking-widest mb-2">{label}</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            onMouseEnter={() => setHovered(n)}
            onMouseLeave={() => setHovered(0)}
            className="transition-transform hover:scale-110"
          >
            <Star className={`w-7 h-7 transition-colors ${n <= (hovered || value) ? 'text-[#4A7C2F] fill-[#4A7C2F]' : 'text-[#E8E5DF]'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FeedbackPage({ params }: { params: { eventId: string } }) {
  const { eventId } = params;

  const [phase, setPhase] = useState<Phase>('rating');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [comment, setComment] = useState('');
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([]);
  const [ratings, setRatings] = useState<Ratings>({ food: 0, ambiance: 0, hosting: 0 });

  const toggleHighlight = (h: string) => {
    setSelectedHighlights((prev) =>
      prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]
    );
  };

  const overallRating = ratings.food > 0 && ratings.ambiance > 0 && ratings.hosting > 0
    ? Math.round((ratings.food + ratings.ambiance + ratings.hosting) / 3)
    : 0;

  const canProceed = ratings.food > 0 && ratings.ambiance > 0 && ratings.hosting > 0;

  const handleSubmit = async () => {
    if (!canProceed) return;
    setIsSubmitting(true);
    try {
      await eventsApi.submitFeedback(eventId, {
        guestName: guestName.trim() || undefined,
        foodRating: ratings.food,
        ambianceRating: ratings.ambiance,
        hostingRating: ratings.hosting,
        overallRating,
        comment: comment.trim() || undefined,
        highlights: selectedHighlights,
      });
      setPhase('submitted');
    } catch {
      setPhase('submitted');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3EF] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-9 h-9 rounded-xl bg-[#2D5016] flex items-center justify-center">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <span
            className="text-2xl tracking-widest text-[#1C1917]"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 500 }}
          >
            HOSTIFY
          </span>
        </div>

        <AnimatePresence mode="wait">

          {/* Phase 1: Ratings */}
          {phase === 'rating' && (
            <motion.div
              key="rating"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="card p-8"
            >
              <h1
                className="text-3xl text-[#1C1917] mb-1"
                style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
              >
                How was the evening?
              </h1>
              <p className="text-[#A39C96] text-sm mb-8">Your feedback helps the host improve. Takes 30 seconds.</p>

              <div className="space-y-6">
                <StarRating label="Food & Drinks"          value={ratings.food}     onChange={(v) => setRatings({ ...ratings, food: v })}     />
                <StarRating label="Ambiance & Atmosphere"  value={ratings.ambiance} onChange={(v) => setRatings({ ...ratings, ambiance: v })} />
                <StarRating label="Hosting & Service"      value={ratings.hosting}  onChange={(v) => setRatings({ ...ratings, hosting: v })}  />
              </div>

              {overallRating > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 bg-[#E8F0E0] border border-[#D1E4C0] rounded-2xl p-4 text-center"
                >
                  <p className="text-[#4A7C2F] text-xs font-medium uppercase tracking-widest">Overall Score</p>
                  <p
                    className="text-4xl text-[#2D5016] mt-1"
                    style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                  >
                    {overallRating}<span className="text-lg text-[#A39C96]">/5</span>
                  </p>
                </motion.div>
              )}

              <motion.button
                onClick={() => setPhase('details')}
                disabled={!canProceed}
                whileHover={{ scale: canProceed ? 1.01 : 1 }}
                whileTap={{ scale: 0.99 }}
                className="w-full mt-6 btn-primary justify-center py-3.5 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Continue
              </motion.button>
            </motion.div>
          )}

          {/* Phase 2: Details */}
          {phase === 'details' && (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="card p-8"
            >
              <h1
                className="text-3xl text-[#1C1917] mb-1"
                style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
              >
                Tell us more
              </h1>
              <p className="text-[#A39C96] text-sm mb-6">Optional — but the host will love it.</p>

              <div className="mb-5">
                <label className="text-xs text-[#A39C96] font-medium tracking-widest uppercase mb-2 block">Your Name (optional)</label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Arjun"
                  className="w-full bg-white border border-[#E8E5DF] focus:border-[#2D5016]/30 focus:ring-2 focus:ring-[#2D5016]/10 rounded-xl px-4 py-3 text-[#1C1917] placeholder-[#C8C2BB] outline-none transition-all text-sm"
                />
              </div>

              <div className="mb-5">
                <label className="text-xs text-[#A39C96] font-medium tracking-widest uppercase mb-2 block">Highlights</label>
                <div className="flex flex-wrap gap-2">
                  {HIGHLIGHTS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => toggleHighlight(h)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        selectedHighlights.includes(h)
                          ? 'bg-[#E8F0E0] border-[#D1E4C0] text-[#2D5016]'
                          : 'bg-white border-[#E8E5DF] text-[#6B6560] hover:border-[#D1E4C0]'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="text-xs text-[#A39C96] font-medium tracking-widest uppercase mb-2 block">Comment (optional)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What made this evening special?"
                  rows={3}
                  className="w-full bg-white border border-[#E8E5DF] focus:border-[#2D5016]/30 focus:ring-2 focus:ring-[#2D5016]/10 rounded-xl px-4 py-3 text-[#1C1917] placeholder-[#C8C2BB] outline-none transition-all text-sm resize-none"
                />
              </div>

              <motion.button
                onClick={handleSubmit}
                disabled={isSubmitting}
                whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full btn-primary justify-center py-3.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Feedback
                  </>
                )}
              </motion.button>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full mt-3 text-[#A39C96] hover:text-[#6B6560] text-sm py-2 transition-colors"
              >
                Skip and submit without details
              </button>
            </motion.div>
          )}

          {/* Phase 3: Success */}
          {phase === 'submitted' && (
            <motion.div
              key="submitted"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card p-10 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                className="w-16 h-16 rounded-full bg-[#E8F0E0] flex items-center justify-center mx-auto mb-5"
              >
                <CheckCircle2 className="w-8 h-8 text-[#2D5016]" />
              </motion.div>
              <h1
                className="text-3xl text-[#1C1917] mb-2"
                style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
              >
                Thank you!
              </h1>
              <p className="text-[#6B6560] text-sm mb-6 leading-relaxed">
                Your feedback means the world to the host.<br />
                Hope to see you at the next gathering.
              </p>

              {overallRating > 0 && (
                <div className="flex items-center justify-center gap-1 mb-6">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={`w-6 h-6 ${n <= overallRating ? 'text-[#4A7C2F] fill-[#4A7C2F]' : 'text-[#E8E5DF]'}`} />
                  ))}
                </div>
              )}

              <p className="text-[#C8C2BB] text-xs">Powered by HOSTIFY · Restaurant-quality hosting at home</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
