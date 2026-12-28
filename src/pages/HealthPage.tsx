import * as React from 'react';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BedDouble,
  Bell,
  BellRing,
  Check,
  Clock,
  Droplets,
  Dumbbell,
  Footprints,
  HeartHandshake,
  Minus,
  Moon,
  MoonStar,
  Pill,
  Pencil,
  Plus,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  useBloomStore,
  type ExerciseType,
  type MoodState,
  type SleepQuality,
} from '@/store/useBloomStore';
import {
  requestAndSubscribePush,
  triggerBackgroundPushTest,
  type ReminderFrequency,
} from '@/lib/notifications';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Input, PebbleBadge, Slider, Switch } from '@/components/ui/Inputs';
import { cn } from '@/lib/utils';
import { EASE_ORGANIC, pageTransitionVariants, SPRING_GENTLE, SPRING_TACTILE } from '@/lib/motion';
import { OrganicCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { NumberTicker } from '@/components/ui/NumberTicker';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/Dialog';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FREQUENCY_LABELS: Record<ReminderFrequency, string> = {
  daily: 'Everyday',
  'twice-daily': 'Twice a day',
  weekly: 'Once a week',
  'twice-weekly': 'Twice a week',
  'custom-days': 'Custom weekdays',
  monthly: 'Once a month',
  'custom-interval': 'Every X days (Custom)',
  once: 'One time',
  'as-needed': 'As needed (No alarm)',
};

const MOOD_DETAILS: Record<
  MoodState,
  {
    label: string;
    affirmation: string;
    mouthPath: string;
    leftEyePath: string;
    rightEyePath: string;
    aura: string;
    stroke: string;
  }
> = {
  radiant: {
    label: 'Radiant',
    affirmation: 'Your energy feels warm and expansive—channel it into joyful craft.',
    mouthPath: 'M 36 62 Q 50 76 64 62',
    leftEyePath: 'M 33 43 Q 38 37 43 43',
    rightEyePath: 'M 57 43 Q 62 37 67 43',
    aura: 'from-amber-100 via-peach-100 to-amber-50',
    stroke: '#D97706',
  },
  serene: {
    label: 'Serene',
    affirmation: 'Steady, quiet clarity. A wonderful state for unhurried focus.',
    mouthPath: 'M 38 63 Q 50 71 62 63',
    leftEyePath: 'M 34 44 Q 38 41 42 44',
    rightEyePath: 'M 58 44 Q 62 41 66 44',
    aura: 'from-sage-100 via-sage-50 to-sky-50',
    stroke: '#4B7B58',
  },
  grounded: {
    label: 'Grounded',
    affirmation: 'Rooted and present. Keep your rhythm simple and nourishing.',
    mouthPath: 'M 40 64 Q 50 67 60 64',
    leftEyePath: 'M 34 44 L 42 44',
    rightEyePath: 'M 58 44 L 66 44',
    aura: 'from-sky-100 via-sage-50 to-canvas-subtle',
    stroke: '#3D7EB0',
  },
  tender: {
    label: 'Tender',
    affirmation: 'Be extra gentle with yourself today. Softness is strength.',
    mouthPath: 'M 41 66 Q 50 63 59 66',
    leftEyePath: 'M 34 43 Q 38 46 42 43',
    rightEyePath: 'M 58 43 Q 62 46 66 43',
    aura: 'from-peach-100 via-lavender-50 to-peach-50',
    stroke: '#DC6E4C',
  },
  tired: {
    label: 'Resting / Low',
    affirmation: 'Your body is asking for restoration. Lower the bar and rest guilt-free.',
    mouthPath: 'M 42 66 Q 50 64 58 66',
    leftEyePath: 'M 34 45 Q 38 48 42 45',
    rightEyePath: 'M 58 45 Q 62 48 66 45',
    aura: 'from-lavender-100 via-canvas-subtle to-sky-50',
    stroke: '#7B5EA8',
  },
};

