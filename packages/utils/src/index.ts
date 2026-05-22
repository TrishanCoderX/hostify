import type { DifficultyLevel, SubscriptionTier } from '@hostify/types';

// ─── Time Formatters ──────────────────────────────────────────────────────────

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function formatSeconds(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatCountdown(seconds: number): { hours: number; minutes: number; seconds: number } {
  return {
    hours: Math.floor(seconds / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

// ─── Currency ────────────────────────────────────────────────────────────────

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

// ─── Score Helpers ────────────────────────────────────────────────────────────

export function getScoreColor(score: number): string {
  if (score >= 90) return '#FFD700';
  if (score >= 75) return '#22C55E';
  if (score >= 60) return '#F59E0B';
  return '#EF4444';
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Michelin-Worthy';
  if (score >= 75) return 'Restaurant Grade';
  if (score >= 60) return 'Home Chef';
  return 'Needs Polish';
}

// ─── Difficulty ───────────────────────────────────────────────────────────────

export function getDifficultyColor(level: DifficultyLevel): string {
  const map: Record<DifficultyLevel, string> = {
    easy: '#22C55E',
    medium: '#F59E0B',
    hard: '#EF4444',
    chef: '#A855F7',
  };
  return map[level];
}

export function getDifficultyLabel(level: DifficultyLevel): string {
  const map: Record<DifficultyLevel, string> = {
    easy: 'Effortless',
    medium: 'Home Chef',
    hard: 'Ambitious',
    chef: 'Masterclass',
  };
  return map[level];
}

// ─── Subscription ────────────────────────────────────────────────────────────

export function getTierColor(tier: SubscriptionTier): string {
  const map: Record<SubscriptionTier, string> = {
    free: '#6B7280',
    premium: '#F59E0B',
    elite: '#A855F7',
  };
  return map[tier];
}

// ─── Random Helpers ──────────────────────────────────────────────────────────

export function generateGuestQRCode(eventId: string): string {
  return `https://hostify.app/feedback/${eventId}`;
}

export function generateEventSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

// ─── Array Helpers ────────────────────────────────────────────────────────────

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

// ─── Validation ───────────────────────────────────────────────────────────────

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// ─── Date Helpers ─────────────────────────────────────────────────────────────

export function getRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}
