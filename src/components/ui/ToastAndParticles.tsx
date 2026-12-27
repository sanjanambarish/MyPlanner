import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sprout, X } from 'lucide-react';
import { useBloomStore } from '@/store/useBloomStore';
import { SPRING_GENTLE } from '@/lib/motion';

export const ToastAndParticles: React.FC = () => {
  const toasts = useBloomStore((s) => s.toasts);
  const dismissToast = useBloomStore((s) => s.dismissToast);

  return (
    <>
      {/* Encouraging Floating Linen Toasts (Bottom-Left so Bottom-Right belongs to 3D Pip!) */}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-24 left-4 z-[85] flex flex-col gap-2.5 lg:bottom-6 lg:left-6"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={SPRING_GENTLE}
              className="pointer-events-auto flex items-start gap-3 rounded-organic-md border border-border-subtle bg-canvas-card/95 backdrop-blur-md px-4 py-3 shadow-bloom-md min-w-[260px] max-w-xs"
            >
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sage-600">
                <Sprout className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink-900 leading-snug">{toast.title}</p>
                {toast.subtitle ? (
                  <p className="mt-0.5 text-xs text-ink-500 truncate">{toast.subtitle}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss message"
                className="rounded-full p-1 text-ink-400 hover:bg-canvas-subtle hover:text-ink-700 cursor-pointer bloom-focus"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
};
