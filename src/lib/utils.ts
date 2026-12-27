import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

const LEVEL_TITLES = [
  'Morning Seed',
  'Dewdrop Sprout',
  'Sunlit Seedling',
  'Tender Fern',
  'Garden Sage',
  'Blooming Meadow',
  'Canopy Keeper',
  'Sunlit Conservatory',
  'Ancient Grove',
];

export function getLevelInfo(xp: number): LevelInfo {
  const xpPerLevel = 250;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  return {
    level,
    title,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent,
  };
}

export function getTimeGreeting(name = ''): {
  greeting: string;
  period: 'morning' | 'afternoon' | 'evening';
  subtitle: string;
} {
  const hour = new Date().getHours();
  const nameSuffix = name.trim() ? `, ${name.trim()}` : '';
  if (hour < 12) {
    return {
      greeting: `Good morning${nameSuffix}`,
      period: 'morning',
      subtitle: 'Let the day unfold gently — one intentional step at a time.',
    };
  }
  if (hour < 17) {
    return {
      greeting: `Good afternoon${nameSuffix}`,
      period: 'afternoon',
      subtitle: 'Your rhythm is steady. Breathe, hydrate, and tend to what matters.',
    };
  }
  return {
    greeting: `Good evening${nameSuffix}`,
    period: 'evening',
    subtitle: 'The day is softening. Celebrate what bloomed and release the rest.',
  };
}

export function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const displayHour = whole % 12 === 0 ? 12 : whole % 12;
  const displayMins = mins === 0 ? '' : `:${String(mins).padStart(2, '0')}`;
  return `${displayHour}${displayMins} ${suffix}`;
}
