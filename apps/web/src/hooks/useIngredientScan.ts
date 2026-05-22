'use client';

import { useState } from 'react';
import type { AIIngredientScan } from '@hostify/types';
import { aiApi } from '@/lib/api';

export function useIngredientScan() {
  const [scan, setScan] = useState<AIIngredientScan | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scanImage = async (file: File, params?: { guestCount?: number; preferredCuisine?: string }) => {
    setIsScanning(true);
    setError(null);
    try {
      const result = await aiApi.scanIngredients(file, params);
      setScan(result);
      return result;
    } catch (err) {
      setError((err as Error).message);
      return null;
    } finally {
      setIsScanning(false);
    }
  };

  const reset = () => {
    setScan(null);
    setError(null);
  };

  return { scan, isScanning, error, scanImage, reset };
}