const LiquidWaterVessel: React.FC<{ waterMl: number; goalMl: number }> = ({
  waterMl,
  goalMl,
}) => {
  const clipId = React.useId();
  const fillPercent = Math.max(0, Math.min(100, (waterMl / goalMl) * 100));
  const liquidTopY = 190 - (fillPercent / 100) * 166;

  return (
    <div className="relative flex items-center justify-center">
      <svg
        width="164"
        height="210"
        viewBox="0 0 160 205"
        role="img"
        aria-label={`Water vessel ${Math.round(fillPercent)}% filled`}
        className="drop-shadow-sm"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M 38 20 Q 35 20 34 28 L 24 156 Q 22 188 54 190 L 106 190 Q 138 188 136 156 L 126 28 Q 125 20 122 20 Z" />
          </clipPath>
          <linearGradient id="bloom-water-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#63B3ED" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#3182CE" stopOpacity="0.96" />
          </linearGradient>
        </defs>

        {/* Glass Vessel Backdrop */}
        <path
          d="M 38 20 Q 35 20 34 28 L 24 156 Q 22 188 54 190 L 106 190 Q 138 188 136 156 L 126 28 Q 125 20 122 20 Z"
          fill="rgba(255,255,255,0.18)"
        />

        {/* Animated Liquid Wave Inside Clip */}
        <g clipPath={`url(#${clipId})`}>
          {/* Back subtle wave */}
          <motion.g
            animate={{ y: liquidTopY - 4 }}
            transition={{ duration: 0.9, ease: EASE_ORGANIC }}
          >
            <motion.path
              d="M -80 6 Q -40 -6 0 6 T 80 6 T 160 6 T 240 6 L 240 220 L -80 220 Z"
              fill="#90CDF4"
              opacity={0.55}
              animate={{ x: [0, -80] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: 'linear' }}
            />
          </motion.g>

          {/* Primary foreground wave */}
          <motion.g
            animate={{ y: liquidTopY }}
            transition={{ duration: 0.85, ease: EASE_ORGANIC }}
          >
            <motion.path
              d="M -80 6 Q -40 15 0 6 T 80 6 T 160 6 T 240 6 L 240 220 L -80 220 Z"
              fill="url(#bloom-water-grad)"
              animate={{ x: [-80, 0] }}
              transition={{ repeat: Infinity, duration: 3.4, ease: 'linear' }}
            />

            {/* Rising Effervescent Bubbles */}
            {[48, 78, 108].map((cx, i) => (
              <motion.circle
                key={cx}
                cx={cx}
                cy={55 + i * 24}
                r={2.5 + (i % 2)}
                fill="#FFFFFF"
                opacity={0.55}
                animate={{
                  y: [30, -18],
                  opacity: [0, 0.65, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 2.6 + i * 0.6,
                  delay: i * 0.7,
                  ease: 'easeOut',
                }}
              />
            ))}
          </motion.g>
        </g>

        {/* Glass Vessel Specular Highlight & Rim */}
        <path
          d="M 38 20 Q 35 20 34 28 L 24 156 Q 22 188 54 190 L 106 190 Q 138 188 136 156 L 126 28 Q 125 20 122 20 Z"
          fill="none"
          stroke="hsla(var(--sky-500) / 0.35)"
          strokeWidth="2.5"
        />
        <path
          d="M 42 36 L 34 150"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

const MorphingMoodFace: React.FC<{ mood: MoodState }> = ({ mood }) => {
  const detail = MOOD_DETAILS[mood];

  return (
    <motion.div
      layout
      className={cn(
        'relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br shadow-bloom-sm transition-colors duration-500',
        detail.aura
      )}
    >
      <svg width="96" height="96" viewBox="0 0 100 100" aria-hidden="true">
        {/* Soft Rosy Cheeks */}
        <motion.circle
          cx="28"
          cy="56"
          r="6"
          fill="#F4A28C"
          initial={false}
          animate={{ opacity: mood === 'radiant' || mood === 'serene' ? 0.45 : 0.2 }}
        />
        <motion.circle
          cx="72"
          cy="56"
          r="6"
          fill="#F4A28C"
          initial={false}
          animate={{ opacity: mood === 'radiant' || mood === 'serene' ? 0.45 : 0.2 }}
        />

        {/* Morphing Left & Right Eyes */}
        <motion.path
          d={detail.leftEyePath}
          initial={{ d: detail.leftEyePath }}
          fill="none"
          stroke={detail.stroke}
          strokeWidth="3.8"
          strokeLinecap="round"
          animate={{ d: detail.leftEyePath }}
          transition={SPRING_GENTLE}
        />
        <motion.path
          d={detail.rightEyePath}
          initial={{ d: detail.rightEyePath }}
          fill="none"
          stroke={detail.stroke}
          strokeWidth="3.8"
          strokeLinecap="round"
          animate={{ d: detail.rightEyePath }}
          transition={SPRING_GENTLE}
        />

        {/* Morphing Mouth */}
        <motion.path
          d={detail.mouthPath}
          initial={{ d: detail.mouthPath }}
          fill="none"
          stroke={detail.stroke}
          strokeWidth="4"
          strokeLinecap="round"
          animate={{ d: detail.mouthPath }}
          transition={SPRING_GENTLE}
        />
      </svg>
    </motion.div>
  );
};

export const HealthPage: React.FC = () => {
  const waterMl = useBloomStore((s) => s.waterMl);
  const waterGoalMl = useBloomStore((s) => s.waterGoalMl);
  const addWater = useBloomStore((s) => s.addWater);
  const setWaterGoal = useBloomStore((s) => s.setWaterGoal);
  const mood = useBloomStore((s) => s.mood);
  const setMood = useBloomStore((s) => s.setMood);
  const energyLevel = useBloomStore((s) => s.energyLevel);
  const setEnergyLevel = useBloomStore((s) => s.setEnergyLevel);
  const [waterGoalInput, setWaterGoalInput] = React.useState(String(waterGoalMl));
  React.useEffect(() => {
    setWaterGoalInput(String(waterGoalMl));
  }, [waterGoalMl]);
  const routines = useBloomStore((s) => s.routines);
  const toggleRoutine = useBloomStore((s) => s.toggleRoutine);
  const addRoutine = useBloomStore((s) => s.addRoutine);
  const updateRoutine = useBloomStore((s) => s.updateRoutine);
  const deleteRoutine = useBloomStore((s) => s.deleteRoutine);
  const supplements = useBloomStore((s) => s.supplements);
  const toggleSupplement = useBloomStore((s) => s.toggleSupplement);
  const addSupplement = useBloomStore((s) => s.addSupplement);
  const updateSupplementReminder = useBloomStore((s) => s.updateSupplementReminder);
  const deleteSupplement = useBloomStore((s) => s.deleteSupplement);

  const exercises = useBloomStore((s) => s.exercises);
  const exerciseGoalMin = useBloomStore((s) => s.exerciseGoalMin);
  const addExercise = useBloomStore((s) => s.addExercise);
  const toggleExercise = useBloomStore((s) => s.toggleExercise);
  const updateExercise = useBloomStore((s) => s.updateExercise);
  const deleteExercise = useBloomStore((s) => s.deleteExercise);

  const morningReminderEnabled = useBloomStore((s) => s.morningReminderEnabled);
  const morningReminderTime = useBloomStore((s) => s.morningReminderTime);
  const updateMorningReminder = useBloomStore((s) => s.updateMorningReminder);
  const notificationsGranted = useBloomStore((s) => s.notificationsGranted);
  const backgroundPushConnected = useBloomStore((s) => s.backgroundPushConnected);
  const setNotificationStatus = useBloomStore((s) => s.setNotificationStatus);
  const pushToast = useBloomStore((s) => s.pushToast);

  // Exercise Composer state
  const [exTitle, setExTitle] = React.useState('');
  const [exType, setExType] = React.useState<ExerciseType>('Yoga & Mobility');
  const [exDuration, setExDuration] = React.useState(30);
  const [exIntensity] = React.useState<'Gentle' | 'Moderate' | 'Energizing'>('Moderate');

  // Routine Step Composer state
  const [morningStepTitle, setMorningStepTitle] = React.useState('');
  const [eveningStepTitle, setEveningStepTitle] = React.useState('');
  const [editingRoutineId, setEditingRoutineId] = React.useState<string | null>(null);
  const [editingRoutineTitle, setEditingRoutineTitle] = React.useState('');
  const [editingRoutineDuration, setEditingRoutineDuration] = React.useState('');
  const [editingExerciseId, setEditingExerciseId] = React.useState<string | null>(null);
  const [editingExerciseTitle, setEditingExerciseTitle] = React.useState('');
  const [editingExerciseType, setEditingExerciseType] = React.useState<ExerciseType>('Yoga & Mobility');
  const [editingExerciseDuration, setEditingExerciseDuration] = React.useState('20');
  const [editingExerciseIntensity, setEditingExerciseIntensity] = React.useState<'Gentle' | 'Moderate' | 'Energizing'>('Moderate');

  const beginRoutineEdit = (id: string, title: string, duration: string) => {
    setEditingRoutineId(id);
    setEditingRoutineTitle(title);
    setEditingRoutineDuration(duration);
  };

  const saveRoutineEdit = () => {
    if (!editingRoutineId || !editingRoutineTitle.trim()) return;
    updateRoutine(editingRoutineId, {
      title: editingRoutineTitle.trim(),
      duration: editingRoutineDuration.trim() || '5 min',
    });
    setEditingRoutineId(null);
  };

  const beginExerciseEdit = (exercise: { id: string; title: string; type: ExerciseType; durationMin: number; intensity: 'Gentle' | 'Moderate' | 'Energizing' }) => {
    setEditingExerciseId(exercise.id);
    setEditingExerciseTitle(exercise.title);
    setEditingExerciseType(exercise.type);
    setEditingExerciseDuration(String(exercise.durationMin));
    setEditingExerciseIntensity(exercise.intensity);
  };

  const saveExerciseEdit = () => {
    if (!editingExerciseId || !editingExerciseTitle.trim()) return;
    updateExercise(editingExerciseId, {
      title: editingExerciseTitle.trim(),
      type: editingExerciseType,
      durationMin: Math.max(5, Number(editingExerciseDuration) || 20),
      intensity: editingExerciseIntensity,
    });
    setEditingExerciseId(null);
  };

  // Add Medicine / Supplement state
  const [addingMed, setAddingMed] = React.useState(false);
  const [medName, setMedName] = React.useState('');
  const [medDosage, setMedDosage] = React.useState('');
  const [medTiming, setMedTiming] = React.useState('With meal');
  const [medTime, setMedTime] = React.useState('09:00');
  const [medFreq, setMedFreq] = React.useState<ReminderFrequency>('daily');
  const [editingSupplementId, setEditingSupplementId] = React.useState<string | null>(null);
  const [expandedMedId, setExpandedMedId] = React.useState<string | null>(null);

  const completedExerciseMinutes = exercises
    .filter((e) => e.completed)
    .reduce((acc, e) => acc + e.durationMin, 0);

  const handleEnableNotifications = async () => {
    const res = await requestAndSubscribePush();
    setNotificationStatus(res.granted, res.backgroundPushConnected);
    if (res.granted) {
      pushToast({
        title: res.backgroundPushConnected
          ? 'Background Closed-App Push Enabled!'
          : 'OS Notifications Enabled!',
        subtitle: 'Your 7:30 AM check-in, medication & task reminders are active.',
        tone: 'sage',
      });
    }
  };

  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exTitle.trim()) return;
    addExercise({
      title: exTitle.trim(),
      type: exType,
      durationMin: Math.max(5, Number(exDuration) || 20),
      intensity: exIntensity,
    });
    setExTitle('');
  };

  const handleCreateMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim()) return;
    const values = {
      name: medName.trim(),
      dosage: medDosage.trim() || '1 dose',
      timing: medTiming.trim() || 'Daily',
      reminderEnabled: medFreq !== 'as-needed',
      reminderTime: medTime,
      secondReminderTime: '21:00',
      frequency: medFreq,
      weekDays: [1, 4],
      dayOfMonth: 1,
      intervalDays: 2,
    };
    if (editingSupplementId) {
      updateSupplementReminder(editingSupplementId, values);
      setEditingSupplementId(null);
    } else {
      addSupplement(values);
    }
    setMedName('');
    setMedDosage('');
    setMedTiming('With meal');
    setAddingMed(false);
  };

  const beginSupplementEdit = (supplement: (typeof supplements)[number]) => {
    setEditingSupplementId(supplement.id);
    setMedName(supplement.name);
    setMedDosage(supplement.dosage);
    setMedTiming(supplement.timing);
    setMedTime(supplement.reminderTime ?? '09:00');
    setMedFreq(supplement.frequency ?? 'daily');
    setAddingMed(true);
  };
  const stepsToday = useBloomStore((s) => s.stepsToday);
  const stepsGoal = useBloomStore((s) => s.stepsGoal);
  const addSteps = useBloomStore((s) => s.addSteps);
  const sleepHours = useBloomStore((s) => s.sleepHours);
  const sleepGoalHours = useBloomStore((s) => s.sleepGoalHours);
  const sleepBedtime = useBloomStore((s) => s.sleepBedtime);
  const sleepWakeTime = useBloomStore((s) => s.sleepWakeTime);
  const sleepQuality = useBloomStore((s) => s.sleepQuality);
  const sleepWeekHistory = useBloomStore((s) => s.sleepWeekHistory);
  const updateSleep = useBloomStore((s) => s.updateSleep);
  const logTonightSleep = useBloomStore((s) => s.logTonightSleep);

  const morningRoutines = routines.filter((r) => r.period === 'morning');
  const eveningRoutines = routines.filter((r) => r.period === 'evening');
  const moodMeta = mood
    ? MOOD_DETAILS[mood]
    : {
        ...MOOD_DETAILS.grounded,
        label: 'Not checked in',
        affirmation: 'Choose a mood whenever you feel ready.',
      };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sage-600">
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>Nurturing Care Sanctuary</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-medium text-ink-900">
            Tend to Your Body & Energy
          </h1>
        </div>
        <PebbleBadge tone="sage">
          <Sparkles className="h-3.5 w-3.5" /> Encouragement always · Never guilt
        </PebbleBadge>
      </div>

      {/* Daily 7:30 AM Morning Check-In & Closed-App Notification Bar */}
      <OrganicCard className="border-sage-200/80 bg-gradient-to-r from-sage-50/85 via-canvas-card to-amber-50/55">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-500 text-white shadow-bloom-xs">
              <BellRing className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-lg font-medium text-ink-900">
                  Daily Morning Notification & Closed-App Reminders
                </h2>
                <PebbleBadge tone={notificationsGranted ? 'sage' : 'amber'}>
                  {backgroundPushConnected
                    ? '✓ Active Even When Closed'
                    : notificationsGranted
                    ? '✓ Browser Alerts On'
                    : 'Permission Needed'}
                </PebbleBadge>
              </div>
              <p className="mt-0.5 text-xs text-ink-500">
                Every morning at{' '}
                <strong className="font-mono text-ink-800">{morningReminderTime}</strong>, Pip sends
                an OS notification reminding you to plant today’s tasks & update your sleep—plus all medicine & task alarms.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-full border border-border-subtle bg-canvas-card px-3 py-1.5">
              <Clock className="h-3.5 w-3.5 text-sage-600" />
              <input
                type="time"
                value={morningReminderTime}
                aria-label="Daily morning check-in notification time"
                onChange={(e) => updateMorningReminder({ time: e.target.value })}
                className="bg-transparent font-mono text-xs font-semibold text-ink-900 focus:outline-none cursor-pointer"
              />
              <Switch
                checked={morningReminderEnabled}
                onCheckedChange={(v) => updateMorningReminder({ enabled: v })}
                aria-label="Toggle daily morning reminder"
              />
            </div>

            {!notificationsGranted ? (
              <Button size="sm" onClick={handleEnableNotifications}>
                <Bell className="h-3.5 w-3.5" /> Enable Closed-App Notifications
              </Button>
            ) : (
              <Button
                variant="soft"
                size="sm"
                onClick={async () => {
                  await triggerBackgroundPushTest(5);
                  pushToast({
                    title: 'Test Push Scheduled in 5 Seconds!',
                    subtitle: 'You can even minimize or close the tab—watch your OS notification arrive!',
                    tone: 'sage',
                  });
                }}
              >
                <BellRing className="h-3.5 w-3.5 text-sage-600" /> Test Push (5s)
              </Button>
            )}
          </div>
        </div>
      </OrganicCard>

      {/* Top Row: Interactive Water Vessel + Morphing Mood & Energy + Movement Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 1. Living Water Carafe */}
        <OrganicCard className="lg:col-span-4 flex flex-col items-center text-center justify-between">
          <div className="w-full flex items-center justify-between">
            <div className="text-left">
              <h2 className="font-serif text-xl font-medium text-ink-900">Hydration</h2>
              <p className="text-xs text-ink-500">Replenish steadily through the day</p>
            </div>
            <PebbleBadge tone="sky">
              <Droplets className="h-3.5 w-3.5" />
              {Math.round(Math.min(1, waterMl / waterGoalMl) * 100)}%
            </PebbleBadge>
          </div>

          <div className="my-4">
            <LiquidWaterVessel waterMl={waterMl} goalMl={waterGoalMl} />
          </div>

          <div className="w-full space-y-3">
            <div className="font-serif text-2xl font-semibold text-ink-900">
              <NumberTicker value={waterMl} className="font-serif" />{' '}
              <span className="text-sm font-sans font-normal text-ink-500">
                / {waterGoalMl} ml
              </span>
            </div>

            <div className="flex items-center justify-center gap-2">
              <Button
                variant="soft"
                size="icon-sm"
                onClick={() => addWater(-250)}
                aria-label="Subtract 250ml water"
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="bg-sky-500 hover:bg-sky-400 shadow-none"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  addWater(250, { x: r.left + r.width / 2, y: r.top });
                }}
              >
                <Plus className="h-3.5 w-3.5" /> Pour Glass (250 ml)
              </Button>
              <Button
                variant="soft"
                size="sm"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  addWater(500, { x: r.left + r.width / 2, y: r.top });
                }}
              >
                +500 ml
              </Button>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setWaterGoal(Number(waterGoalInput));
              }}
              className="flex items-end justify-center gap-2"
            >
              <div className="text-left">
                <label
                  htmlFor="hydration-goal"
                  className="mb-1 block text-[11px] font-medium text-ink-600"
                >
                  Daily goal (ml)
                </label>
                <Input
                  id="hydration-goal"
                  type="number"
                  inputMode="numeric"
                  min={250}
                  max={10000}
                  step={50}
                  required
                  value={waterGoalInput}
                  onChange={(event) => setWaterGoalInput(event.target.value)}
                  className="h-11 w-28"
                />
              </div>
              <Button type="submit" variant="soft" size="sm" className="h-11">
                Set goal
              </Button>
            </form>
            <p className="text-[11px] text-ink-500">Choose between 250 and 10,000 ml.</p>
          </div>
        </OrganicCard>

        {/* 2. Smooth Morphing Mood & Gentle Energy */}
        <OrganicCard className="lg:col-span-4 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="font-serif text-xl font-medium text-ink-900">Emotional Weather</h2>
            <p className="text-xs text-ink-500">Notice how you feel without judgment</p>
          </div>

          <div className="flex flex-col items-center text-center gap-3">
            <MorphingMoodFace mood={mood ?? 'grounded'} />
            <div>
              <p className="font-serif text-lg font-medium text-ink-900">{moodMeta.label}</p>
              <p className="mt-1 text-xs text-ink-500 max-w-xs leading-relaxed">
                {moodMeta.affirmation}
              </p>
            </div>
          </div>

          {/* Mood Pills */}
          <div className="flex flex-wrap justify-center gap-1.5">
            {(Object.keys(MOOD_DETAILS) as MoodState[]).map((mKey) => (
              <motion.button
                key={mKey}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setMood(mKey)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer bloom-focus',
                  mood === mKey
                    ? 'border-sage-500 bg-sage-500 text-white'
                    : 'border-border-subtle bg-canvas-subtle/70 text-ink-700 hover:bg-sage-50'
                )}
              >
                {MOOD_DETAILS[mKey].label}
              </motion.button>
            ))}
          </div>

          {/* Energy Battery Slider */}
          <div className="rounded-organic-md bg-canvas-subtle/70 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink-700">Inner Battery</span>
              <span className="font-mono font-semibold text-sage-600">
                {energyLevel === null ? 'Not set' : `${energyLevel}%`}
              </span>
            </div>
            <Slider
              value={[energyLevel ?? 10]}
              min={10}
              max={100}
              step={5}
              aria-label="Energy level"
              onValueChange={([v]) => setEnergyLevel(v)}
            />
          </div>
        </OrganicCard>

        {/* 3. Movement, Steps & Self-Drawing Vitality Curve */}
        <OrganicCard className="lg:col-span-4 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink-900">Gentle Movement</h2>
              <p className="text-xs text-ink-500">Every walk outdoors counts</p>
            </div>
            <PebbleBadge tone="peach">
              <Footprints className="h-3.5 w-3.5" />
              <NumberTicker value={stepsToday} />
            </PebbleBadge>
          </div>

          <div className="flex h-44 items-center justify-center rounded-organic-md border border-dashed border-border-strong/60 bg-canvas-subtle/35 px-5 text-center">
            <p className="max-w-xs text-sm leading-relaxed text-ink-500">
              {stepsToday > 0
                ? 'Your movement total is recorded above. Keep logging walks to build a rhythm.'
                : 'Movement history will appear here after your first walk is logged.'}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-organic-md bg-peach-50/60 border border-peach-200/70 p-3">
            <div>
              <p className="text-xs font-medium text-ink-900">
                {Math.round((stepsToday / stepsGoal) * 100)}% of gentle step target
              </p>
              <p className="text-[11px] text-ink-500">
                {stepsToday >= stepsGoal
                  ? 'Goal warmly reached — enjoy your rest!'
                  : `${(stepsGoal - stepsToday).toLocaleString()} steps for an evening stroll`}
              </p>
            </div>
            <Button variant="surface" size="sm" onClick={() => addSteps(1000)}>
              +1k Walk
            </Button>
          </div>
        </OrganicCard>
      </div>

      {/* Restorative Sleep Tracker Sanctuary */}
      <OrganicCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lavender-100 text-lavender-500">
              <BedDouble className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-medium text-ink-900">
                Restorative Sleep Sanctuary
              </h2>
              <p className="text-xs text-ink-500">
                Track sleep hours, bedtime rhythm, and morning restoration without pressure
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              logTonightSleep({ x: r.left + r.width / 2, y: r.top });
            }}
          >
            <MoonStar className="h-3.5 w-3.5" /> Log Rest ({sleepHours}h)
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
          {/* Sleep Duration Ring & +/- Controls */}
          <div className="lg:col-span-4 flex flex-col items-center text-center space-y-3 rounded-organic-lg bg-canvas-subtle/55 p-4 border border-border-subtle/70">
            <ProgressRing
              value={Math.min(100, (sleepHours / sleepGoalHours) * 100)}
              size={152}
              strokeWidth={12}
              tone="lavender"
              showAura
              ariaLabel="Sleep hours toward gentle target"
            >
              <Moon className="h-4 w-4 text-lavender-500 mb-0.5" />
              <span className="font-serif text-3xl font-semibold text-ink-900">
                <NumberTicker value={sleepHours} decimals={1} suffix="h" className="font-serif" />
              </span>
              <span className="text-[10px] text-ink-500">Target {sleepGoalHours}h</span>
            </ProgressRing>

            <div className="flex items-center gap-2.5">
              <Button
                variant="soft"
                size="icon-sm"
                onClick={() =>
                  updateSleep({ sleepHours: Math.max(2, Number((sleepHours - 0.5).toFixed(1))) })
                }
                aria-label="Decrease sleep by 30 minutes"
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <span className="font-mono text-xs text-ink-700 min-w-[74px]">
                {sleepHours.toFixed(1)} hours
              </span>
              <Button
                variant="soft"
                size="icon-sm"
                onClick={() =>
                  updateSleep({ sleepHours: Math.min(12, Number((sleepHours + 0.5).toFixed(1))) })
                }
                aria-label="Increase sleep by 30 minutes"
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Bedtime, Wake Time & Sleep Quality Selector */}
          <div className="lg:col-span-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-organic-md border border-border-subtle bg-canvas-subtle/50 p-3">
                <label htmlFor="sleep-bed" className="block text-[11px] font-mono uppercase text-ink-400">
                  Bedtime
                </label>
                <input
                  id="sleep-bed"
                  type="time"
                  value={sleepBedtime}
                  onChange={(e) => updateSleep({ sleepBedtime: e.target.value })}
                  className="mt-1 w-full bg-transparent font-mono text-sm font-semibold text-ink-900 focus:outline-none cursor-pointer"
                />
              </div>

              <div className="rounded-organic-md border border-border-subtle bg-canvas-subtle/50 p-3">
                <label htmlFor="sleep-wake" className="block text-[11px] font-mono uppercase text-ink-400">
                  Woke Up
                </label>
                <input
                  id="sleep-wake"
                  type="time"
                  value={sleepWakeTime}
                  onChange={(e) => updateSleep({ sleepWakeTime: e.target.value })}
                  className="mt-1 w-full bg-transparent font-mono text-sm font-semibold text-ink-900 focus:outline-none cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-ink-700">How rest felt</span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'deep', label: 'Deep & Lush' },
                    { id: 'peaceful', label: 'Peaceful' },
                    { id: 'light', label: 'Light Drift' },
                    { id: 'restless', label: 'Tender / Short' },
                  ] as { id: SleepQuality; label: string }[]
                ).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => updateSleep({ sleepQuality: q.id })}
                    className={cn(
                      'rounded-organic-sm border px-3 py-2 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                      sleepQuality === q.id
                        ? 'border-lavender-500 bg-lavender-100/90 text-ink-900 shadow-bloom-xs'
                        : 'border-border-subtle bg-canvas-card text-ink-500 hover:text-ink-900'
                    )}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 7-Night Sleep Rhythm Chart */}
          <div className="lg:col-span-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink-700">7-Night Rest Rhythm</span>
              <span className="font-mono text-ink-400">
                {sleepWeekHistory.length > 0
                  ? `Avg ${(sleepWeekHistory.reduce((acc, night) => acc + night.hours, 0) / sleepWeekHistory.length).toFixed(1)}h`
                  : 'No nights logged'}
              </span>
            </div>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sleepWeekHistory} margin={{ top: 6, right: 4, left: -26, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-subtle) / 0.7)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: 'hsl(var(--ink-500))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 10]}
                    tick={{ fontSize: 10, fill: 'hsl(var(--ink-400))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid hsl(var(--border-subtle))',
                      backgroundColor: 'hsl(var(--bg-card))',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="hours"
                    name="Hours Slept"
                    fill="hsl(var(--lavender-500))"
                    radius={[6, 6, 4, 4]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </OrganicCard>

      {/* Exercise & Movement Studio */}
      <OrganicCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-peach-100 text-peach-600">
              <Dumbbell className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-medium text-ink-900">
                Exercise & Movement Studio
              </h2>
              <p className="mt-0.5 text-xs text-ink-500">
                Celebrate joyful movement—yoga, strength, walks, runs, or pilates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <PebbleBadge tone="sage">
              {completedExerciseMinutes} / {exerciseGoalMin} min active today
            </PebbleBadge>
          </div>
        </div>

        {/* 1-Tap Quick Exercise Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-500 mr-1">Quick log:</span>
          {[
            { title: '20m Yoga & Stretch', type: 'Yoga & Mobility' as ExerciseType, min: 20, intensity: 'Gentle' as const },
            { title: '30m Strength Session', type: 'Strength' as ExerciseType, min: 30, intensity: 'Energizing' as const },
            { title: '25m Outdoor Run / Jog', type: 'Cardio & Run' as ExerciseType, min: 25, intensity: 'Energizing' as const },
            { title: '20m Core Pilates', type: 'Pilates' as ExerciseType, min: 20, intensity: 'Moderate' as const },
          ].map((preset) => (
            <button
              key={preset.title}
              type="button"
              onClick={() =>
                addExercise({
                  title: preset.title,
                  type: preset.type,
                  durationMin: preset.min,
                  intensity: preset.intensity,
                })
              }
              className="rounded-full border border-border-subtle bg-canvas-subtle/70 px-3.5 py-1.5 text-xs font-medium text-ink-700 hover:border-sage-400 hover:bg-sage-50 transition-colors cursor-pointer bloom-focus"
            >
              + {preset.title}
            </button>
          ))}
        </div>

        {/* Custom Exercise Composer */}
        <form
          onSubmit={handleCreateExercise}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-organic-md border border-border-subtle bg-canvas-subtle/45 p-4"
        >
          <Input
            required
            value={exTitle}
            onChange={(e) => setExTitle(e.target.value)}
            placeholder="Add exercise (e.g., Dumbbell circuit, Swimming, Evening walk)..."
            aria-label="Exercise name"
            className="sm:col-span-5 h-10 text-xs bg-canvas-card"
          />
          <select
            value={exType}
            onChange={(e) => setExType(e.target.value as ExerciseType)}
            aria-label="Exercise category"
            className="sm:col-span-3 h-10 rounded-organic-sm border border-border-subtle bg-canvas-card px-3 text-xs text-ink-800"
          >
            <option value="Yoga & Mobility">Yoga & Mobility</option>
            <option value="Strength">Strength</option>
            <option value="Cardio & Run">Cardio & Run</option>
            <option value="Pilates">Pilates</option>
            <option value="Walk & Hike">Walk & Hike</option>
            <option value="Sports">Sports</option>
          </select>
          <Input
            type="number"
            min={5}
            max={240}
            value={exDuration}
            onChange={(e) => setExDuration(Number(e.target.value))}
            aria-label="Duration in minutes"
            className="sm:col-span-2 h-10 text-xs font-mono bg-canvas-card"
          />
          <Button type="submit" size="sm" className="sm:col-span-2 h-10 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add Workout
          </Button>
        </form>

        {/* Exercises List */}
        {exercises.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {exercises.map((ex) => (
              <div
                key={ex.id}
                className={cn(
                  'group flex items-center justify-between gap-3 rounded-organic-md border p-4 transition-all',
                  ex.completed
                    ? 'border-sage-300 bg-sage-50/75'
                    : 'border-border-subtle bg-canvas-card hover:border-sage-300'
                )}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    toggleExercise(ex.id, { x: r.left + r.width / 2, y: r.top });
                  }}
                  aria-pressed={ex.completed}
                  className="flex flex-1 items-center gap-3 text-left cursor-pointer bloom-focus rounded"
                >
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                      ex.completed
                        ? 'border-sage-500 bg-sage-500 text-white'
                        : 'border-border-strong bg-canvas-subtle'
                    )}
                  >
                    {ex.completed ? <Check className="h-3.5 w-3.5 stroke-[2.8]" /> : null}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'text-sm font-medium truncate',
                        ex.completed ? 'line-through text-ink-400' : 'text-ink-900'
                      )}
                    >
                      {ex.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-500">
                      {ex.type} · <span className="font-mono">{ex.durationMin} min</span> · {ex.intensity}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => beginExerciseEdit(ex)}
                  aria-label={`Edit ${ex.title}`}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-400 hover:bg-sage-100 hover:text-sage-600 cursor-pointer bloom-focus"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteExercise(ex.id)}
                  aria-label={`Remove ${ex.title}`}
                  className="rounded-full p-1.5 text-ink-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-peach-50 hover:text-peach-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-organic-md border border-dashed border-border-subtle bg-canvas-subtle/35 p-5 text-center text-xs text-ink-500">
            No workouts logged yet today — tap a quick log preset or add your own exercise above.
          </div>
        )}
      </OrganicCard>

      {/* Bottom Row: Morning & Evening Routines + Medications & Reminders Tray */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Morning & Evening Rituals Stacked (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <OrganicCard className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-500">
                <Sun className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-serif text-lg font-medium text-ink-900">Morning Sunlit Ritual</h3>
                <p className="text-xs text-ink-500">Arrive into the day gently</p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!morningStepTitle.trim()) return;
                addRoutine({ title: morningStepTitle.trim(), period: 'morning', duration: '5 min' });
                setMorningStepTitle('');
              }}
              className="flex gap-2"
            >
              <Input
                value={morningStepTitle}
                onChange={(e) => setMorningStepTitle(e.target.value)}
                placeholder="Add morning step..."
                className="h-9 text-xs bg-canvas-card"
              />
              <Button type="submit" size="sm" variant="soft" className="h-9 shrink-0">
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </form>

            <div className="space-y-2.5">
              {morningRoutines.length === 0 ? (
                <p className="py-2 text-center text-xs text-ink-400">
                  Add your gentle morning steps above.
                </p>
              ) : null}
              {morningRoutines.map((step) => (
                <div
                  key={step.id}
                  className={cn(
                    'group flex w-full items-center justify-between gap-3 rounded-organic-md border p-3 text-left transition-colors',
                    step.completed
                      ? 'border-sage-200 bg-sage-50/70'
                      : 'border-border-subtle bg-canvas-card hover:border-sage-200'
                  )}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      toggleRoutine(step.id, { x: r.left + r.width / 2, y: r.top });
                    }}
                    aria-pressed={step.completed}
                    className="flex flex-1 items-center gap-3 text-left cursor-pointer bloom-focus rounded"
                  >
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                        step.completed
                          ? 'border-sage-500 bg-sage-500 text-white'
                          : 'border-border-strong'
                      )}
                    >
                      {step.completed ? <Check className="h-3 w-3 stroke-[2.8]" /> : null}
                    </span>
                    <span
                      className={cn(
                        'text-xs font-medium',
                        step.completed ? 'line-through text-ink-400' : 'text-ink-900'
                      )}
                    >
                      {step.title}
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-[10px] text-ink-400">{step.duration}</span>
                    <button
                      type="button"
                      onClick={() => beginRoutineEdit(step.id, step.title, step.duration)}
                      aria-label={`Edit ${step.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 hover:bg-sage-100 hover:text-sage-600 cursor-pointer bloom-focus"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRoutine(step.id)}
                      aria-label={`Remove ${step.title}`}
                      className="rounded-full p-1 text-ink-400 opacity-0 group-hover:opacity-100 hover:text-peach-600 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </OrganicCard>

          <OrganicCard className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lavender-100 text-lavender-500">
                <Moon className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-serif text-lg font-medium text-ink-900">Evening Wind-Down</h3>
                <p className="text-xs text-ink-500">Signal safety and deep rest</p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!eveningStepTitle.trim()) return;
                addRoutine({ title: eveningStepTitle.trim(), period: 'evening', duration: '10 min' });
                setEveningStepTitle('');
              }}
              className="flex gap-2"
            >
              <Input
                value={eveningStepTitle}
                onChange={(e) => setEveningStepTitle(e.target.value)}
                placeholder="Add evening step..."
                className="h-9 text-xs bg-canvas-card"
              />
              <Button type="submit" size="sm" variant="soft" className="h-9 shrink-0">
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </form>

            <div className="space-y-2.5">
              {eveningRoutines.length === 0 ? (
                <p className="py-2 text-center text-xs text-ink-400">
                  Add your calming evening wind-down steps above.
                </p>
              ) : null}
              {eveningRoutines.map((step) => (
                <div
                  key={step.id}
                  className={cn(
                    'group flex w-full items-center justify-between gap-3 rounded-organic-md border p-3 text-left transition-colors',
                    step.completed
                      ? 'border-lavender-400/50 bg-lavender-50/70'
                      : 'border-border-subtle bg-canvas-card hover:border-lavender-400/50'
                  )}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      toggleRoutine(step.id, { x: r.left + r.width / 2, y: r.top });
                    }}
                    aria-pressed={step.completed}
                    className="flex flex-1 items-center gap-3 text-left cursor-pointer bloom-focus rounded"
                  >
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                        step.completed
                          ? 'border-lavender-500 bg-lavender-500 text-white'
                          : 'border-border-strong'
                      )}
                    >
                      {step.completed ? <Check className="h-3 w-3 stroke-[2.8]" /> : null}
                    </span>
                    <span
                      className={cn(
                        'text-xs font-medium',
                        step.completed ? 'line-through text-ink-400' : 'text-ink-900'
                      )}
                    >
                      {step.title}
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-[10px] text-ink-400">{step.duration}</span>
                    <button
                      type="button"
                      onClick={() => beginRoutineEdit(step.id, step.title, step.duration)}
                      aria-label={`Edit ${step.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 hover:bg-sage-100 hover:text-sage-600 cursor-pointer bloom-focus"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRoutine(step.id)}
                      aria-label={`Remove ${step.title}`}
                      className="rounded-full p-1 text-ink-400 opacity-0 group-hover:opacity-100 hover:text-peach-600 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </OrganicCard>
        </div>

        {/* Medications & Supplements Tray with Inline Reminders & Custom Frequencies (7 cols) */}
        <OrganicCard className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-100 text-sage-600">
                <Pill className="h-4.5 w-4.5" />
              </span>
              <div>
                <h3 className="font-serif text-xl font-medium text-ink-900">
                  Medicines, Supplements & Reminders
                </h3>
                <p className="text-xs text-ink-500">
                  Set reminder times & schedules (everyday, weekly, twice a week, monthly, or custom) right beside each medicine
                </p>
              </div>
            </div>

            <Button variant="soft" size="sm" onClick={() => setAddingMed((o) => !o)}>
              <Plus className="h-3.5 w-3.5" /> Add Medicine
            </Button>
          </div>

          {/* Add New Medicine Form */}
          {addingMed ? (
            <form
              onSubmit={handleCreateMedicine}
              className="space-y-3 rounded-organic-md border border-sage-200 bg-sage-50/55 p-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <Input
                  required
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  placeholder="Medicine / Vitamin name"
                  className="h-9 text-xs bg-canvas-card"
                />
                <Input
                  value={medDosage}
                  onChange={(e) => setMedDosage(e.target.value)}
                  placeholder="Dosage (e.g. 500 mg)"
                  className="h-9 text-xs bg-canvas-card"
                />
                <Input
                  value={medTiming}
                  onChange={(e) => setMedTiming(e.target.value)}
                  placeholder="Note (e.g. After dinner)"
                  className="h-9 text-xs bg-canvas-card"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="time"
                    value={medTime}
                    onChange={(e) => setMedTime(e.target.value)}
                    className="h-9 rounded-organic-sm border border-border-subtle bg-canvas-card px-2.5 font-mono text-xs text-ink-900"
                  />
                  <select
                    value={medFreq}
                    onChange={(e) => setMedFreq(e.target.value as ReminderFrequency)}
                    className="h-9 rounded-organic-sm border border-border-subtle bg-canvas-card px-2.5 text-xs text-ink-800"
                  >
                    <option value="daily">Everyday</option>
                    <option value="twice-daily">Twice a day</option>
                    <option value="weekly">Once a week</option>
                    <option value="twice-weekly">Twice a week</option>
                    <option value="custom-days">Custom weekdays</option>
                    <option value="monthly">Once a month</option>
                    <option value="custom-interval">Every X days (Custom)</option>
                    <option value="as-needed">As needed (No alarm)</option>
                  </select>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setAddingMed(false);
                      setEditingSupplementId(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm">
                    {editingSupplementId ? 'Update Medicine' : 'Save Medicine'}
                  </Button>
                </div>
              </div>
            </form>
          ) : null}

          {/* Medicines Cards with Inline Time & Frequency Controls */}
          <div className="space-y-3.5">
            {supplements.length === 0 ? (
              <div className="rounded-organic-md border border-dashed border-border-subtle bg-canvas-subtle/35 p-5 text-center text-xs text-ink-500">
                No medicines or supplements added yet — click “+ Add Medicine” above to set daily or custom schedules.
              </div>
            ) : null}
            {supplements.map((sup) => {
              const freq = sup.frequency ?? 'daily';
              const isExpanded = expandedMedId === sup.id;
              const selectedDays = sup.weekDays ?? [1, 4];

              return (
                <div
                  key={sup.id}
                  className={cn(
                    'rounded-organic-md border p-3.5 transition-all space-y-2.5',
                    sup.taken
                      ? 'border-sage-300 bg-sage-50/70'
                      : 'border-border-subtle bg-canvas-card'
                  )}
                >
                  {/* Top Row: Medicine Name, Take Toggle, Quick Time Input, Schedule Expander */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        toggleSupplement(sup.id, { x: r.left + r.width / 2, y: r.top });
                      }}
                      aria-pressed={sup.taken}
                      className="flex items-center gap-3 text-left cursor-pointer bloom-focus rounded"
                    >
                      <span
                        className={cn(
                          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                          sup.taken
                            ? 'border-sage-500 bg-sage-500 text-white'
                            : 'border-border-strong bg-canvas-subtle'
                        )}
                      >
                        {sup.taken ? <Check className="h-3.5 w-3.5 stroke-[2.8]" /> : null}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink-900">{sup.name}</p>
                        <p className="text-xs text-ink-500">
                          {sup.dosage} · {sup.timing}
                        </p>
                      </div>
                    </button>

                    {/* Inline Reminder Controls Right Near Medicine! */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateSupplementReminder(sup.id, {
                            reminderEnabled: !sup.reminderEnabled,
                          })
                        }
                        title={sup.reminderEnabled ? 'Reminder active' : 'Reminder muted'}
                        className={cn(
                          'inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                          sup.reminderEnabled
                            ? 'border-sage-400 bg-sage-100/90 text-sage-700 dark:text-sage-600'
                            : 'border-border-subtle bg-canvas-subtle text-ink-400'
                        )}
                      >
                        <Bell className="h-3 w-3" />
                        {sup.reminderEnabled ? 'On' : 'Off'}
                      </button>

                      {sup.reminderEnabled && freq !== 'as-needed' ? (
                        <input
                          type="time"
                          value={sup.reminderTime ?? '09:00'}
                          aria-label={`Reminder time for ${sup.name}`}
                          onChange={(e) =>
                            updateSupplementReminder(sup.id, { reminderTime: e.target.value })
                          }
                          className="h-8 rounded-full border border-border-subtle bg-canvas-subtle/75 px-2.5 font-mono text-xs font-semibold text-ink-900 focus:border-sage-500 focus:outline-none cursor-pointer"
                        />
                      ) : null}

                      <button
                        type="button"
                        onClick={() => setExpandedMedId(isExpanded ? null : sup.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-border-subtle bg-canvas-subtle/75 px-3 text-xs font-medium text-ink-700 hover:border-sage-400 cursor-pointer bloom-focus"
                      >
                        {FREQUENCY_LABELS[freq]} ▾
                      </button>

                      <button
                        type="button"
                        onClick={() => beginSupplementEdit(sup)}
                        aria-label={`Edit ${sup.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 hover:bg-sage-100 hover:text-sage-600 cursor-pointer bloom-focus"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSupplement(sup.id)}
                        aria-label={`Remove ${sup.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 hover:bg-peach-50 hover:text-peach-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Frequency Customizer (Everyday, Twice daily, Weekly, Twice weekly, Monthly, Custom Interval!) */}
                  {isExpanded ? (
                    <div className="rounded-organic-sm border border-border-subtle bg-canvas-subtle/50 p-3 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-ink-700">Schedule:</span>
                        {(
                          [
                            'daily',
                            'twice-daily',
                            'weekly',
                            'twice-weekly',
                            'custom-days',
                            'monthly',
                            'custom-interval',
                            'as-needed',
                          ] as ReminderFrequency[]
                        ).map((fOpt) => (
                          <button
                            key={fOpt}
                            type="button"
                            onClick={() =>
                              updateSupplementReminder(sup.id, {
                                frequency: fOpt,
                                reminderEnabled: fOpt !== 'as-needed',
                                weekDays:
                                  fOpt === 'weekly'
                                    ? [selectedDays[0] ?? 0]
                                    : fOpt === 'twice-weekly'
                                    ? [1, 4]
                                    : selectedDays,
                              })
                            }
                            className={cn(
                              'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                              freq === fOpt
                                ? 'border-sage-500 bg-sage-500 text-white'
                                : 'border-border-subtle bg-canvas-card text-ink-700 hover:border-sage-300'
                            )}
                          >
                            {FREQUENCY_LABELS[fOpt]}
                          </button>
                        ))}
                      </div>

                      {/* Conditional Extra Controls Based on Frequency */}
                      {freq === 'twice-daily' ? (
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-ink-600">1st Dose:</span>
                          <input
                            type="time"
                            value={sup.reminderTime ?? '09:00'}
                            onChange={(e) =>
                              updateSupplementReminder(sup.id, { reminderTime: e.target.value })
                            }
                            className="h-8 rounded-organic-sm border border-border-subtle bg-canvas-card px-2 font-mono text-xs"
                          />
                          <span className="text-ink-600 ml-2">2nd Dose:</span>
                          <input
                            type="time"
                            value={sup.secondReminderTime ?? '21:00'}
                            onChange={(e) =>
                              updateSupplementReminder(sup.id, {
                                secondReminderTime: e.target.value,
                              })
                            }
                            className="h-8 rounded-organic-sm border border-border-subtle bg-canvas-card px-2 font-mono text-xs"
                          />
                        </div>
                      ) : null}

                      {freq === 'weekly' || freq === 'twice-weekly' || freq === 'custom-days' ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs text-ink-600 mr-1">Days:</span>
                          {WEEKDAY_SHORT.map((dayName, dIdx) => {
                            const activeDay = selectedDays.includes(dIdx);
                            return (
                              <button
                                key={dayName}
                                type="button"
                                onClick={() => {
                                  if (freq === 'weekly') {
                                    updateSupplementReminder(sup.id, { weekDays: [dIdx] });
                                  } else {
                                    const next = activeDay
                                      ? selectedDays.filter((d) => d !== dIdx)
                                      : [...selectedDays, dIdx].sort();
                                    updateSupplementReminder(sup.id, {
                                      weekDays: next.length > 0 ? next : [dIdx],
                                    });
                                  }
                                }}
                                className={cn(
                                  'h-7 w-9 rounded-full border text-[11px] font-mono font-medium cursor-pointer',
                                  activeDay
                                    ? 'border-sage-600 bg-sage-500 text-white'
                                    : 'border-border-subtle bg-canvas-card text-ink-600'
                                )}
                              >
                                {dayName}
                              </button>
                            );
                          })}
                        </div>
                      ) : null}

                      {freq === 'monthly' ? (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-ink-600">Day of each month (1–31):</span>
                          <Input
                            type="number"
                            min={1}
                            max={31}
                            value={sup.dayOfMonth ?? 1}
                            onChange={(e) =>
                              updateSupplementReminder(sup.id, {
                                dayOfMonth: Math.max(1, Math.min(31, Number(e.target.value) || 1)),
                              })
                            }
                            className="h-8 w-20 font-mono text-xs bg-canvas-card"
                          />
                        </div>
                      ) : null}

                      {freq === 'custom-interval' ? (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-ink-600">Repeat every</span>
                          <Input
                            type="number"
                            min={1}
                            max={90}
                            value={sup.intervalDays ?? 3}
                            onChange={(e) =>
                              updateSupplementReminder(sup.id, {
                                intervalDays: Math.max(1, Number(e.target.value) || 2),
                              })
                            }
                            className="h-8 w-20 font-mono text-xs bg-canvas-card"
                          />
                          <span className="text-ink-600">days</span>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </OrganicCard>
      </div>
      <Dialog
        open={Boolean(editingExerciseId)}
        onOpenChange={(open) => {
          if (!open) setEditingExerciseId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit workout</DialogTitle>
            <DialogDescription>Update the workout details while keeping its completion status.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              saveExerciseEdit();
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="edit-exercise-title" className="mb-1.5 block text-sm font-medium text-ink-700">Workout</label>
              <Input id="edit-exercise-title" required value={editingExerciseTitle} onChange={(event) => setEditingExerciseTitle(event.target.value)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="edit-exercise-type" className="mb-1.5 block text-sm font-medium text-ink-700">Type</label>
                <select id="edit-exercise-type" value={editingExerciseType} onChange={(event) => setEditingExerciseType(event.target.value as ExerciseType)} className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900">
                  <option value="Yoga & Mobility">Yoga & Mobility</option>
                  <option value="Strength">Strength</option>
                  <option value="Cardio & Run">Cardio & Run</option>
                  <option value="Pilates">Pilates</option>
                  <option value="Walk & Hike">Walk & Hike</option>
                  <option value="Sports">Sports</option>
                </select>
              </div>
              <div>
                <label htmlFor="edit-exercise-duration" className="mb-1.5 block text-sm font-medium text-ink-700">Minutes</label>
                <Input id="edit-exercise-duration" type="number" min={5} max={240} required value={editingExerciseDuration} onChange={(event) => setEditingExerciseDuration(event.target.value)} />
              </div>
              <div>
                <label htmlFor="edit-exercise-intensity" className="mb-1.5 block text-sm font-medium text-ink-700">Intensity</label>
                <select id="edit-exercise-intensity" value={editingExerciseIntensity} onChange={(event) => setEditingExerciseIntensity(event.target.value as 'Gentle' | 'Moderate' | 'Energizing')} className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900">
                  <option value="Gentle">Gentle</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Energizing">Energizing</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditingExerciseId(null)}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(editingRoutineId)}
        onOpenChange={(open) => {
          if (!open) setEditingRoutineId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit ritual</DialogTitle>
            <DialogDescription>Change the ritual name or how long it takes.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              saveRoutineEdit();
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="edit-ritual-title" className="mb-1.5 block text-sm font-medium text-ink-700">Ritual</label>
              <Input id="edit-ritual-title" required value={editingRoutineTitle} onChange={(event) => setEditingRoutineTitle(event.target.value)} />
            </div>
            <div>
              <label htmlFor="edit-ritual-duration" className="mb-1.5 block text-sm font-medium text-ink-700">Duration</label>
              <Input id="edit-ritual-duration" required value={editingRoutineDuration} onChange={(event) => setEditingRoutineDuration(event.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditingRoutineId(null)}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};
