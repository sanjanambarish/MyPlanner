import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SPRING_TACTILE } from '@/lib/motion';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors cursor-pointer select-none bloom-focus disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-sage-500 text-white shadow-bloom-glow-sage hover:bg-sage-600 active:bg-sage-700',
        warm:
          'bg-peach-500 text-white shadow-bloom-glow-peach hover:bg-peach-600',
        soft:
          'bg-canvas-subtle text-ink-900 border border-border-subtle shadow-bloom-xs hover:bg-sage-50 hover:border-sage-200',
        surface:
          'bg-canvas-card text-ink-900 border border-border-subtle shadow-bloom-sm hover:border-border-strong',
        ghost:
          'text-ink-700 hover:text-ink-900 hover:bg-canvas-subtle/80',
        glass:
          'bg-canvas-card/75 backdrop-blur-md text-ink-900 border border-border-subtle/80 shadow-bloom-sm hover:bg-canvas-card/95',
      },
      size: {
        sm: 'h-9 px-3.5 text-xs rounded-full',
        md: 'h-11 px-5 text-sm rounded-full',
        lg: 'h-12 px-6 text-base rounded-full',
        icon: 'h-10 w-10 rounded-full',
        'icon-sm': 'h-8 w-8 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, isLoading = false, children, disabled, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    return (
      <motion.button
        ref={ref}
        whileHover={disabled || isLoading ? undefined : { y: -1.5 }}
        whileTap={disabled || isLoading ? undefined : { scale: 0.96, y: 0.5 }}
        transition={SPRING_TACTILE}
        disabled={disabled || isLoading}
        className={cn(buttonVariants({ variant, size, className }))}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {children}
      </motion.button>
    );
  }
);
Button.displayName = 'Button';
