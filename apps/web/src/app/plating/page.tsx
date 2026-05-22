'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Eye, Star, Camera, Sparkles, RefreshCw, Trophy, ArrowRight, CheckCircle } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { usePlatingAnalysis } from '@/hooks/usePlatingAnalysis';

type Phase = 'upload' | 'analyzing' | 'result';

const mockAnalysis = {
  overallScore: 88,
  label: 'Restaurant Grade',
  breakdown: [
    { label: 'Composition',     score: 91, desc: 'Excellent placement and balance across the plate' },
    { label: 'Symmetry',        score: 87, desc: 'Good visual balance; slightly heavy on the right side' },
    { label: 'Garnish',         score: 94, desc: 'Beautiful microgreen placement, excellent freshness' },
    { label: 'Sauce Balance',   score: 78, desc: 'Slightly heavy-handed — reduce by 20%' },
    { label: 'Restaurant Style',score: 89, desc: 'Michelin-adjacent; clean, intentional presentation' },
  ],
  improvements: [
    { priority: 'high' as const,   aspect: 'Sauce Placement', suggestion: 'Add a single elegant swoosh along the left rim — use the back of a spoon in one fluid motion.' },
    { priority: 'medium' as const, aspect: 'Height & Depth',  suggestion: 'Stack the protein slice 5mm higher using a mandoline-cut base element to create dimensional interest.' },
    { priority: 'low' as const,    aspect: 'Garnish Count',   suggestion: "Use exactly 3 microgreens at the 11 o'clock position — odd numbers always feel intentional." },
  ],
  restaurantComparison: "Your plating resembles Heston Blumenthal's deconstructed approach — clean lines with strategic color contrast.",
};

const priorityConfig: Record<string, { label: string; color: string; bg: string; border: string }> = {
  high:   { label: 'H', color: 'text-red-600',  bg: 'bg-red-50',    border: 'border-red-200' },
  medium: { label: 'M', color: 'text-amber-600', bg: 'bg-amber-50',  border: 'border-amber-200' },
  low:    { label: 'L', color: 'text-[#2D5016]', bg: 'bg-[#E8F0E0]', border: 'border-[#D1E4C0]' },
};

