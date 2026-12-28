import * as React from 'react';
import { createPortal } from 'react-dom';
import { format } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  CloudRain,
  Coffee,
  Flame,
  Maximize2,
  MoreHorizontal,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  Waves,
  X,
} from 'lucide-react';
import { useBloomStore } from '@/store/useBloomStore';
import { soundscape, type AmbientPreset } from '@/lib/soundscape';
import { cn } from '@/lib/utils';
import { pageTransitionVariants, SPRING_GENTLE } from '@/lib/motion';
import { OrganicCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { PebbleBadge, Slider } from '@/components/ui/Inputs';

const AMBIENT_PRESETS: {
  id: AmbientPreset;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'rain', label: 'Conservatory Rain', desc: 'Soft droplets on warm glass', icon: CloudRain },
  { id: 'forest', label: 'Cedar Wind', desc: 'Gentle breeze through canopy', icon: Trees },
  { id: 'hearth', label: 'Evening Hearth', desc: 'Warm low fireplace hush', icon: Flame },
  { id: 'drone', label: 'Harmonic Stillness', desc: 'Restorative Cadd9 warm pad', icon: Waves },
];

const DURATION_PRESETS = [
  { label: '15m Flow', minutes: 15 },
  { label: '25m Craft', minutes: 25 },
  { label: '45m Deep', minutes: 45 },
  { label: '1m Bloom Preview', minutes: 1 },
];

