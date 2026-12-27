import * as React from 'react';
import { format } from 'date-fns';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Clock,
  Flower2,
  Footprints,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Moon,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import { Penguin3DModel, type PenguinActionState } from './Penguin3DModel';
import { useBloomStore } from '@/store/useBloomStore';
import { THEME_REGISTRY } from '@/lib/themes';
import { soundscape } from '@/lib/soundscape';
import { cn, formatHour } from '@/lib/utils';
import { SPRING_GENTLE, SPRING_TACTILE } from '@/lib/motion';

interface ScheduledReminder {
  id: string;
  text: string;
  dueAt: number;
}

interface SpeechBubbleData {
  id: string;
  text: string;
  badge?: string;
  ctaLabel?: string;
  onCta?: () => void;
}

const PET_LINES = [
  'Peep-peep! Hehe, my fluffy belly tickles!',
  'I picked this little white daisy just so you smile today!',
  'You’re doing wonderfully. One gentle step at a time!',
  'Fluff check: 100% cozy and proud of you!',
  'Whenever things feel busy, look down here and take a slow breath with me.',
];

const GIFT_LINES = [
  'This daisy is for you — remember that rest is productive too.',
  'A tiny bloom for your desk! Drink some water and be kind to yourself.',
  'Even small progress waters deep roots. You’ve got this!',
];

