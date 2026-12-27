import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { EASE_ORGANIC } from '@/lib/motion';

interface ProgressRingProps {
  value: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  tone?: 'sage' | 'peach' | 'sky' | 'amber' | 'lavender';
  showAura?: boolean;
  children?: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}

const TONE_GRADIENTS: Record<NonNullable<ProgressRingProps['tone']>, [string, string]> = {
  sage: ['hsl(var(--sage-500))', 'hsl(var(--sage-300))'],
  peach: ['hsl(var(--peach-500))', 'hsl(var(--amber-400))'],
  sky: ['hsl(var(--sky-500))', 'hsl(var(--sky-400))'],
  amber: ['hsl(var(--amber-500))', 'hsl(var(--peach-400))'],
  lavender: ['hsl(var(--lavender-500))', 'hsl(var(--lavender-400))'],
};

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  size = 220,
  strokeWidth = 14,
  tone = 'sage',
  showAura = false,
  children,
  className,
  ariaLabel = 'Completion progress',
}) => {
  const gradientId = React.useId();
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const [startColor, endColor] = TONE_GRADIENTS[tone];

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      style={{ width: size, height: size }}
      className={cn('relative inline-flex items-center justify-center select-none', className)}
    >
      {showAura ? (
        <div
          aria-hidden="true"
          className="absolute inset-3 rounded-full animate-breathe-slow blur-2xl opacity-45 pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${startColor} 0%, transparent 70%)`,
          }}
        />
      ) : null}

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 transform overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={startColor} />
            <stop offset="100%" stopColor={endColor} />
          </linearGradient>
        </defs>

        {/* Soft organic track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--border-subtle))"
          strokeWidth={strokeWidth}
          className="opacity-70"
        />

        {/* Animated progress arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.85, ease: EASE_ORGANIC }}
        />
      </svg>

      {children ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
          {children}
        </div>
      ) : null}
    </div>
  );
};
