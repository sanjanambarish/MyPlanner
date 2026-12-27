import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { Sprout } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'flex h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-4 py-2 text-sm text-ink-900 placeholder:text-ink-400 transition-all focus:bg-canvas-card focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/25 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[96px] w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 transition-all focus:bg-canvas-card focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/25 disabled:cursor-not-allowed disabled:opacity-50 resize-none',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors bloom-focus disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-sage-500 data-[state=unchecked]:bg-border-strong/70',
      className
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb className="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-md ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0" />
  </SwitchPrimitive.Root>
));
Switch.displayName = SwitchPrimitive.Root.displayName;

export const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn('relative flex w-full touch-none select-none items-center cursor-pointer', className)}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-canvas-subtle border border-border-subtle">
      <SliderPrimitive.Range className="absolute h-full bg-sage-500" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb className="block h-5 w-5 rounded-full border-2 border-sage-500 bg-canvas-card shadow-bloom-xs transition-transform hover:scale-110 bloom-focus" />
  </SliderPrimitive.Root>
));
Slider.displayName = SliderPrimitive.Root.displayName;

interface PebbleBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'sage' | 'peach' | 'amber' | 'sky' | 'lavender' | 'neutral';
}

const BADGE_TONES: Record<NonNullable<PebbleBadgeProps['tone']>, string> = {
  sage: 'bg-sage-100/80 text-sage-700 border-sage-200/80 dark:text-sage-600',
  peach: 'bg-peach-100/80 text-peach-600 border-peach-200/80',
  amber: 'bg-amber-100/80 text-amber-500 border-amber-400/30',
  sky: 'bg-sky-100/80 text-sky-500 border-sky-400/30',
  lavender: 'bg-lavender-100/80 text-lavender-500 border-lavender-400/30',
  neutral: 'bg-canvas-subtle text-ink-700 border-border-subtle',
};

export const PebbleBadge: React.FC<PebbleBadgeProps> = ({
  tone = 'neutral',
  className,
  children,
  ...props
}) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap',
      BADGE_TONES[tone],
      className
    )}
    {...props}
  >
    {children}
  </span>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <div
    aria-hidden="true"
    className={cn(
      'rounded-organic-md bg-gradient-to-r from-canvas-subtle via-canvas-card to-canvas-subtle bg-[length:200%_100%] animate-shimmer',
      className
    )}
  />
);

interface EmptySanctuaryProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptySanctuary = React.forwardRef<HTMLDivElement, EmptySanctuaryProps>(
  ({ title, description, action, icon }, ref) => (
  <div ref={ref} className="flex flex-col items-center justify-center rounded-organic-lg border border-dashed border-border-strong/70 bg-canvas-subtle/40 px-6 py-10 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sage-100 text-sage-600">
      {icon ?? <Sprout className="h-5 w-5" />}
    </div>
    <h4 className="font-serif text-lg font-medium text-ink-900">{title}</h4>
    <p className="mt-1 max-w-xs text-sm text-ink-500 leading-relaxed">{description}</p>
    {action ? <div className="mt-4">{action}</div> : null}
  </div>
  )
);
EmptySanctuary.displayName = 'EmptySanctuary';
