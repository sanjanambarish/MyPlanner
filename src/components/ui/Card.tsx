import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { cardItemVariants, SPRING_GENTLE } from '@/lib/motion';

interface OrganicCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  spotlightColor?: string;
  elevated?: boolean;
  noPadding?: boolean;
  initial?: React.ComponentProps<typeof motion.div>['initial'];
}

export const OrganicCard = React.forwardRef<HTMLDivElement, OrganicCardProps>(
  (
    {
      className,
      children,
      interactive = false,
      spotlightColor = 'rgba(75, 123, 88, 0.08)',
      elevated = false,
      noPadding = false,
      initial,
      onMouseMove,
      style,
      ...props
    },
    ref
  ) => {
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
      onMouseMove?.(e);
    };

    return (
      <motion.div
        ref={ref}
        initial={initial}
        variants={cardItemVariants}
        whileHover={interactive ? { y: -3 } : undefined}
        transition={SPRING_GENTLE}
        onMouseMove={handleMouseMove}
        style={
          {
            '--spot-color': spotlightColor,
            ...style,
          } as React.ComponentProps<typeof motion.div>['style']
        }
        className={cn(
          'bloom-organic-card group relative overflow-hidden rounded-organic-lg border border-border-subtle/80 transition-shadow duration-300',
          'before:pointer-events-none before:absolute before:-inset-px before:z-0 before:rounded-organic-lg before:opacity-0 before:transition-opacity before:duration-500 hover:before:opacity-100',
          'before:[background:radial-gradient(360px_circle_at_var(--spot-x,50%)_var(--spot-y,50%),var(--spot-color),transparent_80%)]',
          '[&>*]:relative [&>*]:z-10',
          elevated
            ? 'bg-canvas-elevated shadow-bloom-md'
            : 'bg-canvas-card/92 backdrop-blur-md shadow-bloom-sm hover:shadow-bloom-md',
          !noPadding && 'p-5 sm:p-6',
          interactive && 'cursor-pointer',
          className
        )}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.div>)}
      >
        {children}
      </motion.div>
    );
  }
);
OrganicCard.displayName = 'OrganicCard';