export const LivingPenguinCompanion: React.FC = () => {
  const userName = useBloomStore((s) => s.userName);
  const xp = useBloomStore((s) => s.xp);
  const waterMl = useBloomStore((s) => s.waterMl);
  const waterGoalMl = useBloomStore((s) => s.waterGoalMl);
  const addWater = useBloomStore((s) => s.addWater);
  const tasks = useBloomStore((s) => s.tasks);
  const events = useBloomStore((s) => s.events);
  const supplements = useBloomStore((s) => s.supplements);
  const mood = useBloomStore((s) => s.mood);
  const theme = useBloomStore((s) => s.theme);
  const setThemeStudioOpen = useBloomStore((s) => s.setThemeStudioOpen);
  const soundEnabled = useBloomStore((s) => s.soundEnabled);
  const activeRoute = useBloomStore((s) => s.activeRoute);
  const setRoute = useBloomStore((s) => s.setRoute);
  const setFocusTask = useBloomStore((s) => s.setFocusTask);
  const companionOpen = useBloomStore((s) => s.companionOpen);
  const setCompanionOpen = useBloomStore((s) => s.setCompanionOpen);
  const awardXp = useBloomStore((s) => s.awardXp);

  const [action, setAction] = React.useState<PenguinActionState>('wave');
  const [walkOffsetX, setWalkOffsetX] = React.useState(0); // Negative values move Pip left along the bottom
  const [walkDirection, setWalkDirection] = React.useState<-1 | 0 | 1>(0);
  const [roamEnabled, setRoamEnabled] = React.useState(true);
  const [pointerNorm, setPointerNorm] = React.useState({ x: 0, y: 0 });
  const [bondCount, setBondCount] = React.useState(5);
  const [floatingHearts, setFloatingHearts] = React.useState<number[]>([]);
  const [menuExpanded, setMenuExpanded] = React.useState(false);
  const [reminderPopoverOpen, setReminderPopoverOpen] = React.useState(false);
  const [reminderInput, setReminderInput] = React.useState('');
  const [reminders, setReminders] = React.useState<ScheduledReminder[]>([]);
  const [nowTick, setNowTick] = React.useState(Date.now());
  const [breathePhase, setBreathePhase] = React.useState<'inhale' | 'exhale' | null>(null);

  const [bubble, setBubble] = React.useState<SpeechBubbleData | null>({
    id: 'init-hi',
    badge: 'Pip says Hi!',
    text: `Peep! Hi ${userName}! I’m Pip—I brought you a daisy and I’ll stay right here to cheer you on & send gentle reminders!`,
    ctaLabel: 'Wave back 👋',
  });

  const actionTimeoutRef = React.useRef<number | null>(null);
  const bubbleTimeoutRef = React.useRef<number | null>(null);
  const prevXpRef = React.useRef(xp);
  const prevThemeRef = React.useRef(theme);
  const reminderCycleIdx = React.useRef(0);

  const triggerTemporaryAction = React.useCallback(
    (nextAction: PenguinActionState, durationMs = 2800) => {
      if (action === 'sleep' && nextAction !== 'wave') return;
      if (actionTimeoutRef.current) window.clearTimeout(actionTimeoutRef.current);
      setAction(nextAction);
      actionTimeoutRef.current = window.setTimeout(() => {
        setAction((curr) => (curr === 'sleep' ? 'sleep' : 'idle'));
      }, durationMs);
    },
    [action]
  );

  const showBubble = React.useCallback(
    (nextBubble: SpeechBubbleData, autoHideMs = 9500) => {
      if (bubbleTimeoutRef.current) window.clearTimeout(bubbleTimeoutRef.current);
      setBubble(nextBubble);
      if (autoHideMs > 0) {
        bubbleTimeoutRef.current = window.setTimeout(() => {
          setBubble((curr) => (curr?.id === nextBubble.id ? null : curr));
        }, autoHideMs);
      }
    },
    []
  );

  // Initial friendly greeting wave timeout
  React.useEffect(() => {
    const t = window.setTimeout(() => {
      setAction('idle');
    }, 3400);
    const b = window.setTimeout(() => {
      setBubble((curr) => (curr?.id === 'init-hi' ? null : curr));
    }, 10500);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(b);
    };
  }, []);

  // Track subtle mouse pointer so Pip softly looks toward cursor
  React.useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.82) * 1.4;
      const ny = (e.clientY / window.innerHeight - 0.82) * 1.4;
      setPointerNorm({
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // React warmly whenever the user switches themes!
  React.useEffect(() => {
    if (prevThemeRef.current !== theme) {
      prevThemeRef.current = theme;
      const def = THEME_REGISTRY[theme];
      if (def && action !== 'sleep') {
        soundscape.playPenguinPeep('happy', soundEnabled);
        triggerTemporaryAction('wave', 2800);
        showBubble(
          {
            id: `theme-${theme}-${Date.now()}`,
            badge: `Theme · ${def.name}`,
            text: def.companionGreeting,
            ctaLabel: theme === 'avocado' ? 'Pick Backdrop 🎨' : undefined,
            onCta: theme === 'avocado' ? () => setThemeStudioOpen(true) : undefined,
          },
          7500
        );
      }
    }
  }, [theme, action, soundEnabled, triggerTemporaryAction, showBubble, setThemeStudioOpen]);
  // React automatically with a 3D celebration hop whenever user earns XP anywhere in Bloomday!
  React.useEffect(() => {
    if (xp > prevXpRef.current) {
      const diff = xp - prevXpRef.current;
      prevXpRef.current = xp;
      if (action !== 'sleep') {
        triggerTemporaryAction('celebrate', 2600);
        setFloatingHearts((h) => [...h.slice(-4), Date.now()]);
        showBubble(
          {
            id: `xp-${Date.now()}`,
            badge: `Yay! +${diff} XP`,
            text: `Peep-peep!! Look at you blooming, ${userName}! Every gentle win counts!`,
          },
          5500
        );
      }
    } else {
      prevXpRef.current = xp;
    }
  }, [xp, userName, action, triggerTemporaryAction, showBubble]);

  // Waddle Walk Sequence along the bottom of the screen!
  const goForAWaddleWalk = React.useCallback(() => {
    if (action === 'sleep' || action === 'breathe') return;
    const maxDistance =
      typeof window !== 'undefined'
        ? Math.min(380, Math.max(120, window.innerWidth - 280))
        : 220;
    const targetLeft = -Math.round(90 + Math.random() * (maxDistance - 80));

    setAction('walk');
    setWalkDirection(-1);
    setWalkOffsetX(targetLeft);

    // Reach destination -> pause & wave Hi -> waddle back home!
    const t1 = window.setTimeout(() => {
      setWalkDirection(0);
      setAction('wave');
      soundscape.playPenguinPeep('hi', soundEnabled);
    }, 2800);

    const t2 = window.setTimeout(() => {
      setAction('walk');
      setWalkDirection(1);
      setWalkOffsetX(0);
    }, 4500);

    const t3 = window.setTimeout(() => {
      setWalkDirection(0);
      setAction('idle');
    }, 7300);

    actionTimeoutRef.current = t3;
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [action, soundEnabled]);

  // Autonomous periodic waddle strolls every ~44 seconds when Roam Mode is enabled
  React.useEffect(() => {
    if (!roamEnabled || action === 'sleep' || activeRoute === 'focus') return;
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      goForAWaddleWalk();
    }, 44000);
    return () => window.clearInterval(interval);
  }, [roamEnabled, action, activeRoute, goForAWaddleWalk]);

  // Build Smart Context-Aware Gentle Reminder
  const triggerSmartReminder = React.useCallback(() => {
    if (action === 'sleep') return;
    const idx = reminderCycleIdx.current % 4;
    reminderCycleIdx.current += 1;

    soundscape.playPenguinPeep('remind', soundEnabled);
    triggerTemporaryAction('wave', 2600);

    const todayISO = format(new Date(), 'yyyy-MM-dd');
    const openTasks = tasks.filter(
      (task) => !task.completed && (!task.dueDate || task.dueDate <= todayISO)
    );
    const openTask = openTasks.find((task) => task.essential) ?? openTasks[0];
    const untakenSup = supplements.find((s) => !s.taken);
    const nowHour = new Date().getHours() + new Date().getMinutes() / 60;
    const upcomingEvent = events
      .filter((e) => e.dayOffset === 0 && e.startHour + e.durationHours >= nowHour)
      .sort((a, b) => a.startHour - b.startHour)[0];

    if (idx === 0 && waterMl < waterGoalMl) {
      showBubble({
        id: `rem-water-${Date.now()}`,
        badge: 'Hydration Reminder',
        text: `Peep! Your carafe is at ${waterMl}ml of ${waterGoalMl}ml. Want to take a refreshing sip of water together?`,
        ctaLabel: 'Sip +250ml 💧',
        onCta: () => {
          addWater(250);
          triggerTemporaryAction('celebrate', 2500);
        },
      });
      return;
    }

    if (idx === 1 && upcomingEvent) {
      showBubble({
        id: `rem-ev-${Date.now()}`,
        badge: 'Schedule Whisper',
        text: `Friendly heads-up: “${upcomingEvent.title}” is on your rhythm around ${formatHour(
          upcomingEvent.startHour
        )}. No rush at all!`,
        ctaLabel: 'View Calendar',
        onCta: () => {
          setRoute('calendar');
          setBubble(null);
        },
      });
      return;
    }

    if (idx === 2 && openTask) {
      showBubble({
        id: `rem-task-${Date.now()}`,
        badge: 'Gentle Nudge',
        text:
          mood === 'tired' || mood === 'tender'
            ? `Since today feels ${mood}, even 10 calm minutes on “${openTask.title}” is plenty!`
            : `Want me to sit quietly beside you while you focus on “${openTask.title}”?`,
        ctaLabel: 'Focus Together',
        onCta: () => {
          setFocusTask(openTask.id);
          setRoute('focus');
          setBubble(null);
        },
      });
      return;
    }

    if (untakenSup) {
      showBubble({
        id: `rem-sup-${Date.now()}`,
        badge: 'Self-Care Reminder',
        text: `Have you taken your ${untakenSup.name} (${untakenSup.dosage}) yet, or stretched your shoulders?`,
        ctaLabel: 'Open Health Tray',
        onCta: () => {
          setRoute('health');
          setBubble(null);
        },
      });
      return;
    }

    showBubble({
      id: `rem-posture-${Date.now()}`,
      badge: 'Posture & Breath Check',
      text: 'Quick cozy check-in: unclench your jaw, drop your shoulders, and blink softly three times!',
      ctaLabel: 'Breathe with Pip',
      onCta: () => startGuidedBreathing(),
    });
  }, [
    action,
    soundEnabled,
    tasks,
    supplements,
    events,
    waterMl,
    waterGoalMl,
    mood,
    addWater,
    setRoute,
    setFocusTask,
    triggerTemporaryAction,
    showBubble,
  ]);

  // Periodic gentle smart reminders every 52 seconds (paused in immersive focus or sleep)
  React.useEffect(() => {
    if (action === 'sleep' || activeRoute === 'focus') return;
    const timer = window.setInterval(() => {
      if (document.hidden || reminderPopoverOpen) return;
      triggerSmartReminder();
    }, 52000);
    return () => window.clearInterval(timer);
  }, [action, activeRoute, reminderPopoverOpen, triggerSmartReminder]);

  // Custom User Countdown Reminders Ticker (1s resolution)
  React.useEffect(() => {
    if (reminders.length === 0) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setNowTick(now);
      const due = reminders.filter((r) => r.dueAt <= now);
      if (due.length > 0) {
        setReminders((prev) => prev.filter((r) => r.dueAt > now));
        const firstDue = due[0];
        if (action === 'sleep') setAction('idle');
        soundscape.playPenguinPeep('happy', soundEnabled);
        triggerTemporaryAction('celebrate', 3400);
        showBubble(
          {
            id: `custom-due-${Date.now()}`,
            badge: '⏰ Your Pip Reminder!',
            text: `Peep-peep! ${userName}, you asked me to remind you: “${firstDue.text}”`,
            ctaLabel: 'Thank you, Pip! +10 XP',
            onCta: () => {
              awardXp(10, undefined, 'Reminder completed with Pip');
              setBubble(null);
            },
          },
          18000
        );
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [reminders, action, soundEnabled, userName, awardXp, triggerTemporaryAction, showBubble]);

  // Handlers for Interactive Pet Controls
  const handlePetPenguin = () => {
    if (action === 'sleep') {
      setAction('wave');
      soundscape.playPenguinPeep('hi', soundEnabled);
      showBubble({
        id: `wake-${Date.now()}`,
        badge: 'Yawn... Awake!',
        text: `Good to see you, ${userName}! My nap was so cozy—what shall we tend to next?`,
      });
      window.setTimeout(() => setAction('idle'), 2600);
      return;
    }

    setBondCount((c) => c + 1);
    setFloatingHearts((h) => [...h.slice(-5), Date.now()]);
    soundscape.playPenguinPeep('happy', soundEnabled);
    triggerTemporaryAction('celebrate', 2200);

    const line = PET_LINES[bondCount % PET_LINES.length];
    showBubble(
      {
        id: `pet-${Date.now()}`,
        badge: `Bond ♥ ${bondCount + 1}`,
        text: line,
      },
      6500
    );
  };

  const handleSayHi = () => {
    if (action === 'sleep') setAction('idle');
    soundscape.playPenguinPeep('hi', soundEnabled);
    triggerTemporaryAction('wave', 2600);
    showBubble({
      id: `hi-${Date.now()}`,
      badge: 'Pip waves Hi!',
      text: `Hi ${userName}! Have you sipped water recently? I’m right here whenever you want a reminder, a waddle break, or a daisy smile!`,
      ctaLabel: 'Send Smart Reminder',
      onCta: () => triggerSmartReminder(),
    });
  };

  const handleOfferDaisy = () => {
    if (action === 'sleep') setAction('idle');
    soundscape.playPenguinPeep('happy', soundEnabled);
    setFloatingHearts((h) => [...h.slice(-5), Date.now()]);
    triggerTemporaryAction('gift', 3200);
    const giftText = GIFT_LINES[Math.floor(Math.random() * GIFT_LINES.length)];
    showBubble({
      id: `gift-${Date.now()}`,
      badge: '🌼 A Daisy From Pip',
      text: giftText,
    });
  };

  const startGuidedBreathing = () => {
    if (actionTimeoutRef.current) window.clearTimeout(actionTimeoutRef.current);
    setAction('breathe');
    setBreathePhase('inhale');
    soundscape.playChime('water', soundEnabled);

    showBubble(
      {
        id: `breathe-${Date.now()}`,
        badge: '🌬️ Mindful Breath Together',
        text: 'Watch my tummy & glowing sage ring — inhale slowly for 4 seconds, exhale softly for 4 seconds...',
      },
      16000
    );

    const phaseInterval = window.setInterval(() => {
      setBreathePhase((p) => (p === 'inhale' ? 'exhale' : 'inhale'));
    }, 4000);

    actionTimeoutRef.current = window.setTimeout(() => {
      window.clearInterval(phaseInterval);
      setBreathePhase(null);
      setAction('idle');
      soundscape.playPenguinPeep('happy', soundEnabled);
      showBubble(
        {
          id: `breathe-done-${Date.now()}`,
          badge: 'Calm Restored',
          text: 'Ahhh, doesn’t that feel lighter? Proud of you for pausing!',
        },
        5500
      );
    }, 16000);
  };

  const handleScheduleCustomReminder = (seconds: number, customText?: string) => {
    const label = (customText ?? reminderInput).trim() || 'Stretch shoulders & drink water';
    const newRem: ScheduledReminder = {
      id: `r-${Date.now()}`,
      text: label,
      dueAt: Date.now() + seconds * 1000,
    };
    setReminders((prev) => [...prev, newRem]);
    setReminderInput('');
    setReminderPopoverOpen(false);
    soundscape.playPenguinPeep('hi', soundEnabled);
    triggerTemporaryAction('wave', 2000);
    showBubble(
      {
        id: `rem-set-${Date.now()}`,
        badge: 'Reminder Guarded by Pip',
        text: `Got it! I’ll waddle over and chirp in ${
          seconds < 60 ? `${seconds} seconds` : `${Math.round(seconds / 60)} min`
        } for “${label}”!`,
      },
      5500
    );
  };

  const nextDueReminder = reminders.length > 0
    ? reminders.reduce((min, r) => (r.dueAt < min.dueAt ? r : min), reminders[0])
    : null;
  const secondsUntilNext = nextDueReminder
    ? Math.max(0, Math.ceil((nextDueReminder.dueAt - nowTick) / 1000))
    : null;

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setCompanionOpen(true)}
        aria-label="Chat with Pip"
        title="Chat with Pip"
        whileTap={{ scale: 0.94 }}
        className={cn(
          'fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-3 z-[65] h-12 w-12 overflow-hidden rounded-full border-2 border-canvas-card bg-canvas-card shadow-bloom-md sm:hidden',
          companionOpen && 'hidden'
        )}
      >
        <img
          src="/penguin-companion.jpg"
          alt=""
          className="h-full w-full object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border-2 border-canvas-card bg-sage-500"
        />
      </motion.button>

      <motion.div
      animate={{ x: walkOffsetX }}
      transition={{
        duration: action === 'walk' ? 2.75 : 0.6,
        ease: 'easeInOut',
      }}
      style={{
        right: companionOpen ? 'min(460px, 4vw)' : '14px',
      }}
      className={cn(
        'pointer-events-none fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[65] hidden flex-col items-end select-none transition-[right] duration-500 sm:bottom-[calc(6rem+env(safe-area-inset-bottom))] sm:flex xl:bottom-3',
        companionOpen && 'hidden'
      )}
    >
      {/* Floating Speech Bubble Above Pip */}
      <AnimatePresence mode="wait">
        {bubble ? (
          <motion.div
            key={bubble.id}
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={SPRING_GENTLE}
            className="pointer-events-auto relative mb-1.5 mr-2 max-h-[calc(100dvh-15rem)] w-[min(calc(100vw-1.5rem),18rem)] overflow-y-auto rounded-organic-lg border border-border-subtle bg-canvas-card/95 p-3.5 shadow-bloom-lg backdrop-blur-md sm:w-72"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-sage-100/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sage-700 dark:text-sage-600">
                <Sparkles className="h-2.5 w-2.5" />
                {bubble.badge ?? 'Pip · Living Companion'}
              </span>
              <button
                type="button"
                onClick={() => setBubble(null)}
                aria-label="Close penguin message"
                className="rounded-full p-0.5 text-ink-400 hover:bg-canvas-subtle hover:text-ink-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-xs text-ink-800 leading-relaxed">{bubble.text}</p>

            {breathePhase ? (
              <div className="mt-2 rounded-full bg-sage-50 px-3 py-1 text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-sage-600">
                {breathePhase === 'inhale' ? 'Inhale Gently…' : 'Exhale Softly…'}
              </div>
            ) : null}

            {bubble.ctaLabel ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_TACTILE}
                onClick={() => {
                  if (bubble.onCta) {
                    bubble.onCta();
                  } else {
                    handleSayHi();
                  }
                }}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-sage-500 px-3 py-1 text-[11px] font-medium text-white shadow-bloom-xs hover:bg-sage-600 cursor-pointer"
              >
                {bubble.ctaLabel}
              </motion.button>
            ) : null}

            {/* Speech Bubble Tail Pointing Down to Pip */}
            <span
              aria-hidden="true"
              className="absolute -bottom-2 right-14 h-4 w-4 rotate-45 border-b border-r border-border-subtle bg-canvas-card"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Custom Reminder Creator Popover */}
      <AnimatePresence>
        {reminderPopoverOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={SPRING_GENTLE}
            className="pointer-events-auto mb-2 mr-2 w-72 rounded-organic-lg border border-border-subtle bg-canvas-card p-4 shadow-bloom-lg"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-serif text-sm font-medium text-ink-900 flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 text-peach-500" /> Ask Pip to Remind You
              </span>
              <button
                type="button"
                onClick={() => setReminderPopoverOpen(false)}
                aria-label="Close reminder popover"
                className="rounded-full p-1 text-ink-400 hover:text-ink-900 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <input
              type="text"
              value={reminderInput}
              onChange={(e) => setReminderInput(e.target.value)}
              placeholder="e.g., Check tea kettle or stretch..."
              aria-label="Reminder message"
              className="w-full rounded-organic-sm border border-border-subtle bg-canvas-subtle/70 px-3 py-2 text-xs text-ink-900 placeholder:text-ink-400 focus:border-sage-500 focus:outline-none"
            />

            <div className="mt-2.5 grid grid-cols-4 gap-1.5">
              {[
                { label: '10s', sec: 10 },
                { label: '1m', sec: 60 },
                { label: '5m', sec: 300 },
                { label: '15m', sec: 900 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleScheduleCustomReminder(preset.sec)}
                  className="rounded-full border border-border-subtle bg-canvas-subtle py-1 text-[11px] font-mono font-medium text-ink-700 hover:border-sage-500 hover:bg-sage-50 hover:text-sage-700 cursor-pointer transition-colors"
                >
                  +{preset.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setReminderPopoverOpen(false);
                triggerSmartReminder();
              }}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-peach-50 border border-peach-200 py-1.5 text-[11px] font-medium text-peach-600 hover:bg-peach-100 cursor-pointer"
            >
              <Sparkles className="h-3 w-3" /> Give me a smart reminder now
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Floating Pet Hearts & Sleep zZz Overlay + 3D WebGL Penguin Stage */}
      <div
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setMenuExpanded(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setMenuExpanded(false);
        }}
        className="pointer-events-auto relative flex items-end gap-1"
      >
        {/* Expandable Quick-Action Pill Dock Beside Pip */}
        <AnimatePresence>
          {menuExpanded ? (
            <motion.div
              initial={{ opacity: 0, x: 14, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 12, scale: 0.92 }}
              transition={SPRING_GENTLE}
              className="mb-4 flex max-h-[min(65dvh,32rem)] flex-col gap-1.5 overflow-y-auto rounded-organic-lg border border-border-subtle bg-canvas-card/90 p-2 shadow-bloom-md backdrop-blur-md"
            >
              <button
                type="button"
                onClick={handleSayHi}
                title="Wave Hi"
                className="flex min-h-11 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-700 hover:bg-sage-50 hover:text-sage-700 cursor-pointer transition-colors"
              >
                <span>👋</span> Say Hi
              </button>

              <button
                type="button"
                onClick={goForAWaddleWalk}
                title="Send Pip for a waddle walk"
                className="flex min-h-11 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-700 hover:bg-sage-50 hover:text-sage-700 cursor-pointer transition-colors"
              >
                <Footprints className="h-3 w-3 text-sage-500" /> Waddle
              </button>

              <button
                type="button"
                onClick={() => setReminderPopoverOpen((o) => !o)}
                title="Set a reminder with Pip"
                className="flex min-h-11 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-700 hover:bg-peach-50 hover:text-peach-600 cursor-pointer transition-colors"
              >
                <Bell className="h-3 w-3 text-peach-500" /> Remind
              </button>

              <button
                type="button"
                onClick={handleOfferDaisy}
                title="Receive daisy encouragement"
                className="flex min-h-11 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-700 hover:bg-amber-50 hover:text-amber-500 cursor-pointer transition-colors"
              >
                <Flower2 className="h-3 w-3 text-amber-500" /> Daisy
              </button>

              <button
                type="button"
                onClick={startGuidedBreathing}
                title="20s guided breathing with Pip"
                className="flex min-h-11 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-700 hover:bg-sky-50 hover:text-sky-500 cursor-pointer transition-colors"
              >
                <Wind className="h-3 w-3 text-sky-500" /> Breathe
              </button>

              <button
                type="button"
                onClick={() => setCompanionOpen(!companionOpen)}
                title="Open full Bloomday Companion chat"
                className="flex min-h-11 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-700 hover:bg-sage-50 hover:text-sage-700 cursor-pointer transition-colors"
              >
                <MessageCircle className="h-3 w-3 text-sage-600" /> Chat
              </button>

              <div className="my-0.5 h-px bg-border-subtle" />

              <div className="flex items-center justify-between gap-1 px-1">
                <button
                  type="button"
                  onClick={() => setRoamEnabled((r) => !r)}
                  title={roamEnabled ? 'Auto-waddle enabled' : 'Stay perched in corner'}
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-mono cursor-pointer transition-colors',
                    roamEnabled
                      ? 'bg-sage-100 text-sage-700 dark:text-sage-600'
                      : 'bg-canvas-subtle text-ink-400'
                  )}
                >
                  {roamEnabled ? 'Roam ON' : 'Perch'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (action === 'sleep') {
                      handlePetPenguin();
                    } else {
                      setAction('sleep');
                      setBubble(null);
                    }
                  }}
                  title={action === 'sleep' ? 'Wake Pip' : 'Let Pip nap quietly'}
                  aria-label={action === 'sleep' ? 'Wake Pip' : 'Let Pip nap quietly'}
                  className={cn(
                    'rounded-full p-1 cursor-pointer transition-colors',
                    action === 'sleep'
                      ? 'bg-lavender-100 text-lavender-500'
                      : 'text-ink-400 hover:bg-canvas-subtle hover:text-ink-700'
                  )}
                >
                  <Moon className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* 3D Canvas Container for Pip */}
        <div
          className="relative h-24 w-24 cursor-pointer sm:h-36 sm:w-32 md:h-40 md:w-36 xl:h-44 xl:w-40"
          title="Click to pet Pip!"
        >
          {/* Floating Affection Hearts when Petted or Celebrating */}
          <AnimatePresence>
            {floatingHearts.map((hid, i) => (
              <motion.span
                key={hid}
                initial={{ opacity: 0.95, y: 30, x: (i % 2 === 0 ? -1 : 1) * 14, scale: 0.7 }}
                animate={{ opacity: 0, y: -36, scale: 1.25 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.15, ease: 'easeOut' }}
                onAnimationComplete={() =>
                  setFloatingHearts((curr) => curr.filter((id) => id !== hid))
                }
                className="pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2 text-peach-500"
              >
                <Heart className="h-4 w-4 fill-peach-400 text-peach-500" />
              </motion.span>
            ))}
          </AnimatePresence>

          {/* Sleeping zZz Gentle Indicator */}
          {action === 'sleep' ? (
            <motion.div
              animate={{ y: [0, -8, 0], opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 2.8 }}
              className="pointer-events-none absolute right-5 top-5 z-20 font-serif text-xs font-semibold text-lavender-500"
            >
              zZz…
            </motion.div>
          ) : null}

          {/* Active Custom Reminder Countdown Pill */}
          {secondsUntilNext !== null ? (
            <button
              type="button"
              onClick={() => setReminderPopoverOpen(true)}
              className="absolute left-1/2 top-1 z-20 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-peach-500 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white shadow-bloom-xs cursor-pointer"
            >
              <Clock className="h-2.5 w-2.5" />
              {Math.floor(secondsUntilNext / 60)}:
              {String(secondsUntilNext % 60).padStart(2, '0')}
            </button>
          ) : null}

          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.18, 3.35], fov: 36 }}
            gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          >
            {/* Warm Studio Ghibli / Morning Conservatory 3-Point Lighting */}
            <ambientLight intensity={0.78} color="#FFFBF5" />
            <hemisphereLight args={['#EEF6FF', '#F5E6D3', 0.88]} />
            <directionalLight position={[2.8, 4.2, 3.5]} intensity={1.55} color="#FFF6E8" />
            <directionalLight position={[-2.6, 2.0, -1.8]} intensity={0.82} color="#CFE8FF" />

            <Penguin3DModel
              action={action}
              walkDirection={walkDirection}
              pointerNormalized={pointerNorm}
              isSpeaking={Boolean(bubble)}
              activeTheme={theme}
              onPet={handlePetPenguin}
            />
          </Canvas>

          {/* Cozy Nameplate Pill Under Pip's Feet */}
          <div className="pointer-events-auto absolute bottom-0.5 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-border-subtle bg-canvas-card/95 px-2 py-0.5 shadow-bloom-xs backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-sage-500 animate-pulse" />
            <span className="px-0.5 font-serif text-[11px] font-medium text-ink-800">Pip</span>
            <button
              type="button"
              onClick={() => setMenuExpanded((expanded) => !expanded)}
              aria-label={menuExpanded ? 'Close Pip actions' : 'Open Pip actions'}
              aria-expanded={menuExpanded}
              className="ml-0.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-canvas-subtle hover:text-ink-900 cursor-pointer bloom-focus"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCompanionOpen(true)}
              aria-label="Chat with Pip"
              title="Chat with Pip"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-sage-600 transition-colors hover:bg-sage-50 cursor-pointer bloom-focus"
            >
              <MessageCircle className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      </motion.div>
    </>
  );
};
