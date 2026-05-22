'use client';

import { useState } from 'react';
import type { AIPlatingAnalysis } from '@hostify/types';
import { aiApi } from '@/lib/api';

export function usePlatingAnalysis() {
  const [analysis, setAnalysis] = useState<AIPlatingAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = async (file: File) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await aiApi.analyzePlating(file);
      setAnalysis(result);
      return result;
    } catch (err) {
      setError((err as Error).message);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setAnalysis(null);
    setError(null);
  };

  return { analysis, isAnalyzing, error, analyze, reset };
}
