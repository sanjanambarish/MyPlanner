import * as React from 'react';
import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getDay,
  isSameDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  GripVertical,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  useBloomStore,
  type CalendarEventItem,
  type CategoryTone,
} from '@/store/useBloomStore';
import { cn, formatHour } from '@/lib/utils';
import { pageTransitionVariants, SPRING_MAGNETIC, SPRING_TACTILE } from '@/lib/motion';
import { OrganicCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input, PebbleBadge, Textarea } from '@/components/ui/Inputs';

type CalendarViewMode = 'day' | 'week' | 'month';

const HOURS = Array.from({ length: 24 }, (_, i) => i); // Full 24 hours: 12 AM (0) .. 11 PM (23)
const SLOT_HEIGHT = 56; // 1 hour = 56px

const EVENT_STYLES: Record<
  CategoryTone,
  { card: string; accent: string; label: string; dot: string }
> = {
  work: {
    card: 'bg-sage-100/90 border-sage-300 text-ink-900',
    accent: 'bg-sage-500',
    label: 'Craft & Work',
    dot: 'bg-sage-500',
  },
  ritual: {
    card: 'bg-amber-100/90 border-amber-400/50 text-ink-900',
    accent: 'bg-amber-500',
    label: 'Ritual',
    dot: 'bg-amber-500',
  },
  fitness: {
    card: 'bg-sky-100/90 border-sky-400/50 text-ink-900',
    accent: 'bg-sky-500',
    label: 'Movement',
    dot: 'bg-sky-500',
  },
  'self-care': {
    card: 'bg-peach-100/90 border-peach-300 text-ink-900',
    accent: 'bg-peach-500',
    label: 'Self-Care',
    dot: 'bg-peach-500',
  },
  creative: {
    card: 'bg-lavender-100/90 border-lavender-400/50 text-ink-900',
    accent: 'bg-lavender-500',
    label: 'Creative',
    dot: 'bg-lavender-500',
  },
};

const eventFormSchema = z.object({
  title: z.string().min(2, 'Give this block a gentle title'),
  category: z.enum(['work', 'ritual', 'fitness', 'self-care', 'creative']),
  startHour: z.coerce.number().min(0).max(23.5),
  durationHours: z.coerce.number().min(0.5).max(12),
  location: z.string().optional(),
  notes: z.string().optional(),
});
type EventFormValues = z.infer<typeof eventFormSchema>;

const DroppableHalfHourSlot: React.FC<{
  dayOffset: number;
  hour: number;
  onQuickCreate: (dayOffset: number, hour: number) => void;
}> = React.memo(({ dayOffset, hour, onQuickCreate }) => {
  const slotId = `slot:${dayOffset}:${hour}`;
  const { isOver, setNodeRef } = useDroppable({ id: slotId });

  return (
    <div
      ref={setNodeRef}
      onDoubleClick={() => onQuickCreate(dayOffset, hour)}
      title={`Double-click to schedule at ${formatHour(hour)}`}
      style={{ height: SLOT_HEIGHT / 2 }}
      className={cn(
        'border-b border-border-subtle/45 transition-colors',
        hour % 1 === 0 ? 'border-border-subtle/70' : 'border-dashed',
        isOver && 'bg-sage-200/55 ring-1 ring-inset ring-sage-500'
      )}
    />
  );
});
DroppableHalfHourSlot.displayName = 'DroppableHalfHourSlot';