export default function PlatingPage() {
  const [phase, setPhase] = useState<Phase>('upload');
  const [dragging, setDragging] = useState(false);
  const { analyze, analysis, isAnalyzing, reset } = usePlatingAnalysis();

  const startAnalysis = async (file?: File) => {
    setPhase('analyzing');
    if (file) {
      await analyze(file);
    } else {
      await new Promise((r) => setTimeout(r, 2800));
    }
    setPhase('result');
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) startAnalysis(file);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    startAnalysis(file);
  }, []);

  const handleReset = () => {
    reset();
    setPhase('upload');
  };

  const displayAnalysis = analysis ? {
    overallScore: analysis.presentationScore,
    label: analysis.presentationScore >= 85 ? 'Restaurant Grade' : analysis.presentationScore >= 70 ? 'Home Chef Level' : 'Needs Work',
    breakdown: [
      { label: 'Composition',     score: analysis.compositionScore, desc: 'Overall plate arrangement and layout' },
      { label: 'Symmetry',        score: analysis.symmetryScore,    desc: 'Visual balance across the plate' },
      { label: 'Garnish',         score: analysis.garnishScore,     desc: 'Garnish placement and freshness' },
      { label: 'Sauce Balance',   score: analysis.sauceScore,       desc: 'Sauce application and distribution' },
      { label: 'Restaurant Style', score: Math.round((analysis.presentationScore + analysis.compositionScore) / 2), desc: analysis.restaurantComparison },
    ],
    improvements: analysis.improvements,
    restaurantComparison: analysis.restaurantComparison,
  } : mockAnalysis;

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />

      {/* Hero */}
      <div className="pt-28 pb-12 text-center bg-[#F5F3EF]">
        <div className="max-w-3xl mx-auto px-6">
          <div className="inline-flex items-center gap-2 bg-[#E8F0E0] border border-[#D1E4C0] rounded-full px-4 py-2 mb-6">
            <Eye className="w-3.5 h-3.5 text-[#2D5016]" />
            <span className="text-xs font-medium tracking-widest text-[#2D5016] uppercase">AI Vision Analysis</span>
          </div>
          <h1
            className="text-5xl md:text-7xl text-[#1C1917] mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
          >
            AI Plating <span className="italic text-[#2D5016]">Analyzer</span>
          </h1>
          <p className="text-[#6B6560] text-lg">
            Get Michelin-level presentation feedback in seconds. Upload your dish and see how it scores.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-24 pt-12">
        <AnimatePresence mode="wait">

          {/* Upload Phase */}
          {phase === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              className="space-y-8"
            >
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={`border-2 border-dashed rounded-3xl p-16 text-center transition-all duration-300 cursor-pointer ${
                  dragging
                    ? 'border-[#2D5016]/40 bg-[#E8F0E0]'
                    : 'border-[#D1E4C0] bg-white hover:border-[#2D5016]/30 hover:bg-[#E8F0E0]/30'
                }`}
              >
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
                  Drop Your Dish Photo Here
                </h3>
                <p className="text-[#6B6560] mb-8 max-w-md mx-auto text-sm leading-relaxed">
                  Upload any plated dish photo. Our AI analyzes composition, symmetry, garnish, sauce balance, and restaurant-style aesthetics.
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
                      Upload Photo
                    </motion.span>
                  </label>
                  <button
                    onClick={(e) => { e.stopPropagation(); startAnalysis(); }}
                    className="flex items-center gap-2 bg-white border border-[#E8E5DF] text-[#6B6560] hover:text-[#2D5016] hover:border-[#D1E4C0] px-8 py-4 rounded-full text-sm transition-all"
                  >
                    <Camera className="w-4 h-4" />
                    Use Demo Photo
                  </button>
                </div>
                <p className="text-[#A39C96] text-xs mt-6">Supports JPG, PNG, HEIC · Max 20MB · Fully private</p>
              </div>

              <div>
                <h3 className="text-[#1C1917] font-semibold mb-4 text-sm">What HOSTIFY Analyzes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { icon: '🎯', title: 'Composition',       desc: 'Plate zones, visual weight, negative space' },
                    { icon: '⚖️', title: 'Balance & Symmetry', desc: 'Visual harmony and intentional asymmetry' },
                    { icon: '✨', title: 'Garnish & Sauce',    desc: 'Placement, quantity, and artistic swooshes' },
                  ].map((item) => (
                    <div key={item.title} className="card p-5">
                      <div className="text-3xl mb-3">{item.icon}</div>
                      <h4 className="text-[#1C1917] font-medium text-sm mb-1">{item.title}</h4>
                      <p className="text-[#A39C96] text-xs">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Analyzing Phase */}
          {phase === 'analyzing' && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32"
            >
              <div className="relative mb-8">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="w-20 h-20 rounded-full border-2 border-[#D1E4C0] border-t-[#2D5016]"
                />
                <Eye className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 text-[#2D5016]" />
              </div>
              <h3
                className="text-[#1C1917] text-2xl mb-2"
                style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}
              >
                Analyzing Your Dish
              </h3>
              <p className="text-[#6B6560] text-sm text-center max-w-sm mb-8">
                Computer vision is scanning composition, balance, garnish placement, sauce distribution...
              </p>
              <div className="space-y-2 w-full max-w-xs">
                {['Scanning composition...', 'Measuring symmetry...', 'Analyzing garnish...', 'Generating feedback...'].map((s, i) => (
                  <motion.div
                    key={s}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.6 }}
                    className="flex items-center gap-3"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.6 + 0.3 }}
                      className="w-1.5 h-1.5 rounded-full bg-[#2D5016]"
                    />
                    <span className="text-xs text-[#6B6560]">{s}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Result Phase */}
          {phase === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Overall Score */}
                <div className="bg-[#2D5016] rounded-3xl p-8 text-center">
                  <Trophy className="w-10 h-10 text-white/60 mx-auto mb-4" />
                  <div
                    className="text-7xl text-white mb-2"
                    style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
                  >
                    {displayAnalysis.overallScore}
                  </div>
                  <div className="text-white font-semibold text-lg mb-1">{displayAnalysis.label}</div>
                  <div className="flex items-center justify-center gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < 4 ? 'text-white fill-white' : 'text-white/20'}`} />
                    ))}
                  </div>
                  <p className="text-white/60 text-xs leading-relaxed">{displayAnalysis.restaurantComparison}</p>
                </div>

                {/* Score breakdown */}
                <div className="card p-6 md:col-span-2">
                  <h3 className="text-[#1C1917] font-semibold mb-5 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#2D5016]" />
                    Score Breakdown
                  </h3>
                  <div className="space-y-4">
                    {displayAnalysis.breakdown.map((item, i) => (
                      <div key={item.label}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-[#6B6560]">{item.label}</span>
                          <span className="text-sm font-bold text-[#2D5016]">{item.score}</span>
                        </div>
                        <div className="h-1.5 bg-[#E8E5DF] rounded-full overflow-hidden mb-1">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.score}%` }}
                            transition={{ duration: 1, delay: i * 0.1 }}
                            className="h-full rounded-full bg-[#2D5016]"
                          />
                        </div>
                        <p className="text-xs text-[#A39C96]">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Improvements */}
              <div className="card p-6">
                <h3 className="text-[#1C1917] font-semibold mb-5 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#6B6560]" />
                  AI Improvement Guide
                </h3>
                <div className="space-y-4">
                  {displayAnalysis.improvements.map((item) => {
                    const cfg = priorityConfig[item.priority];
                    return (
                      <div key={item.aspect} className="flex items-start gap-4 p-4 bg-[#FAFAF8] rounded-2xl">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold border ${cfg.bg} ${cfg.border} ${cfg.color}`}>
                          {cfg.label}
                        </div>
                        <div>
                          <p className="text-[#1C1917] font-medium text-sm mb-1">{item.aspect}</p>
                          <p className="text-[#6B6560] text-sm leading-relaxed">{item.suggestion}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 text-[#2D5016] text-sm mt-4">
                  <CheckCircle className="w-4 h-4" />
                  <span>Analysis complete — {displayAnalysis.improvements.length} improvements identified</span>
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
                  Analyze Another Dish
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 btn-primary justify-center py-4 rounded-2xl"
                >
                  Share My Score
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Footer />
    </div>
  );
}
