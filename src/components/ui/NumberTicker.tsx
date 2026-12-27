import * as React from 'react';
import gsap from 'gsap';
import { cn } from '@/lib/utils';

interface NumberTickerProps {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  duration?: number;
  locale?: string;
  className?: string;
}

export const NumberTicker: React.FC<NumberTickerProps> = ({
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
  duration = 0.65,
  locale = 'en-IN',
  className,
}) => {
  const spanRef = React.useRef<HTMLSpanElement>(null);
  const currentObj = React.useRef({ val: value });

  React.useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !spanRef.current) {
      currentObj.current.val = value;
      if (spanRef.current) {
        spanRef.current.textContent = `${prefix}${value.toFixed(decimals)}${suffix}`;
      }
      return;
    }

    const tween = gsap.to(currentObj.current, {
      val: value,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        if (spanRef.current) {
          const formatted =
            decimals > 0
              ? currentObj.current.val.toFixed(decimals)
              : Math.round(currentObj.current.val).toLocaleString(locale);
          spanRef.current.textContent = `${prefix}${formatted}${suffix}`;
        }
      },
    });

    return () => {
      tween.kill();
    };
  }, [value, prefix, suffix, decimals, duration, locale]);

  const initialFormatted =
    decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString(locale);

  return (
    <span ref={spanRef} className={cn('tabular-nums font-mono', className)}>
      {prefix}
      {initialFormatted}
      {suffix}
    </span>
  );
};