const DraggableCalendarEvent: React.FC<{
  event: CalendarEventItem;
  onSelect: (ev: CalendarEventItem) => void;
}> = ({ event, onSelect }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: event.id,
    data: event,
  });

  const styleMeta = EVENT_STYLES[event.category];
  const topPx = event.startHour * SLOT_HEIGHT;
  const heightPx = Math.max(28, event.durationHours * SLOT_HEIGHT - 4);

  const dragStyle: React.CSSProperties = {
    top: topPx + 2,
    height: heightPx,
    transform: transform
      ? `${CSS.Translate.toString(transform)} rotate(2.2deg) scale(1.03)`
      : undefined,
    zIndex: isDragging ? 50 : 15,
  };

  return (
    <div
      ref={setNodeRef}
      style={dragStyle}
      {...listeners}
      {...attributes}
      role="button"
      tabIndex={0}
      aria-label={`${event.title}, ${formatHour(event.startHour)}, ${event.durationHours} hours`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(event);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(event);
        }
      }}
      className={cn(
        'group absolute left-0.5 right-0.5 overflow-hidden rounded-organic-sm border px-1 py-1 transition-shadow cursor-grab active:cursor-grabbing select-none bloom-focus sm:left-1.5 sm:right-1.5 sm:px-2.5 sm:py-1.5',
        styleMeta.card,
        isDragging ? 'shadow-bloom-lg opacity-95' : 'shadow-bloom-xs hover:shadow-bloom-md'
      )}
    >
      <span className={cn('absolute bottom-0 left-0 top-0 w-1', styleMeta.accent)} />
      <div className="flex items-start justify-between gap-1 pl-1 sm:pl-1">
        <div className="min-w-0">
          <p className="truncate text-[9px] font-semibold leading-tight sm:text-xs">{event.title}</p>
          <p className="hidden font-mono text-[10px] opacity-75 sm:block">
            {formatHour(event.startHour)} · {event.durationHours}h
          </p>
        </div>
        <GripVertical className="hidden h-3.5 w-3.5 shrink-0 opacity-40 group-hover:opacity-80 sm:block" />
      </div>
    </div>
  );
};