export const FocusPage: React.FC = () => {
  const tasks = useBloomStore((s) => s.tasks);
  const focusTaskId = useBloomStore((s) => s.focusTaskId);
  const setFocusTask = useBloomStore((s) => s.setFocusTask);
  const toggleTask = useBloomStore((s) => s.toggleTask);
  const completeFocusSession = useBloomStore((s) => s.completeFocusSession);
  const soundEnabled = useBloomStore((s) => s.soundEnabled);
  const setSoundEnabled = useBloomStore((s) => s.setSoundEnabled);
  const theme = useBloomStore((s) => s.theme);
  const todayISO = format(new Date(), 'yyyy-MM-dd');

  const [selectedMinutes, setSelectedMinutes] = React.useState(25);
  const [secondsLeft, setSecondsLeft] = React.useState(25 * 60);
  const [isRunning, setIsRunning] = React.useState(false);
  const [immersiveStage, setImmersiveStage] = React.useState(false);
  const [focusSettingsOpen, setFocusSettingsOpen] = React.useState(false);
  const [focusSoundMuted, setFocusSoundMuted] = React.useState(false);
  const [compactStage, setCompactStage] = React.useState(false);
  const [stageRingSize, setStageRingSize] = React.useState(296);
  const [phase, setPhase] = React.useState<'focus' | 'break'>('focus');
  const [breakEnabled, setBreakEnabled] = React.useState(false);
  const [breakAfterMinutes, setBreakAfterMinutes] = React.useState(20);
  const [breakMinutes, setBreakMinutes] = React.useState(5);
  const [breakUsed, setBreakUsed] = React.useState(false);
  const [ambientPreset, setAmbientPreset] = React.useState<AmbientPreset>('rain');
  const [ambientVolume, setAmbientVolume] = React.useState(45);
  const [previewingPreset, setPreviewingPreset] = React.useState<AmbientPreset | null>(null);
  const [customMinutes, setCustomMinutes] = React.useState('');
  const [justCompleted, setJustCompleted] = React.useState(false);
  const previewTimerRef = React.useRef<number | null>(null);

  const openTasks = tasks.filter((task) => !task.completed && (!task.dueDate || task.dueDate <= todayISO));
  const activeTask = tasks.find((task) => task.id === focusTaskId) ?? openTasks[0] ?? null;

  React.useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  React.useEffect(() => {
    if (!isRunning || secondsLeft !== 0) return;

    if (phase === 'focus' && breakEnabled && !breakUsed) {
      setPhase('break');
      setBreakUsed(true);
      setSecondsLeft(breakMinutes * 60);
      soundscape.stopAmbient();
      setPreviewingPreset(null);
      return;
    }

    if (phase === 'break') {
      setPhase('focus');
      setSecondsLeft((selectedMinutes - breakAfterMinutes) * 60);
      if (soundEnabled && !focusSoundMuted) soundscape.startAmbient(ambientPreset, ambientVolume / 100);
      return;
    }

    setIsRunning(false);
    setImmersiveStage(false);
    soundscape.stopAmbient();
    setJustCompleted(true);
    setPhase('focus');
    setBreakUsed(false);
    setSecondsLeft(selectedMinutes * 60);
    completeFocusSession(selectedMinutes);
  }, [
    ambientPreset,
    ambientVolume,
    breakAfterMinutes,
    breakEnabled,
    breakMinutes,
    breakUsed,
    completeFocusSession,
    isRunning,
    phase,
    secondsLeft,
    selectedMinutes,
    focusSoundMuted,
    soundEnabled,
  ]);

  React.useEffect(() => {
    if (!immersiveStage) setFocusSettingsOpen(false);
  }, [immersiveStage]);

  React.useEffect(() => {
    if (!immersiveStage) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [immersiveStage]);

  React.useEffect(() => {
    const updateStageSize = () => {
      const compact = window.innerWidth < 640 || window.innerHeight < 700;
      setCompactStage(compact);
      setStageRingSize(
        compact ? Math.max(136, Math.min(224, Math.round(window.innerHeight * 0.26))) : 296
      );
    };
    updateStageSize();
    window.addEventListener('resize', updateStageSize);
    return () => window.removeEventListener('resize', updateStageSize);
  }, []);

  React.useEffect(() => {
    if (!isRunning && phase === 'focus' && !breakUsed) {
      setSecondsLeft(breakEnabled ? breakAfterMinutes * 60 : selectedMinutes * 60);
    }
  }, [breakAfterMinutes, breakEnabled, breakUsed, isRunning, phase, selectedMinutes]);

  const clearPreviewTimer = React.useCallback(() => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
  }, []);

  // Cleanup soundscape on unmount
  React.useEffect(() => {
    return () => {
      clearPreviewTimer();
      soundscape.stopAmbient();
    };
  }, [clearPreviewTimer]);

  React.useEffect(() => {
    if (!soundEnabled || focusSoundMuted) {
      clearPreviewTimer();
      setPreviewingPreset(null);
      soundscape.stopAmbient();
    }
  }, [clearPreviewTimer, focusSoundMuted, soundEnabled]);

  const handleToggleRun = () => {
    setJustCompleted(false);
    if (!isRunning) {
      clearPreviewTimer();
      setPreviewingPreset(null);
      setIsRunning(true);
      setImmersiveStage(true);
      if (soundEnabled && !focusSoundMuted && phase === 'focus') {
        soundscape.startAmbient(ambientPreset, ambientVolume / 100);
      }
    } else {
      setIsRunning(false);
      soundscape.stopAmbient();
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setImmersiveStage(false);
    setFocusSettingsOpen(false);
    setJustCompleted(false);
    setPhase('focus');
    setBreakUsed(false);
    clearPreviewTimer();
    setPreviewingPreset(null);
    soundscape.stopAmbient();
    setSecondsLeft(selectedMinutes * 60);
  };

  const handlePresetDuration = (mins: number) => {
    setIsRunning(false);
    setImmersiveStage(false);
    setFocusSettingsOpen(false);
    setPhase('focus');
    setBreakUsed(false);
    if (mins < 2) setBreakEnabled(false);
    setBreakAfterMinutes((current) => Math.min(current, Math.max(1, mins - 1)));
    clearPreviewTimer();
    setPreviewingPreset(null);
    soundscape.stopAmbient();
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
    setJustCompleted(false);
  };

  const handleSelectAmbient = (preset: AmbientPreset) => {
    clearPreviewTimer();
    setPreviewingPreset(null);
    setAmbientPreset(preset);
    if (!soundEnabled || focusSoundMuted) return;
    if (isRunning && phase === 'focus') {
      soundscape.startAmbient(preset, ambientVolume / 100);
      return;
    }
    if (isRunning && phase === 'break') return;
    soundscape.startAmbient(preset, ambientVolume / 100);
    setPreviewingPreset(preset);
    previewTimerRef.current = window.setTimeout(() => {
      soundscape.stopAmbient();
      setPreviewingPreset(null);
      previewTimerRef.current = null;
    }, 8000);
  };

  const handleCustomDuration = () => {
    const minutes = Number(customMinutes);
    if (!Number.isInteger(minutes) || minutes < 5 || minutes > 240) return;
    handlePresetDuration(minutes);
    setCustomMinutes('');
  };

  const totalSeconds =
    phase === 'break'
      ? breakMinutes * 60
      : breakEnabled && !breakUsed
      ? breakAfterMinutes * 60
      : breakEnabled
      ? (selectedMinutes - breakAfterMinutes) * 60
      : selectedMinutes * 60;
  const elapsedPercent = Math.max(
    0,
    Math.min(100, ((totalSeconds - secondsLeft) / Math.max(1, totalSeconds)) * 100)
  );
  const customMinutesValue = Number(customMinutes);
  const customMinutesValid =
    Number.isInteger(customMinutesValue) && customMinutesValue >= 5 && customMinutesValue <= 240;
  const displayMinutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const displaySeconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="relative"
    >
      {createPortal(
        <AnimatePresence>
          {immersiveStage ? (
            <motion.div
            key="focus-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="fixed inset-0 z-[100] flex h-[100dvh] flex-col items-center justify-center overflow-hidden bg-canvas/95 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl"
          >
            {/* Breathing Organic Background Aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-[460px] w-[460px] rounded-full bg-gradient-to-tr from-sage-300/30 via-amber-100/25 to-sky-200/30 blur-3xl animate-breathe-slow"
            />

            <button
              type="button"
              onClick={() => setFocusSettingsOpen((open) => !open)}
              aria-label="Focus sound settings"
              aria-expanded={focusSettingsOpen}
              aria-controls="immersive-focus-settings"
              title="Focus sound settings"
              className="absolute right-4 top-[calc(env(safe-area-inset-top)+1rem)] z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-canvas-card text-ink-700 shadow-bloom-sm transition-colors hover:bg-canvas-subtle bloom-focus"
            >
              <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!soundEnabled) {
                  setSoundEnabled(true);
                  setFocusSoundMuted(false);
                } else {
                  setFocusSoundMuted((muted) => !muted);
                }
              }}
              aria-label={soundEnabled && !focusSoundMuted ? 'Mute focus sound' : 'Enable focus sound'}
              aria-pressed={!(soundEnabled && !focusSoundMuted)}
              title={soundEnabled && !focusSoundMuted ? 'Mute focus sound' : 'Enable focus sound'}
              className="absolute right-[4.25rem] top-[calc(env(safe-area-inset-top)+1rem)] z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-canvas-card text-ink-700 shadow-bloom-sm transition-colors hover:bg-canvas-subtle bloom-focus"
            >
              {soundEnabled && !focusSoundMuted ? <Volume2 className="h-5 w-5" aria-hidden="true" /> : <VolumeX className="h-5 w-5" aria-hidden="true" />}
            </button>

            <AnimatePresence>
              {focusSettingsOpen ? (
                <motion.aside
                  id="immersive-focus-settings"
                  role="region"
                  aria-label="Focus sound settings"
                  initial={{ opacity: 0, x: 12, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 8, scale: 0.98 }}
                  transition={SPRING_GENTLE}
                  className="absolute right-4 top-[calc(env(safe-area-inset-top)+4.5rem)] z-30 max-h-[calc(100dvh-7rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-organic-lg border border-border-subtle bg-canvas-card p-4 text-left shadow-bloom-lg"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-lg font-medium text-ink-900">
                        Sound settings
                      </h2>
                      <p className="text-xs text-ink-500">
                        Adjust your sound without leaving focus.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFocusSettingsOpen(false)}
                      aria-label="Close focus sound settings"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-500 hover:bg-canvas-subtle bloom-focus"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {AMBIENT_PRESETS.map((preset) => {
                      const Icon = preset.icon;
                      const active = ambientPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectAmbient(preset.id)}
                          aria-pressed={active}
                          className={cn(
                            'flex min-h-11 items-center gap-2 rounded-xl border px-2.5 text-left text-xs font-medium transition-colors bloom-focus',
                            active
                              ? 'border-sage-500 bg-sage-50 text-sage-700'
                              : 'border-border-subtle bg-canvas-subtle/60 text-ink-700 hover:border-sage-300'
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="leading-tight">{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <label htmlFor="focus-sound-intensity" className="font-medium text-ink-700">
                        Sound intensity
                      </label>
                      <span className="font-mono text-ink-500">{ambientVolume}%</span>
                    </div>
                    <Slider
                      id="focus-sound-intensity"
                      value={[ambientVolume]}
                      min={5}
                      max={100}
                      step={5}
                      aria-label="Focus sound intensity"
                      onValueChange={([value]) => {
                        setAmbientVolume(value);
                        soundscape.setVolume(value / 100);
                      }}
                    />
                  </div>
                </motion.aside>
              ) : null}
            </AnimatePresence>

            <div
              className={cn(
                'relative z-10 flex min-h-0 w-full max-w-xl flex-col items-center justify-center text-center',
                compactStage ? 'gap-2' : 'gap-7'
              )}
            >
              <PebbleBadge
                tone="sage"
                className="px-3 py-1 text-[11px] sm:px-4 sm:py-1.5 sm:text-xs"
              >
                {phase === 'break' ? (
                  <>
                    <Coffee className="h-3.5 w-3.5" /> Restorative Break
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" /> Quiet Immersion · Notifications Silenced
                  </>
                )}
              </PebbleBadge>

              {activeTask ? (
                <div className="space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400 sm:text-xs">
                    {phase === 'break' ? 'Taking a moment away from' : 'Tending to'}
                  </p>
                  <h2
                    className={cn(
                      'line-clamp-2 font-serif font-medium text-ink-900',
                      compactStage ? 'text-xl' : 'text-2xl sm:text-3xl'
                    )}
                  >
                    {activeTask.title}
                  </h2>
                </div>
              ) : null}

              {/* Centerpiece Breathing Timer */}
              <ProgressRing
                value={elapsedPercent}
                size={stageRingSize}
                strokeWidth={compactStage ? 9 : 12}
                tone="sage"
                showAura
                ariaLabel="Focus timer progress"
              >
                <span
                  className={cn(
                    'font-mono font-medium tracking-tight text-ink-900',
                    compactStage ? 'text-4xl' : 'text-5xl sm:text-6xl'
                  )}
                >
                  {displayMinutes}:{displaySeconds}
                </span>
                <span className="mt-1 px-2 text-[10px] leading-tight text-ink-500 sm:mt-2 sm:text-xs">
                  {phase === 'break'
                    ? 'Let your mind rest before the next stretch'
                    : AMBIENT_PRESETS.find((p) => p.id === ambientPreset)?.label}
                </span>
              </ProgressRing>

              {/* Minimal Calm Controls */}
              <div
                className={cn(
                  'flex flex-wrap items-center justify-center',
                  compactStage ? 'gap-2' : 'gap-3'
                )}
              >
                <Button
                  variant="primary"
                  size={compactStage ? 'sm' : 'lg'}
                  onClick={handleToggleRun}
                  className={compactStage ? 'min-h-11 px-3 text-xs' : undefined}
                >
                  {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {isRunning
                    ? phase === 'break'
                      ? compactStage ? 'Pause break' : 'Pause Break'
                      : compactStage ? 'Pause' : 'Pause Focus'
                    : 'Resume'}
                </Button>
                {phase === 'break' ? (
                  <Button
                    variant="soft"
                    size={compactStage ? 'sm' : 'lg'}
                    className={compactStage ? 'min-h-11 px-3 text-xs' : undefined}
                    onClick={() => {
                      setPhase('focus');
                      setSecondsLeft((selectedMinutes - breakAfterMinutes) * 60);
                      if (soundEnabled && !focusSoundMuted) {
                        soundscape.startAmbient(ambientPreset, ambientVolume / 100);
                      }
                    }}
                  >
                    <Play className="h-4 w-4 text-sage-600" />{' '}
                    {compactStage ? 'Skip break' : 'Skip Break'}
                  </Button>
                ) : (
                  <Button
                    variant="soft"
                    size={compactStage ? 'sm' : 'lg'}
                    className={compactStage ? 'min-h-11 px-3 text-xs' : undefined}
                    onClick={() => {
                      setIsRunning(false);
                      setImmersiveStage(false);
                      setFocusSettingsOpen(false);
                      soundscape.stopAmbient();
                      setJustCompleted(true);
                      setPhase('focus');
                      setBreakUsed(false);
                      setSecondsLeft(selectedMinutes * 60);
                      completeFocusSession(selectedMinutes);
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4 text-sage-600" />{' '}
                    {compactStage ? 'Finish' : 'Complete Early'}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="min-h-11 min-w-11"
                  onClick={() => setImmersiveStage(false)}
                  aria-label="Exit full screen stage while keeping timer"
                >
                  <Minimize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            </motion.div>
          ) : null}
        </AnimatePresence>,
        document.body
      )}

      {/* Standard Focus Preparation Sanctuary */}
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-sage-600">
              Single-Tasking Sanctuary
            </p>
            <h1 className="mt-1 font-serif text-3xl font-medium text-ink-900">
              Unhurried Deep Focus
            </h1>
          </div>
        </div>

        {/* Satisfying Session Completion Banner */}
        <AnimatePresence>
          {justCompleted ? (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_GENTLE}
              className="rounded-organic-lg border border-sage-300 bg-gradient-to-r from-sage-50 via-canvas-card to-amber-50 p-5 shadow-bloom-md"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-serif text-xl font-medium text-ink-900">
                    Session Complete — Beautifully Tended
                  </p>
                  <p className="text-sm text-ink-500">
                    Take a slow breath, stretch your shoulders, and sip some water before moving on.
                  </p>
                </div>
                {activeTask && !activeTask.completed ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => toggleTask(activeTask.id)}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Mark “{activeTask.title.slice(0, 22)}…” Done
                  </Button>
                ) : null}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Center Timer Stage Card */}
          <OrganicCard elevated className="lg:col-span-7 flex flex-col items-center text-center py-8">
            {/* Duration Selector Pills */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-6">
              {DURATION_PRESETS.map((preset) => (
                <button
                  key={preset.minutes}
                  type="button"
                  onClick={() => handlePresetDuration(preset.minutes)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                    selectedMinutes === preset.minutes
                      ? 'bg-sage-500 text-white shadow-bloom-xs'
                      : 'bg-canvas-subtle text-ink-500 hover:text-ink-900'
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <ProgressRing
              value={elapsedPercent}
              size={256}
              strokeWidth={13}
              tone="sage"
              showAura={isRunning}
              ariaLabel="Focus session timer"
            >
              <span className="text-[11px] font-mono uppercase tracking-widest text-ink-400">
                {phase === 'break' ? 'On break' : isRunning ? 'Immersed' : 'Ready'}
              </span>
              <span className="mt-1 font-mono text-5xl font-semibold text-ink-900">
                {displayMinutes}:{displaySeconds}
              </span>
              <span className="mt-1.5 text-xs text-ink-500">
                {phase === 'break'
                  ? 'Rest your eyes and shoulders'
                  : isRunning
                  ? 'Breathing steadily'
                  : 'One gentle thing at a time'}
              </span>
            </ProgressRing>

            <div className="mt-7 flex items-center gap-3">
              <Button variant="primary" size="lg" onClick={handleToggleRun}>
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isRunning
                  ? phase === 'break'
                    ? 'Pause Break'
                    : 'Pause Focus'
                  : phase === 'break'
                  ? 'Resume Break'
                  : 'Begin Focus Sanctuary'}
              </Button>
              <Button variant="soft" size="icon" onClick={handleReset} aria-label="Reset timer">
                <RotateCcw className="h-4 w-4" />
              </Button>
              {isRunning ? (
                <Button
                  variant="soft"
                  size="icon"
                  onClick={() => setImmersiveStage(true)}
                  aria-label="Expand immersive view"
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              ) : null}
            </div>

            <div className="mt-6 w-full max-w-md space-y-4 rounded-organic-md border border-border-subtle bg-canvas-subtle/65 p-4 text-left">
              <div>
                <label
                  htmlFor="custom-focus-minutes"
                  className="mb-1.5 block text-xs font-medium text-ink-700"
                >
                  Custom focus length (5–240 minutes)
                </label>
                <div className="flex gap-2">
                  <input
                    id="custom-focus-minutes"
                    type="number"
                    inputMode="numeric"
                    min={5}
                    max={240}
                    value={customMinutes}
                    disabled={isRunning}
                    onChange={(event) => setCustomMinutes(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        handleCustomDuration();
                      }
                    }}
                    className="h-11 min-w-0 flex-1 rounded-organic-md border border-border-subtle bg-canvas-card px-3 text-base text-ink-900 focus:border-sage-500 focus:outline-none disabled:opacity-60"
                    placeholder="Minutes"
                  />
                  <Button
                    type="button"
                    variant="soft"
                    disabled={isRunning || !customMinutesValid}
                    onClick={handleCustomDuration}
                  >
                    Set length
                  </Button>
                </div>
                {customMinutes && !customMinutesValid ? (
                  <p className="mt-1.5 text-xs text-peach-600" role="status">
                    Choose a whole number from 5 to 240.
                  </p>
                ) : null}
              </div>
              <fieldset disabled={isRunning || phase === 'break'} className="space-y-3">
                <label className="flex min-h-11 items-center gap-2 text-sm text-ink-700">
                  <input
                    type="checkbox"
                    checked={breakEnabled}
                    disabled={selectedMinutes < 2}
                    onChange={(event) => setBreakEnabled(event.target.checked)}
                    className="h-4 w-4 accent-sage-600"
                  />
                  Add one break during this focus session
                </label>
                {breakEnabled ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="focus-before-break"
                        className="mb-1.5 flex min-h-10 items-end text-xs font-medium leading-snug text-ink-700"
                      >
                        Focus before break (min)
                      </label>
                      <input
                        id="focus-before-break"
                        type="number"
                        min={1}
                        max={selectedMinutes - 1}
                        value={breakAfterMinutes}
                        onChange={(event) => {
                          const next = Number(event.target.value);
                          if (Number.isInteger(next)) {
                            setBreakAfterMinutes(Math.min(selectedMinutes - 1, Math.max(1, next)));
                          }
                        }}
                        className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-card px-3 text-base text-ink-900 focus:border-sage-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="break-length"
                        className="mb-1.5 flex min-h-10 items-end text-xs font-medium leading-snug text-ink-700"
                      >
                        Break length (min)
                      </label>
                      <input
                        id="break-length"
                        type="number"
                        min={1}
                        max={30}
                        value={breakMinutes}
                        onChange={(event) => {
                          const next = Number(event.target.value);
                          if (Number.isInteger(next)) setBreakMinutes(Math.min(30, Math.max(1, next)));
                        }}
                        className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-card px-3 text-base text-ink-900 focus:border-sage-500 focus:outline-none"
                      />
                    </div>
                  </div>
                ) : null}
              </fieldset>
            </div>
          </OrganicCard>

          {/* Right Column: Task Anchor + Generative Ambient Soundscape */}
          <div className="lg:col-span-5 space-y-5">
            {/* Intention Anchor */}
            <OrganicCard className="space-y-3">
              {theme === 'avocado' ? (
                <div className="flex items-center gap-3 rounded-organic-md bg-sage-50/80 p-2.5 border border-sage-200/70">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-2 ring-white shadow-sm">
                    <img
                      src="/themes/avocado/avo-zen.jpg"
                      alt="Peaceful Zen Avocado"
                      className="h-full w-full object-cover scale-110"
                    />
                  </div>
                  <div>
                    <p className="font-serif text-sm font-medium text-ink-900">
                      Avocado Zen Stillness
                    </p>
                    <p className="text-[11px] text-ink-500 leading-snug">
                      Soften your gaze, breathe slowly, and tend to one seed at a time.
                    </p>
                  </div>
                </div>
              ) : theme === 'capybara' ? (
                <div className="flex items-center gap-3 rounded-organic-md bg-sage-50/80 p-2.5 border border-sage-200/70">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-2 ring-white shadow-sm">
                    <img
                      src="/themes/capybara/capy-stack-tangerine.jpg"
                      alt="Stacked Yuzu Capybaras"
                      className="h-full w-full object-cover scale-110"
                    />
                  </div>
                  <div>
                    <p className="font-serif text-sm font-medium text-ink-900">
                      Capybara Yuzu Calm
                    </p>
                    <p className="text-[11px] text-ink-500 leading-snug">
                      Unbothered and steady—balance one intention on your head at a time.
                    </p>
                  </div>
                </div>
              ) : null}
              <h2 className="font-serif text-lg font-medium text-ink-900">Intention in Focus</h2>
              <select
                value={activeTask?.id ?? ''}
                onChange={(e) => setFocusTask(e.target.value || null)}
                aria-label="Choose task to focus on"
                className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/70 px-3.5 text-sm text-ink-900 focus:border-sage-500 focus:outline-none cursor-pointer"
              >
                {tasks
                  .filter((t) => !t.completed)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.durationMin}m)
                    </option>
                  ))}
              </select>
              <p className="text-xs text-ink-500 leading-relaxed">
                When Focus starts, surrounding distractions fade and your chosen ambient soundscape begins gently.
              </p>
            </OrganicCard>

            {/* Ambient Soundscapes */}
            <OrganicCard className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-lg font-medium text-ink-900">
                    Ambient Soundscape
                  </h2>
                  <p className="text-xs text-ink-500">
                    {previewingPreset
                      ? 'Previewing for 8 seconds'
                      : 'Choose a sound to hear a short preview'}
                  </p>
                </div>
                <Volume2 className="h-4 w-4 text-sage-500" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {AMBIENT_PRESETS.map((preset) => {
                  const Icon = preset.icon;
                  const active = ambientPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectAmbient(preset.id)}
                      aria-pressed={active}
                      className={cn(
                        'flex flex-col items-start rounded-organic-md border p-3 text-left transition-all cursor-pointer bloom-focus',
                        active
                          ? 'border-sage-500 bg-sage-50/85 shadow-bloom-xs'
                          : 'border-border-subtle bg-canvas-card hover:border-sage-200'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 mb-1.5',
                          active ? 'text-sage-600' : 'text-ink-400'
                        )}
                      />
                      <span className="text-xs font-semibold text-ink-900">{preset.label}</span>
                      <span className="text-[11px] text-ink-500 leading-snug">{preset.desc}</span>
                      {previewingPreset === preset.id ? (
                        <span className="mt-1 text-[11px] font-medium text-sage-700" role="status">
                          Previewing now
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs text-ink-500">
                  <span>Soundscape Warmth</span>
                  <span className="font-mono">{ambientVolume}%</span>
                </div>
                <Slider
                  value={[ambientVolume]}
                  min={5}
                  max={100}
                  step={5}
                  aria-label="Ambient volume"
                  onValueChange={([val]) => {
                    setAmbientVolume(val);
                    soundscape.setVolume(val / 100);
                  }}
                />
              </div>
            </OrganicCard>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