export const CalendarPage: React.FC = () => {
  const events = useBloomStore((s) => s.events);
  const moveEvent = useBloomStore((s) => s.moveEvent);
  const addEvent = useBloomStore((s) => s.addEvent);
  const updateEvent = useBloomStore((s) => s.updateEvent);
  const deleteEvent = useBloomStore((s) => s.deleteEvent);

  const [viewMode, setViewMode] = React.useState<CalendarViewMode>('week');
  const [selectedOffset, setSelectedOffset] = React.useState<number>(0);
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [editingEventId, setEditingEventId] = React.useState<string | null>(null);
  const gridScrollRef = React.useRef<HTMLDivElement>(null);
  const pointerStartRef = React.useRef<{
    pointerId: number;
    x: number;
    y: number;
    suppressClick: boolean;
  } | null>(null);
  const swipedMonthDayRef = React.useRef(false);
  const swipeClickTimeoutRef = React.useRef<number | null>(null);
  const wheelDeltaRef = React.useRef(0);
  const wheelLockedRef = React.useRef(false);
  const wheelUnlockTimeoutRef = React.useRef<number | null>(null);
  const navigationDirectionRef = React.useRef<1 | -1>(1);
  const calendarMotion = useAnimationControls();
  const prefersReducedMotion = useReducedMotion();
  const previousOffsetRef = React.useRef(selectedOffset);

  const setCalendarOffset = (nextOffset: number) => {
    navigationDirectionRef.current = nextOffset >= selectedOffset ? 1 : -1;
    setSelectedOffset(nextOffset);
  };

  React.useEffect(() => {
    if (previousOffsetRef.current === selectedOffset) return;
    previousOffsetRef.current = selectedOffset;

    calendarMotion.start({
      x: prefersReducedMotion ? 0 : [navigationDirectionRef.current * 16, 0],
      opacity: prefersReducedMotion ? 1 : [0.82, 1],
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { duration: 0.24, ease: 'easeOut' },
    });
  }, [calendarMotion, prefersReducedMotion, selectedOffset]);

  React.useEffect(
    () => () => {
      if (swipeClickTimeoutRef.current !== null) {
        window.clearTimeout(swipeClickTimeoutRef.current);
      }
      if (wheelUnlockTimeoutRef.current !== null) {
        window.clearTimeout(wheelUnlockTimeoutRef.current);
      }
    },
    []
  );

  // Smoothly scroll 24-hour grid to ~7:30 AM on initial open while keeping 12 AM - 11:30 PM accessible
  React.useEffect(() => {
    if (viewMode !== 'month' && gridScrollRef.current) {
      gridScrollRef.current.scrollTop = 7.5 * SLOT_HEIGHT;
    }
  }, [viewMode]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const today = React.useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const selectedDate = addDays(today, selectedOffset);
  const periodStart = startOfWeek(selectedDate);
  const periodEnd = endOfWeek(selectedDate);
  const periodHeading =
    viewMode === 'month'
      ? format(selectedDate, 'MMMM yyyy')
      : viewMode === 'week'
        ? `${format(periodStart, 'MMM d')} – ${format(periodEnd, 'MMM d, yyyy')}`
        : format(selectedDate, 'EEEE, MMMM d, yyyy');
  const periodStepperLabel =
    viewMode === 'month'
      ? format(selectedDate, 'MMM yyyy')
      : viewMode === 'week'
        ? `${format(periodStart, 'MMM d')} – ${format(periodEnd, 'MMM d')}`
        : format(selectedDate, 'EEE, MMM d');

  const shiftSelectedPeriod = (direction: -1 | 1) => {
    const nextDate =
      viewMode === 'month'
        ? addMonths(selectedDate, direction)
        : addDays(selectedDate, direction * (viewMode === 'week' ? 7 : 1));
    setCalendarOffset(differenceInCalendarDays(nextDate, today));
  };

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: '',
      category: 'work',
      startHour: 10,
      durationHours: 1,
      location: '',
      notes: '',
    },
  });

  const handleOpenCreate = (dayOffset = selectedOffset, startHour = 10) => {
    setEditingEventId(null);
    setCalendarOffset(dayOffset);
    form.reset({
      title: '',
      category: 'work',
      startHour,
      durationHours: 1,
      location: '',
      notes: '',
    });
    setCreateDialogOpen(true);
  };

  const onSubmitCreate = (values: EventFormValues) => {
    const eventDetails = {
      title: values.title,
      category: values.category,
      dayOffset: selectedOffset,
      startHour: values.startHour,
      durationHours: values.durationHours,
      location: values.location,
      notes: values.notes,
    };
    if (editingEventId) {
      updateEvent(editingEventId, eventDetails);
      setEditingEventId(null);
    } else {
      addEvent(eventDetails);
    }
    setCreateDialogOpen(false);
  };

  const handleOpenEdit = (event: CalendarEventItem) => {
    setEditingEventId(event.id);
    setCalendarOffset(event.dayOffset);
    form.reset({
      title: event.title,
      category: event.category,
      startHour: event.startHour,
      durationHours: event.durationHours,
      location: event.location ?? '',
      notes: event.notes ?? '',
    });
    setCreateDialogOpen(true);
  };

  const handleDragEnd = (e: DragEndEvent) => {
    const overId = e.over?.id;
    if (!overId || typeof overId !== 'string' || !overId.startsWith('slot:')) return;
    const [, dayStr, hourStr] = overId.split(':');
    const nextDayOffset = Number(dayStr);
    const nextStartHour = Number(hourStr);
    moveEvent(String(e.active.id), nextDayOffset, nextStartHour);
    setCalendarOffset(nextDayOffset);
  };

  const weekBase = selectedOffset - selectedDate.getDay();
  const visibleOffsets =
    viewMode === 'day'
      ? [selectedOffset]
      : Array.from({ length: 7 }, (_, i) => weekBase + i);

  const handleCalendarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      event.target !== event.currentTarget ||
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      shiftSelectedPeriod(event.key === 'ArrowLeft' ? -1 : 1);
    }
  };

  const handleCalendarPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    if (swipeClickTimeoutRef.current !== null) {
      window.clearTimeout(swipeClickTimeoutRef.current);
      swipeClickTimeoutRef.current = null;
    }
    swipedMonthDayRef.current = false;

    const target = event.target instanceof Element ? event.target : null;
    const monthDay = target?.closest('[data-calendar-day]');
    const swipeControl = target?.closest('[data-calendar-swipe]');
    const interactive = target?.closest(
      'button, a, input, select, textarea, [role="button"], [contenteditable="true"]'
    );
    if (interactive && !monthDay && !swipeControl) {
      pointerStartRef.current = null;
      return;
    }

    pointerStartRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      suppressClick: Boolean(monthDay || swipeControl),
    };
  };

  const handleCalendarPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start || start.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.35) return;

    if (start.suppressClick) {
      swipedMonthDayRef.current = true;
      swipeClickTimeoutRef.current = window.setTimeout(() => {
        swipedMonthDayRef.current = false;
        swipeClickTimeoutRef.current = null;
      }, 500);
    }
    shiftSelectedPeriod(deltaX < 0 ? 1 : -1);
  };

  const handleCalendarWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (wheelLockedRef.current) return;
    const horizontalDelta = event.deltaX || (event.shiftKey ? event.deltaY : 0);
    if (!horizontalDelta) return;
    if (!event.shiftKey && Math.abs(horizontalDelta) < Math.abs(event.deltaY) * 1.2) return;

    event.preventDefault();
    wheelDeltaRef.current += horizontalDelta;
    if (Math.abs(wheelDeltaRef.current) < 72) return;

    shiftSelectedPeriod(wheelDeltaRef.current > 0 ? 1 : -1);
    wheelDeltaRef.current = 0;
    wheelLockedRef.current = true;
    wheelUnlockTimeoutRef.current = window.setTimeout(() => {
      wheelLockedRef.current = false;
      wheelUnlockTimeoutRef.current = null;
    }, 420);
  };

  const handleCalendarClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!swipedMonthDayRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    swipedMonthDayRef.current = false;
    if (swipeClickTimeoutRef.current !== null) {
      window.clearTimeout(swipeClickTimeoutRef.current);
      swipeClickTimeoutRef.current = null;
    }
  };

  // Current time indicator position across full 24 hours
  const now = new Date();
  const nowDecimalHour = now.getHours() + now.getMinutes() / 60;
  const showNowLine = nowDecimalHour >= 0 && nowDecimalHour <= 24;
  const nowTopPx = nowDecimalHour * SLOT_HEIGHT;

  // Selected day events for Side Panel
  const selectedDayEvents = events
    .filter((ev) => ev.dayOffset === selectedOffset)
    .toSorted((a, b) => a.startHour - b.startHour);
  const scheduledHours = selectedDayEvents.reduce((acc, ev) => acc + ev.durationHours, 0);

  // Month View Days
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingEmptyDays = getDay(monthStart);

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-6"
    >
      {/* Calendar Header & Natural View Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-ink-500">
            <CalendarIcon className="h-3.5 w-3.5 text-sage-500" />
            <span>Magnetic Time Atelier</span>
          </div>
          <h1 className="mt-1 font-serif text-2xl font-medium text-ink-900 sm:text-3xl">
            {periodHeading}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date Stepper */}
          <div className="inline-flex items-center rounded-full border border-border-subtle bg-canvas-card p-1 shadow-bloom-xs">
            <button
              type="button"
              onClick={() => shiftSelectedPeriod(-1)}
              aria-label="Previous period"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink-500 hover:bg-canvas-subtle hover:text-ink-900 cursor-pointer bloom-focus"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span
              aria-live="polite"
              className="max-w-[9rem] min-w-[6.5rem] truncate px-1 text-center text-xs font-medium text-ink-700 sm:max-w-none sm:min-w-[8rem]"
            >
              {periodStepperLabel}
            </span>
            <button
              type="button"
              onClick={() => setCalendarOffset(0)}
              aria-label="Go to today"
              title="Go to today"
              className="inline-flex h-11 min-w-11 items-center justify-center rounded-full px-2 text-xs font-medium text-ink-700 hover:text-sage-600 cursor-pointer bloom-focus"
            >
              <CalendarIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => shiftSelectedPeriod(1)}
              aria-label="Next period"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink-500 hover:bg-canvas-subtle hover:text-ink-900 cursor-pointer bloom-focus"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* View Mode Zoom Switcher */}
          <div
            role="tablist"
            aria-label="Calendar view mode"
            className="inline-flex items-center rounded-full border border-border-subtle bg-canvas-card p-1 shadow-bloom-xs"
          >
            {(['day', 'week', 'month'] as const).map((mode) => {
              const active = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    'relative rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer bloom-focus',
                    active ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900'
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="calendar-view-pill"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-full bg-sage-100/90"
                    />
                  ) : null}
                  <span className="relative z-10">{mode}</span>
                </button>
              );
            })}
          </div>

          <Button size="sm" onClick={() => handleOpenCreate(selectedOffset, 11)}>
            <Plus className="h-4 w-4" /> Plant Block
          </Button>
        </div>
      </div>

      {/* Calendar Main Grid + Selected Day Side Panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Main Zooming Calendar Surface */}
        <div
          className="xl:col-span-9 rounded-organic-md bloom-focus"
          role="region"
          aria-label="Calendar"
          aria-keyshortcuts="ArrowLeft ArrowRight"
          tabIndex={0}
          onKeyDown={handleCalendarKeyDown}
          onPointerDown={handleCalendarPointerDown}
          onPointerUp={handleCalendarPointerUp}
          onPointerCancel={() => {
            pointerStartRef.current = null;
          }}
          onWheel={handleCalendarWheel}
          onClickCapture={handleCalendarClickCapture}
          style={{ touchAction: 'pan-y pinch-zoom' }}
        >
          <motion.div animate={calendarMotion}>
          <AnimatePresence mode="wait">
            {viewMode === 'month' ? (
              <motion.div
                key="month-view"
                variants={{
                  initial: { opacity: 0, scale: 0.97 },
                  animate: { opacity: 1, scale: 1 },
                  exit: { opacity: 0, scale: 0.98 },
                }}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={SPRING_MAGNETIC}
              >
                <OrganicCard initial={false} noPadding className="overflow-hidden">
                  <div className="grid grid-cols-7 border-b border-border-subtle bg-canvas-subtle/60 py-2.5 text-center text-xs font-mono uppercase tracking-wider text-ink-500">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                      <div key={d}>{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 auto-rows-[108px] sm:auto-rows-[122px]">
                    {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
                      <div
                        key={`empty-${idx}`}
                        className="border-b border-r border-border-subtle/50 bg-canvas-subtle/25"
                      />
                    ))}
                    {monthDays.map((dayDate) => {
                      const diffDays = Math.round(
                        (dayDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                      );
                      const dayEvs = events
                        .filter((e) => e.dayOffset === diffDays)
                        .toSorted((a, b) => a.startHour - b.startHour);
                      const isTodayCell = isSameDay(dayDate, today);
                      const isSelectedCell = diffDays === selectedOffset;

                      return (
                        <button
                          key={dayDate.toISOString()}
                          type="button"
                          onClick={() => setCalendarOffset(diffDays)}
                          onDoubleClick={() => {
                            setCalendarOffset(diffDays);
                            setViewMode('day');
                          }}
                          data-calendar-day
                          className={cn(
                            'flex flex-col items-start border-b border-r border-border-subtle/60 p-2 text-left transition-colors cursor-pointer bloom-focus',
                            isSelectedCell
                              ? 'bg-sage-50/80'
                              : 'hover:bg-canvas-subtle/55'
                          )}
                        >
                          <span
                            className={cn(
                              'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                              isTodayCell
                                ? 'bg-peach-500 text-white font-semibold'
                                : isSelectedCell
                                ? 'bg-sage-500 text-white'
                                : 'text-ink-700'
                            )}
                          >
                            {format(dayDate, 'd')}
                          </span>
                          <div className="mt-1.5 w-full space-y-1 overflow-hidden">
                            {dayEvs.slice(0, 2).map((ev) => (
                              <div
                                key={ev.id}
                                className={cn(
                                  'truncate rounded-full px-2 py-0.5 text-[10px] font-medium border',
                                  EVENT_STYLES[ev.category].card
                                )}
                              >
                                {ev.title}
                              </div>
                            ))}
                            {dayEvs.length > 2 ? (
                              <span className="pl-1 text-[10px] text-ink-400">
                                +{dayEvs.length - 2} more
                              </span>
                            ) : null}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </OrganicCard>
              </motion.div>
            ) : (
              <motion.div
                key={viewMode}
                variants={{
                  initial: { opacity: 0, scale: 0.98 },
                  animate: { opacity: 1, scale: 1 },
                  exit: { opacity: 0, scale: 0.98 },
                }}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={SPRING_MAGNETIC}
              >
                <OrganicCard initial={false} noPadding className="overflow-hidden">
                  {/* Column Day Headers */}
                  <div
                    className="grid border-b border-border-subtle bg-canvas-subtle/55"
                    style={{
                      gridTemplateColumns: `clamp(36px, 8vw, 64px) repeat(${visibleOffsets.length}, minmax(0, 1fr))`,
                    }}
                  >
                    <div className="self-end p-1 text-center font-mono text-[9px] uppercase text-ink-400 sm:p-3 sm:text-[10px]">
                      Time
                    </div>
                    {visibleOffsets.map((offset) => {
                      const colDate = addDays(today, offset);
                      const isTodayCol = offset === 0;
                      const isSelectedCol = offset === selectedOffset;
                      return (
                        <button
                          key={offset}
                          type="button"
                          onClick={() => setCalendarOffset(offset)}
                          aria-label={format(colDate, 'EEEE, MMMM d')}
                          data-calendar-swipe
                          className={cn(
                            'flex min-w-0 flex-col items-center justify-center border-l border-border-subtle/70 py-2 transition-colors cursor-pointer bloom-focus sm:py-3',
                            isSelectedCol ? 'bg-sage-50/70' : 'hover:bg-canvas-subtle/80'
                          )}
                        >
                          <span className="text-[9px] font-mono uppercase leading-none text-ink-500 sm:text-[11px]">
                            {format(colDate, 'EEE')}
                          </span>
                          <span
                            className={cn(
                              'mt-1 inline-flex h-7 w-7 items-center justify-center rounded-full font-serif text-sm font-medium sm:h-8 sm:w-8 sm:text-base',
                              isTodayCol
                                ? 'bg-peach-500 text-white shadow-bloom-glow-peach'
                                : isSelectedCol
                                ? 'bg-sage-500 text-white'
                                : 'text-ink-900'
                            )}
                          >
                            {format(colDate, 'd')}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Scrollable Magnetic 24-Hour Grid (12:00 AM - 11:30 PM) */}
                  <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                    <div
                      ref={gridScrollRef}
                      className="max-h-[620px] overflow-x-auto overflow-y-auto"
                    >
                      <div
                        className="grid w-full"
                        style={{
                          gridTemplateColumns: `clamp(36px, 8vw, 64px) repeat(${visibleOffsets.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {/* Hour Labels Gutter */}
                        <div className="bg-canvas-subtle/30">
                          {HOURS.map((hour) => (
                            <div
                              key={hour}
                              style={{ height: SLOT_HEIGHT }}
                              className="pr-1 pt-1 text-right font-mono text-[8px] text-ink-400 sm:pr-2.5 sm:text-[10px]"
                            >
                              {formatHour(hour)}
                            </div>
                          ))}
                        </div>

                        {/* Day Columns with Half-Hour Magnetic Drop Zones */}
                        {visibleOffsets.map((offset) => {
                          const colEvents = events.filter((ev) => ev.dayOffset === offset);
                          const isTodayCol = offset === 0;

                          return (
                            <div
                              key={offset}
                              className={cn(
                                'relative border-l border-border-subtle/70',
                                offset === selectedOffset && 'bg-sage-50/25'
                              )}
                            >
                              {HOURS.map((hour) => (
                                <React.Fragment key={hour}>
                                  <DroppableHalfHourSlot
                                    dayOffset={offset}
                                    hour={hour}
                                    onQuickCreate={handleOpenCreate}
                                  />
                                  <DroppableHalfHourSlot
                                    dayOffset={offset}
                                    hour={hour + 0.5}
                                    onQuickCreate={handleOpenCreate}
                                  />
                                </React.Fragment>
                              ))}

                              {/* Live Current Time Indicator */}
                              {isTodayCol && showNowLine ? (
                                <div
                                  style={{ top: nowTopPx }}
                                  aria-label="Current time"
                                  className="pointer-events-none absolute left-0 right-0 z-30 flex items-center"
                                >
                                  <span className="-ml-1.5 h-3 w-3 rounded-full bg-peach-500 ring-4 ring-peach-300/40" />
                                  <span className="h-[2px] flex-1 bg-peach-500" />
                                </div>
                              ) : null}

                              {/* Draggable Events */}
                              {colEvents.map((ev) => (
                                <DraggableCalendarEvent
                                  key={ev.id}
                                  event={ev}
                                  onSelect={() => setCalendarOffset(ev.dayOffset)}
                                />
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </DndContext>
                </OrganicCard>
                <p className="mt-2 text-xs text-ink-400">
                  Swipe or drag horizontally, scroll sideways with a trackpad, or focus the calendar and use the left/right arrow keys to change periods. Drag any block to reschedule, or double-click a time slot to plant a block.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
          </motion.div>
        </div>

        {/* Selected Day Side Panel */}
        <div className="xl:col-span-3 space-y-5">
          <OrganicCard className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-sage-600">
                  {selectedOffset === 0 ? 'Today’s Sanctuary' : format(selectedDate, 'EEEE')}
                </p>
                <h2 className="font-serif text-2xl font-medium text-ink-900">
                  {format(selectedDate, 'MMM d')}
                </h2>
              </div>
              <PebbleBadge tone={scheduledHours <= 6 ? 'sage' : 'peach'}>
                {scheduledHours}h planned
              </PebbleBadge>
            </div>

            {/* Breathing Space Pace Meter */}
            <div className="rounded-organic-md bg-canvas-subtle/75 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink-700">Breathing Room</span>
                <span className="font-mono text-sage-600">
                  {Math.max(0, 10 - scheduledHours).toFixed(1)}h open
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-canvas-card">
                <motion.div
                  className={cn(
                    'h-full rounded-full',
                    scheduledHours <= 6 ? 'bg-sage-500' : 'bg-peach-500'
                  )}
                  animate={{ width: `${Math.min(100, (scheduledHours / 10) * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-ink-500 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-sage-500 shrink-0" />
                {scheduledHours <= 6
                  ? 'Healthy pace — room for spontaneous rest.'
                  : 'Full day — consider softening one afternoon block.'}
              </p>
            </div>

            {/* Chronological Event Cards for Selected Day */}
            <div className="space-y-2.5">
              {selectedDayEvents.length > 0 ? (
                selectedDayEvents.map((ev) => {
                  const meta = EVENT_STYLES[ev.category];
                  return (
                    <div
                      key={ev.id}
                      className="group rounded-organic-md border border-border-subtle bg-canvas-card p-3 shadow-bloom-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                          <span className="font-mono text-[11px] text-ink-500">
                            {formatHour(ev.startHour)} –{' '}
                            {formatHour(ev.startHour + ev.durationHours)}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(ev)}
                            aria-label={`Edit ${ev.title}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-400 hover:bg-sage-50 hover:text-sage-600 cursor-pointer bloom-focus"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEvent(ev.id)}
                            aria-label={`Delete ${ev.title}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-400 hover:bg-peach-50 hover:text-peach-600 cursor-pointer bloom-focus"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 text-sm font-medium text-ink-900">{ev.title}</p>
                      {ev.location ? (
                        <p className="mt-1 flex items-center gap-1 text-xs text-ink-500">
                          <MapPin className="h-3 w-3" /> {ev.location}
                        </p>
                      ) : null}
                      {ev.notes ? (
                        <p className="mt-1 text-xs text-ink-400 leading-relaxed">{ev.notes}</p>
                      ) : null}
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => moveEvent(ev.id, ev.dayOffset, ev.startHour + 0.5)}
                          className="inline-flex items-center gap-1 rounded-full bg-canvas-subtle px-2.5 py-1 text-[11px] text-ink-700 hover:bg-sage-100 cursor-pointer bloom-focus"
                        >
                          <Clock className="h-3 w-3" /> Nudge +30m
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="rounded-organic-md border border-dashed border-border-strong/60 p-5 text-center text-xs text-ink-500">
                  Open, unscheduled day. Plant a gentle block whenever you feel ready.
                </p>
              )}
            </div>

            <Button
              variant="soft"
              size="sm"
              onClick={() => handleOpenCreate(selectedOffset, 14)}
              className="w-full"
            >
              <Plus className="h-3.5 w-3.5" /> Add Block to {format(selectedDate, 'MMM d')}
            </Button>
          </OrganicCard>
        </div>
      </div>

      {/* Validated Create or Edit Time Block Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingEventId ? 'Edit Time Block' : 'Plant a Time Block'}</DialogTitle>
            <DialogDescription>
              Scheduling for {format(selectedDate, 'EEEE, MMMM d')}. Leave room around deep work.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmitCreate)} className="space-y-4">
            <div>
              <label htmlFor="ev-title" className="block text-xs font-medium text-ink-700 mb-1.5">
                Title
              </label>
              <Input
                id="ev-title"
                placeholder="e.g., Afternoon Tea & Portfolio Writing"
                {...form.register('title')}
              />
              {form.formState.errors.title ? (
                <p className="mt-1 text-xs text-peach-600">
                  {form.formState.errors.title.message}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="ev-cat" className="block text-xs font-medium text-ink-700 mb-1.5">
                  Domain
                </label>
                <select
                  id="ev-cat"
                  {...form.register('category')}
                  className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900 focus:border-sage-500 focus:outline-none"
                >
                  <option value="work">Work</option>
                  <option value="ritual">Ritual</option>
                  <option value="fitness">Movement</option>
                  <option value="self-care">Self-Care</option>
                  <option value="creative">Creative</option>
                </select>
              </div>

              <div>
                <label htmlFor="ev-start" className="block text-xs font-medium text-ink-700 mb-1.5">
                  Start Hour
                </label>
                <select
                  id="ev-start"
                  {...form.register('startHour')}
                  className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900 focus:border-sage-500 focus:outline-none"
                >
                  {HOURS.flatMap((h) => [
                    <option key={h} value={h}>
                      {formatHour(h)}
                    </option>,
                    <option key={h + 0.5} value={h + 0.5}>
                      {formatHour(h + 0.5)}
                    </option>,
                  ])}
                </select>
              </div>

              <div>
                <label htmlFor="ev-dur" className="block text-xs font-medium text-ink-700 mb-1.5">
                  Duration
                </label>
                <select
                  id="ev-dur"
                  {...form.register('durationHours')}
                  className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900 focus:border-sage-500 focus:outline-none"
                >
                  <option value={0.5}>30 min</option>
                  <option value={1}>1 hour</option>
                  <option value={1.5}>1.5 hours</option>
                  <option value={2}>2 hours</option>
                  <option value={3}>3 hours</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ev-loc" className="block text-xs font-medium text-ink-700 mb-1.5">
                Sanctuary / Location (optional)
              </label>
              <Input id="ev-loc" placeholder="e.g., Sunlit Desk or Cedar Park" {...form.register('location')} />
            </div>

            <div>
              <label htmlFor="ev-notes" className="block text-xs font-medium text-ink-700 mb-1.5">
                Gentle Note (optional)
              </label>
              <Textarea id="ev-notes" placeholder="Any calm intention for this block..." {...form.register('notes')} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingEventId ? 'Save Changes' : 'Plant Time Block'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};
