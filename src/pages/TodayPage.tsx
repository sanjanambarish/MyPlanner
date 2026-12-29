import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  addDays,
  addMonths,
  endOfMonth,
  format,
  getDaysInMonth,
  isValid,
  isWithinInterval,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Compass,
  Download,
  Droplets,
  FileSpreadsheet,
  FileText,
  Flame,
  Footprints,
  Heart,
  MoreHorizontal,
  MoonStar,
  Palette,
  Pencil,
  Plus,
  Settings2,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { requestAndSubscribePush } from '@/lib/notifications';
import {
  useBloomStore,
  type BloomTask,
  type CategoryTone,
  type MoodState,
} from '@/store/useBloomStore';
import { cn, formatHour, getTimeGreeting } from '@/lib/utils';
import { pageTransitionVariants, SPRING_GENTLE, SPRING_TACTILE } from '@/lib/motion';
import { OrganicCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { NumberTicker } from '@/components/ui/NumberTicker';
import { ProgressRing } from '@/components/ui/ProgressRing';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { EmptySanctuary, Input, PebbleBadge, Textarea } from '@/components/ui/Inputs';

const CATEGORY_META: Record<
  CategoryTone,
  { label: string; badge: 'sage' | 'amber' | 'sky' | 'peach' | 'lavender'; dot: string }
> = {
  work: { label: 'Craft & Work', badge: 'sage', dot: 'bg-sage-500' },
  ritual: { label: 'Ritual', badge: 'amber', dot: 'bg-amber-500' },
  fitness: { label: 'Movement', badge: 'sky', dot: 'bg-sky-500' },
  'self-care': { label: 'Self-Care', badge: 'peach', dot: 'bg-peach-500' },
  creative: { label: 'Creative', badge: 'lavender', dot: 'bg-lavender-500' },
};

const MOOD_OPTIONS: { id: MoodState; label: string; tone: string }[] = [
  { id: 'radiant', label: 'Radiant', tone: 'bg-amber-100/80 text-amber-500 border-amber-400/40' },
  { id: 'serene', label: 'Serene', tone: 'bg-sage-100/80 text-sage-600 border-sage-300/60' },
  { id: 'grounded', label: 'Grounded', tone: 'bg-sky-100/80 text-sky-500 border-sky-400/40' },
  { id: 'tender', label: 'Tender', tone: 'bg-peach-100/80 text-peach-500 border-peach-300/60' },
  { id: 'tired', label: 'Gentle / Low', tone: 'bg-lavender-100/80 text-lavender-500 border-lavender-300/60' },
];

const PREDEFINED_UNFINISHED_REASONS = [
  'Needed rest & recovery',
  'Deep focus went to another priority',
  'Energy felt low today',
  'Unexpected life detour came up',
  'Bigger than expected — splitting tomorrow',
  'Waiting on someone else',
  'Intentionally shifted to tomorrow',
];

const TaskRow: React.FC<{
  task: BloomTask;
  number: number;
  onToggle: (id: string, origin: { x: number; y: number }) => void;
  onFocus: (id: string) => void;
  onReflectReason: (task: BloomTask) => void;
  onSetReminder: (id: string, enabled: boolean, time?: string) => void;
  onEdit: (task: BloomTask) => void;
  onDelete: (id: string) => void;
  readOnly?: boolean;
}> = React.memo(
  ({
    task,
    number,
    onToggle,
    onFocus,
    onReflectReason,
    onSetReminder,
    onEdit,
    onDelete,
    readOnly = false,
  }) => {
    const [rippleKey, setRippleKey] = React.useState<number | null>(null);
    const [ripplePosition, setRipplePosition] = React.useState({ x: 0, y: 0 });
    const [editingAlarm, setEditingAlarm] = React.useState(false);
    const [moreActionsOpen, setMoreActionsOpen] = React.useState(false);
    const rowRef = React.useRef<HTMLDivElement>(null);
    const meta = CATEGORY_META[task.category];
    const dueDate = task.dueDate ? parseISO(task.dueDate) : null;
    const dueDateLabel = dueDate
      ? isValid(dueDate)
        ? format(dueDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
          ? 'Today'
          : format(dueDate, 'MMM d')
        : task.dueDate
      : null;
    const reminderControl = !readOnly && !task.completed ? (
      editingAlarm ? (
        <span className="inline-flex min-h-11 items-center gap-1 rounded-full border border-sage-400 bg-sage-50 px-2 sm:min-h-8">
          <Bell className="h-3 w-3 text-sage-600" aria-hidden="true" />
          <input
            type="time"
            autoFocus
            defaultValue={task.reminderTime || '15:00'}
            aria-label={`Reminder time for ${task.title}`}
            onBlur={(event) => {
              setEditingAlarm(false);
              if (event.target.value) {
                onSetReminder(task.id, true, event.target.value);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                setEditingAlarm(false);
                onSetReminder(
                  task.id,
                  true,
                  (event.target as HTMLInputElement).value
                );
              }
            }}
            className="w-[5.5rem] bg-transparent font-mono text-[11px] font-semibold text-ink-900 focus:outline-none"
          />
          {task.reminderEnabled ? (
            <button
              type="button"
              onMouseDown={(event) => {
                event.preventDefault();
                setEditingAlarm(false);
                onSetReminder(task.id, false, undefined);
              }}
              title="Turn off reminder"
              aria-label="Turn off reminder"
              className="text-ink-400 hover:text-peach-600 cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ) : null}
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setEditingAlarm(true)}
          aria-label={
            task.reminderEnabled && task.reminderTime
              ? `Edit reminder for ${task.title}, set for ${task.reminderTime}`
              : `Set reminder for ${task.title}`
          }
          title={
            task.reminderEnabled && task.reminderTime
              ? `Remind ${task.reminderTime}`
              : 'Set reminder'
          }
          className={cn(
            'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer bloom-focus sm:h-8 sm:w-auto sm:gap-1 sm:px-2.5 sm:py-0.5 sm:text-[11px] sm:font-medium',
            task.reminderEnabled && task.reminderTime
              ? 'border-sage-400 bg-sage-50 text-sage-700 dark:text-sage-600'
              : 'border-border-subtle bg-canvas-subtle/70 text-ink-500 hover:border-sage-300 hover:text-ink-900'
          )}
        >
          <Bell className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">
            {task.reminderEnabled && task.reminderTime
              ? `Remind ${task.reminderTime}`
              : 'Set reminder'}
          </span>
        </button>
      )
    ) : null;

  const handleStatusChange = (completed: boolean, e: React.MouseEvent<HTMLButtonElement>) => {
    if (readOnly) return;
    if (task.completed === completed) {
      if (!completed) onReflectReason(task);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (completed) {
      const rowRect = rowRef.current?.getBoundingClientRect();
      if (rowRect) {
        setRipplePosition({
          x: rect.left + rect.width / 2 - rowRect.left,
          y: rect.top + rect.height / 2 - rowRect.top,
        });
      }
      setRippleKey(Date.now());
    } else {
      onReflectReason(task);
    }
    onToggle(task.id, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <motion.div
      ref={rowRef}
      layout
      role="row"
      aria-rowindex={number + 1}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={SPRING_GENTLE}
      className={cn(
        'group relative grid grid-cols-[1.5rem_minmax(0,1fr)_2.75rem_3.25rem] items-center gap-x-1.5 border-b border-border-subtle px-2.5 py-2 last:border-b-0 sm:grid-cols-[2.25rem_minmax(0,1fr)_3rem_4rem] sm:gap-x-3 sm:px-4 sm:py-3',
        task.completed
          ? 'bg-canvas-subtle/45 opacity-75'
          : 'bg-canvas-card'
      )}
    >
      {/* Ripple Micro-animation on Check */}
      <AnimatePresence>
        {rippleKey ? (
          <motion.span
            key={rippleKey}
            initial={{ scale: 0.1, opacity: 0.45 }}
            animate={{ scale: 12, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            onAnimationComplete={() => setRippleKey(null)}
            style={{ left: ripplePosition.x, top: ripplePosition.y }}
            className="pointer-events-none absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sage-300/50"
          />
        ) : null}
      </AnimatePresence>

      <div
        role="cell"
        className="relative z-10 text-center font-mono text-sm font-medium text-ink-500"
      >
        {number}
      </div>

      <div role="cell" className="relative z-10 min-w-0">
        <div className="flex items-start justify-between gap-1">
          <p
            className={cn(
              'line-clamp-2 min-w-0 flex-1 text-sm font-medium leading-snug transition-colors sm:text-base',
              task.completed ? 'line-through text-ink-400' : 'text-ink-900'
            )}
          >
            {task.title}
          </p>
          <button
            type="button"
            onClick={() => setMoreActionsOpen((open) => !open)}
            disabled={readOnly}
            aria-label={`More actions for ${task.title}`}
            aria-expanded={moreActionsOpen}
            aria-controls={`task-actions-${task.id}`}
            title="More task actions"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-500 hover:bg-canvas-subtle bloom-focus sm:hidden"
          >
            <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {task.purpose ? (
          <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] leading-snug text-ink-500">
            <Compass className="h-3 w-3 shrink-0 text-sage-500" aria-hidden="true" />
            <span className="truncate">{task.purpose}</span>
          </p>
        ) : null}

        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
            <PebbleBadge tone={meta.badge} className="px-2 py-0.5 text-[10px]">
              <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
              {meta.label}
            </PebbleBadge>
            <span className="font-mono text-[10px] text-ink-500">{task.durationMin}m</span>
            {dueDateLabel ? (
              <span className="text-[10px] text-ink-500">{dueDateLabel}</span>
            ) : task.timeHint ? (
              <span className="text-[10px] text-ink-500">{task.timeHint}</span>
            ) : null}
            {task.essential && !task.completed ? (
              <span className="text-[10px] font-medium text-peach-600">Essential</span>
            ) : null}
          </div>

          <div className="hidden shrink-0 items-center gap-1 sm:flex">
            {reminderControl}
            <button
              type="button"
              disabled={readOnly}
              onClick={() => onEdit(task)}
              title="Edit task"
              aria-label={`Edit ${task.title}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-sage-100 hover:text-sage-600 cursor-pointer bloom-focus sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {!task.completed ? (
              <button
                type="button"
                disabled={readOnly}
                onClick={() => onFocus(task.id)}
                title="Focus on this task"
                aria-label={`Start Focus Mode for ${task.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-sage-100 hover:text-sage-600 cursor-pointer bloom-focus"
              >
                <Timer className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="button"
              disabled={readOnly}
              onClick={() => onDelete(task.id)}
              title="Release task"
              aria-label={`Remove ${task.title}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-peach-50 hover:text-peach-600 cursor-pointer bloom-focus sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div role="cell" className="relative z-10 flex justify-center">
          <motion.button
            type="button"
            disabled={readOnly}
            whileTap={{ scale: 0.9 }}
            transition={SPRING_TACTILE}
            onClick={(event) => handleStatusChange(true, event)}
            aria-label={`Mark "${task.title}" done`}
            aria-pressed={task.completed}
            title="Done"
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full border transition-colors cursor-pointer bloom-focus',
              task.completed
                ? 'border-sage-500 bg-sage-100 text-sage-700'
                : 'border-border-strong bg-canvas-subtle/60 text-ink-500 hover:border-sage-500 hover:text-sage-700'
            )}
          >
            <Check className="h-4 w-4 stroke-[2.8]" aria-hidden="true" />
          </motion.button>
      </div>

      <div role="cell" className="relative z-10 flex justify-center">
          <motion.button
            type="button"
            disabled={readOnly}
            whileTap={{ scale: 0.9 }}
            transition={SPRING_TACTILE}
            onClick={(event) => handleStatusChange(false, event)}
            aria-label={`Mark "${task.title}" not done and add a reflection`}
            aria-pressed={!task.completed}
            title="Not done — add reflection"
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full border transition-colors cursor-pointer bloom-focus',
              !task.completed
                ? 'border-peach-300 bg-peach-50 text-peach-600'
                : 'border-border-strong bg-canvas-subtle/60 text-ink-500 hover:border-peach-300 hover:text-peach-600'
            )}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </motion.button>
      </div>

        {moreActionsOpen ? (
          <div
            id={`task-actions-${task.id}`}
            role="cell"
            className="relative z-10 col-span-4 flex items-center justify-end gap-1 border-t border-border-subtle pt-2 sm:hidden"
          >
            {reminderControl}
            <button
              type="button"
              disabled={readOnly}
              onClick={() => onEdit(task)}
              title="Edit task"
              aria-label={`Edit ${task.title}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-500 hover:bg-sage-100 hover:text-sage-600 bloom-focus"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            {!task.completed ? (
              <button
                type="button"
                disabled={readOnly}
                onClick={() => onFocus(task.id)}
                title="Focus on this task"
                aria-label={`Start Focus Mode for ${task.title}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-500 hover:bg-sage-100 hover:text-sage-600 bloom-focus"
              >
                <Timer className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="button"
              disabled={readOnly}
              onClick={() => onDelete(task.id)}
              title="Release task"
              aria-label={`Remove ${task.title}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-500 hover:bg-peach-50 hover:text-peach-600 bloom-focus"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
    </motion.div>
  );
});
TaskRow.displayName = 'TaskRow';

export const TodayPage: React.FC = () => {
  const userName = useBloomStore((s) => s.userName);
  const tasks = useBloomStore((s) => s.tasks);
  const toggleTask = useBloomStore((s) => s.toggleTask);
  const addTask = useBloomStore((s) => s.addTask);
  const setTaskUnfinishedReason = useBloomStore((s) => s.setTaskUnfinishedReason);
  const updateTaskReminder = useBloomStore((s) => s.updateTaskReminder);
  const setNotificationStatus = useBloomStore((s) => s.setNotificationStatus);
  const deleteTask = useBloomStore((s) => s.deleteTask);
  const updateTask = useBloomStore((s) => s.updateTask);

  const habits = useBloomStore((s) => s.habits);
  const routines = useBloomStore((s) => s.routines);
  const toggleHabit = useBloomStore((s) => s.toggleHabit);
  const addHabit = useBloomStore((s) => s.addHabit);
  const updateHabit = useBloomStore((s) => s.updateHabit);
  const deleteHabit = useBloomStore((s) => s.deleteHabit);

  const events = useBloomStore((s) => s.events);
  const waterMl = useBloomStore((s) => s.waterMl);
  const waterGoalMl = useBloomStore((s) => s.waterGoalMl);
  const addWater = useBloomStore((s) => s.addWater);
  const mood = useBloomStore((s) => s.mood);
  const setMood = useBloomStore((s) => s.setMood);
  const cloudUserId = useBloomStore((s) => s.cloudUserId);
  const stepsToday = useBloomStore((s) => s.stepsToday);
  const stepsGoal = useBloomStore((s) => s.stepsGoal);
  const todayIntention = useBloomStore((s) => s.todayIntention);
  const setTodayIntention = useBloomStore((s) => s.setTodayIntention);
  const theme = useBloomStore((s) => s.theme);
  const setThemeStudioOpen = useBloomStore((s) => s.setThemeStudioOpen);
  const setRoute = useBloomStore((s) => s.setRoute);
  const setGoalsSubTab = useBloomStore((s) => s.setGoalsSubTab);
  const setFocusTask = useBloomStore((s) => s.setFocusTask);
  const setCompanionOpen = useBloomStore((s) => s.setCompanionOpen);

  // Task composer state (Title + Purpose + Domain + Duration + Time + Essential)
  const [taskFilter, setTaskFilter] = React.useState<'essential' | 'all' | CategoryTone>('all');
  const [composerExpanded, setComposerExpanded] = React.useState(false);
  const [newTaskTitle, setNewTaskTitle] = React.useState('');
  const [newTaskPurpose, setNewTaskPurpose] = React.useState('');
  const [newTaskCategory, setNewTaskCategory] = React.useState<CategoryTone>('work');
  const [newTaskDuration, setNewTaskDuration] = React.useState<number>(25);
  const [newTaskTimeHint, setNewTaskTimeHint] = React.useState<string>('');
  const [newTaskReminderTime, setNewTaskReminderTime] = React.useState<string>('');
  const [newTaskEssential, setNewTaskEssential] = React.useState<boolean>(true);
  const [editingTask, setEditingTask] = React.useState<BloomTask | null>(null);
  const [editTaskTitle, setEditTaskTitle] = React.useState('');
  const [editTaskPurpose, setEditTaskPurpose] = React.useState('');
  const [editTaskCategory, setEditTaskCategory] = React.useState<CategoryTone>('work');
  const [editTaskDuration, setEditTaskDuration] = React.useState('25');
  const [editTaskDueDate, setEditTaskDueDate] = React.useState('');
  const [editTaskEssential, setEditTaskEssential] = React.useState(true);
  const [editingIntention, setEditingIntention] = React.useState(false);
  const [isPhoneViewport, setIsPhoneViewport] = React.useState(false);
  const [moodCheckInOpen, setMoodCheckInOpen] = React.useState(false);
  const handledMoodCheckInRef = React.useRef<string | null>(null);

  // Download Tasks Analysis Modal state (Week or Month)
  const [analysisModalOpen, setAnalysisModalOpen] = React.useState(false);
  const [analysisRangeType, setAnalysisRangeType] = React.useState<'week' | 'month' | 'all'>('month');
  const [selectedWeekStart, setSelectedWeekStart] = React.useState<string>(() =>
    format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')
  );
  const [selectedMonthStr, setSelectedMonthStr] = React.useState<string>(() =>
    format(new Date(), 'yyyy-MM')
  );

  // End-of-day Unfinished Task Reflection Dialog state
  const [reflectingTask, setReflectingTask] = React.useState<BloomTask | null>(null);
  const [selectedPresetReason, setSelectedPresetReason] = React.useState<string>('');
  const [customReasonText, setCustomReasonText] = React.useState<string>('');

  // Daily Roots Management state (Add / Remove)
  const [managingRoots, setManagingRoots] = React.useState(false);
  const [addingRootOpen, setAddingRootOpen] = React.useState(false);
  const [newRootTitle, setNewRootTitle] = React.useState('');
  const [newRootCategory, setNewRootCategory] = React.useState<CategoryTone>('ritual');
  const [newRootCue, setNewRootCue] = React.useState('');
  const [editingRootId, setEditingRootId] = React.useState<string | null>(null);
  const [editRootTitle, setEditRootTitle] = React.useState('');
  const [editRootCategory, setEditRootCategory] = React.useState<CategoryTone>('ritual');
  const [editRootCue, setEditRootCue] = React.useState('');

  const greetingInfo = getTimeGreeting(userName);
  const daysInThisMonth = getDaysInMonth(new Date());
  const todayISO = format(new Date(), 'yyyy-MM-dd');
  const currentMonthKey = format(new Date(), 'yyyy-MM');
  const [selectedTaskDateISO, setSelectedTaskDateISO] = React.useState(todayISO);
  const [calendarMonth, setCalendarMonth] = React.useState(() =>
    startOfMonth(new Date())
  );
  const [dateCalendarExpanded, setDateCalendarExpanded] = React.useState(false);
  const datePickerPointersRef = React.useRef(
    new Map<number, { x: number; y: number }>()
  );
  const pinchStartDistanceRef = React.useRef<number | null>(null);
  const selectedTaskDate = parseISO(selectedTaskDateISO);
  const calendarGridStart = startOfWeek(startOfMonth(calendarMonth), {
    weekStartsOn: 1,
  });
  const calendarDays = React.useMemo(
    () => Array.from({ length: 42 }, (_, index) => addDays(calendarGridStart, index)),
    [calendarGridStart]
  );
  const moodStorageKey = `bloomday-mood-checkin:${cloudUserId ?? 'device'}`;
  const moodHandledKey = `${cloudUserId ?? 'device'}:${todayISO}`;

  React.useEffect(() => {
    setSelectedTaskDateISO(todayISO);
    setCalendarMonth(startOfMonth(parseISO(todayISO)));
  }, [todayISO]);

  const selectTaskDate = (date: Date) => {
    const dateISO = format(date, 'yyyy-MM-dd');
    setSelectedTaskDateISO(dateISO);
    setCalendarMonth(startOfMonth(date));
    setDateCalendarExpanded(false);
  };

  const handleDatePickerPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'touch') return;
    datePickerPointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (datePickerPointersRef.current.size === 2) {
      const [first, second] = Array.from(datePickerPointersRef.current.values());
      pinchStartDistanceRef.current = Math.hypot(first.x - second.x, first.y - second.y);
    }
  };

  const handleDatePickerPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'touch' || !datePickerPointersRef.current.has(event.pointerId)) {
      return;
    }
    datePickerPointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (datePickerPointersRef.current.size !== 2 || pinchStartDistanceRef.current === null) {
      return;
    }
    const [first, second] = Array.from(datePickerPointersRef.current.values());
    const distance = Math.hypot(first.x - second.x, first.y - second.y);
    if (Math.abs(distance - pinchStartDistanceRef.current) > 40) {
      setDateCalendarExpanded(true);
      pinchStartDistanceRef.current = null;
    }
  };

  const handleDatePickerPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    datePickerPointersRef.current.delete(event.pointerId);
    if (datePickerPointersRef.current.size < 2) pinchStartDistanceRef.current = null;
  };

  React.useEffect(() => {
    const phoneQuery = window.matchMedia('(max-width: 639px)');
    const updatePhoneViewport = () => setIsPhoneViewport(phoneQuery.matches);
    updatePhoneViewport();
    phoneQuery.addEventListener('change', updatePhoneViewport);
    return () => phoneQuery.removeEventListener('change', updatePhoneViewport);
  }, []);

  const markMoodCheckInHandled = React.useCallback(() => {
    handledMoodCheckInRef.current = moodHandledKey;
    try {
      window.localStorage.setItem(moodStorageKey, todayISO);
    } catch (error) {
      console.warn('Could not save today’s mood check-in reminder state:', error);
    }
  }, [moodHandledKey, moodStorageKey, todayISO]);

  const handleMoodSelect = (selectedMood: MoodState) => {
    setMood(selectedMood);
    markMoodCheckInHandled();
    setMoodCheckInOpen(false);
  };

  React.useEffect(() => {
    const hour = new Date().getHours();
    if (!isPhoneViewport || !cloudUserId || hour < 5 || hour >= 12) return;
    if (handledMoodCheckInRef.current === moodHandledKey) return;

    try {
      if (window.localStorage.getItem(moodStorageKey) === todayISO) {
        handledMoodCheckInRef.current = moodHandledKey;
        return;
      }
    } catch (error) {
      console.warn('Could not read today’s mood check-in reminder state:', error);
    }

    setMoodCheckInOpen(true);
  }, [cloudUserId, isPhoneViewport, moodHandledKey, moodStorageKey, todayISO]);
  const todayTasks = React.useMemo(
    () => tasks.filter((task) => task.dueDate === todayISO),
    [tasks, todayISO]
  );
  const selectedTasks = React.useMemo(
    () =>
      tasks
        .filter((task) => task.dueDate === selectedTaskDateISO)
        .map((task) => ({
          ...task,
          completed:
            selectedTaskDateISO === todayISO
              ? task.completed
              : (task.completedDates ?? []).includes(selectedTaskDateISO),
        })),
    [selectedTaskDateISO, tasks, todayISO]
  );
  const selectedUncompletedTasks = selectedTasks.filter((task) => !task.completed);
  const isViewingTaskHistory = selectedTaskDateISO !== todayISO;

  // Holistic Daily Harmony Completion Calculation
  const completedTasks = todayTasks.filter((t) => t.completed).length;
  const uncompletedTasks = todayTasks.filter((t) => !t.completed);
  const taskRatio = todayTasks.length > 0 ? completedTasks / todayTasks.length : 0;
  const completedHabits = habits.filter((h) => h.completedToday).length;
  const completedRoutines = routines.filter((routine) => routine.completed).length;
  const habitRatio =
    habits.length + routines.length > 0
      ? (completedHabits + completedRoutines) / (habits.length + routines.length)
      : 0;
  const waterRatio = Math.min(1, waterMl / waterGoalMl);
  const harmonyPercent = Math.round((taskRatio * 0.5 + habitRatio * 0.3 + waterRatio * 0.2) * 100);

  // Today's events sorted chronologically
  const todayEvents = React.useMemo(
    () =>
      events
        .filter((e) => e.dayOffset === 0)
        .toSorted((a, b) => a.startHour - b.startHour),
    [events]
  );

  const currentHour = new Date().getHours() + new Date().getMinutes() / 60;
  const nextEvent =
    todayEvents.find((ev) => ev.startHour + ev.durationHours >= currentHour) ??
    todayEvents[0];

  const filteredTasks = React.useMemo(() => {
    if (taskFilter === 'all') return selectedTasks;
    if (taskFilter === 'essential') return selectedTasks.filter((t) => t.essential);
    return selectedTasks.filter((t) => t.category === taskFilter);
  }, [selectedTasks, taskFilter]);

  const nextEssentialTask =
    todayTasks.find((t) => !t.completed && t.essential) ?? todayTasks.find((t) => !t.completed);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const hasReminder = Boolean(newTaskReminderTime.trim());
    if (hasReminder && typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
      const res = await requestAndSubscribePush();
      setNotificationStatus(res.granted, res.backgroundPushConnected);
    }
    addTask({
      title: newTaskTitle.trim(),
      purpose: newTaskPurpose.trim() || undefined,
      category: newTaskCategory,
      essential: newTaskEssential,
      durationMin: newTaskDuration,
      dueDate: selectedTaskDateISO,
      timeHint: newTaskTimeHint.trim() || (hasReminder ? newTaskReminderTime : 'Today'),
      reminderEnabled: hasReminder,
      reminderTime: hasReminder ? newTaskReminderTime : undefined,
    });
    setNewTaskTitle('');
    setNewTaskPurpose('');
    setNewTaskTimeHint('');
    setNewTaskReminderTime('');
    setComposerExpanded(false);
  };

  const openTaskEditor = (task: BloomTask) => {
    setEditingTask(task);
    setEditTaskTitle(task.title);
    setEditTaskPurpose(task.purpose ?? '');
    setEditTaskCategory(task.category);
    setEditTaskDuration(String(task.durationMin));
    setEditTaskDueDate(task.dueDate ?? '');
    setEditTaskEssential(task.essential);
  };

  const handleUpdateTask = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingTask || !editTaskTitle.trim()) return;
    updateTask(editingTask.id, {
      title: editTaskTitle.trim(),
      purpose: editTaskPurpose.trim() || undefined,
      category: editTaskCategory,
      durationMin: Math.max(1, Number(editTaskDuration) || 25),
      dueDate: editTaskDueDate || undefined,
      essential: editTaskEssential,
    });
    setEditingTask(null);
  };

  const handleSetTaskReminder = async (id: string, enabled: boolean, time?: string) => {
    if (enabled && typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
      const res = await requestAndSubscribePush();
      setNotificationStatus(res.granted, res.backgroundPushConnected);
    }
    updateTaskReminder(id, { reminderEnabled: enabled, reminderTime: time });
  };

  // Tasks filtered for Weekly or Monthly Analysis Export
  const analysisTasks = React.useMemo(() => {
    const isInAnalysisPeriod = (dateStr: string) => {
      if (analysisRangeType === 'all') return true;
      if (analysisRangeType === 'month') return dateStr.startsWith(selectedMonthStr);
      try {
        const date = parseISO(dateStr);
        const start = parseISO(selectedWeekStart);
        const end = addDays(start, 6);
        return isWithinInterval(date, { start, end });
      } catch {
        return true;
      }
    };

    return tasks
      .filter((t) => {
        const taskDateStr = t.dueDate || t.createdAt || todayISO;
        return isInAnalysisPeriod(taskDateStr);
      })
      .map((task) => ({
        ...task,
        completed:
          (task.completedDates ?? []).some(isInAnalysisPeriod) ||
          ((task.completedDates?.length ?? 0) === 0 &&
            task.completed &&
            isInAnalysisPeriod(todayISO)),
      }));
  }, [tasks, analysisRangeType, selectedMonthStr, selectedWeekStart, todayISO]);

  const analysisPeriodLabel = React.useMemo(() => {
    if (analysisRangeType === 'all') return 'All Recorded Tasks';
    if (analysisRangeType === 'month') {
      try {
        return format(parseISO(`${selectedMonthStr}-01`), 'MMMM yyyy');
      } catch {
        return selectedMonthStr;
      }
    }
    try {
      const start = parseISO(selectedWeekStart);
      const end = addDays(start, 6);
      return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`;
    } catch {
      return selectedWeekStart;
    }
  }, [analysisRangeType, selectedMonthStr, selectedWeekStart]);

  const downloadTasksCsv = () => {
    const headers = [
      'Record Type',
      'Date',
      'Title',
      'Purpose',
      'Domain',
      'Duration (min)',
      'Status',
      'Reason (If Unfinished)',
    ];
    const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const taskRows = analysisTasks.map((t) => [
      escapeCsv('Task'),
      escapeCsv(t.dueDate || t.createdAt || todayISO),
      escapeCsv(t.title),
      escapeCsv(t.purpose || '—'),
      escapeCsv(CATEGORY_META[t.category]?.label || t.category),
      String(t.durationMin),
      escapeCsv(t.completed ? 'Completed' : 'Not Completed'),
      escapeCsv(t.completed ? '—' : t.unfinishedReason || 'No reason recorded yet'),
    ]);
    const rootRows = habits.map((habit) => [
      escapeCsv('Daily Root'),
      escapeCsv(todayISO),
      escapeCsv(habit.title),
      escapeCsv(habit.cue || '—'),
      escapeCsv(CATEGORY_META[habit.category]?.label || habit.category),
      '',
      escapeCsv(habit.completedToday ? 'Completed today' : 'Not completed today'),
      '',
    ]);
    const ritualRows = routines.map((routine) => [
      escapeCsv(`${routine.period === 'morning' ? 'Morning' : 'Evening'} Ritual`),
      escapeCsv(todayISO),
      escapeCsv(routine.title),
      escapeCsv('Today’s ritual status snapshot'),
      escapeCsv(routine.period === 'morning' ? 'Morning' : 'Evening'),
      escapeCsv(routine.duration),
      escapeCsv(routine.completed ? 'Completed today' : 'Not completed today'),
      '',
    ]);
    const rows = [...taskRows, ...rootRows, ...ritualRows];

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bloomday-analysis-${analysisRangeType}-${todayISO}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadTasksPrintableHtml = () => {
    const doneCount = analysisTasks.filter((t) => t.completed).length;
    const rate = analysisTasks.length > 0 ? Math.round((doneCount / analysisTasks.length) * 100) : 0;
    const esc = (s: string) =>
      (s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const rowsHtml = analysisTasks
      .map(
        (t) => `
        <tr>
          <td>${esc(t.dueDate || t.createdAt || todayISO)}</td>
          <td><strong>${esc(t.title)}</strong></td>
          <td>${esc(t.purpose || '—')}</td>
          <td>${esc(CATEGORY_META[t.category]?.label || t.category)}</td>
          <td class="${t.completed ? 'done' : 'pending'}">${
          t.completed ? '✓ Completed' : 'Unfinished'
        }</td>
          <td>${esc(t.completed ? '—' : t.unfinishedReason || 'Not logged')}</td>
        </tr>`
      )
      .join('');
    const rootsHtml = habits
      .map(
        (habit) => `<tr>
          <td>${esc(todayISO)}</td>
          <td><strong>${esc(habit.title)}</strong></td>
          <td>${esc(habit.cue || '—')}</td>
          <td>${esc(CATEGORY_META[habit.category]?.label || habit.category)}</td>
          <td class="${habit.completedToday ? 'done' : 'pending'}">${
          habit.completedToday ? '✓ Completed today' : 'Not completed today'
        }</td>
        </tr>`
      )
      .join('');
    const ritualsHtml = routines
      .map(
        (routine) => `<tr>
          <td>${esc(todayISO)}</td>
          <td><strong>${esc(routine.title)}</strong></td>
          <td>${routine.period === 'morning' ? 'Morning' : 'Evening'}</td>
          <td>${esc(routine.duration)}</td>
          <td class="${routine.completed ? 'done' : 'pending'}">${
          routine.completed ? '✓ Completed today' : 'Not completed today'
        }</td>
        </tr>`
      )
      .join('');

    const htmlDoc = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Bloomday Tasks Analysis — ${esc(analysisPeriodLabel)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #FAF6F0; color: #26211D; padding: 36px; max-width: 1020px; margin: 0 auto; }
    h1 { font-family: Georgia, serif; margin-bottom: 4px; }
    .sub { color: #6E655F; font-size: 14px; margin-bottom: 24px; }
    .stats { display: flex; gap: 16px; margin-bottom: 24px; }
    .card { background: #FFFDF9; border: 1px solid #E3DCD2; border-radius: 16px; padding: 14px 20px; flex: 1; }
    .card .num { font-size: 24px; font-weight: 700; color: #4B7B58; }
    table { width: 100%; border-collapse: collapse; background: #FFFDF9; border-radius: 16px; overflow: hidden; border: 1px solid #E3DCD2; }
    th, td { text-align: left; padding: 12px 14px; border-bottom: 1px solid #EFEAE2; font-size: 13px; vertical-align: top; }
    th { background: #F2ECE3; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #524A43; }
    .done { color: #3A6446; font-weight: 600; }
    .pending { color: #C25E42; font-weight: 600; }
  </style>
</head>
<body>
  <h1>Bloomday Tasks & Purpose Analysis</h1>
  <div class="sub">Period: <strong>${esc(analysisPeriodLabel)}</strong> · Exported on ${esc(
      format(new Date(), 'MMMM d, yyyy')
    )}</div>
  <div class="stats">
    <div class="card"><div>Total Tasks</div><div class="num">${analysisTasks.length}</div></div>
    <div class="card"><div>Completed</div><div class="num">${doneCount} (${rate}%)</div></div>
    <div class="card"><div>Unfinished / Reflected</div><div class="num">${
      analysisTasks.length - doneCount
    }</div></div>
    <div class="card"><div>Roots tended today</div><div class="num">${completedHabits}/${habits.length}</div></div>
    <div class="card"><div>Rituals tended today</div><div class="num">${completedRoutines}/${routines.length}</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Task Title</th>
        <th>Purpose</th>
        <th>Domain</th>
        <th>Status</th>
        <th>Reason (If Unfinished)</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <h2>Daily Roots · today’s snapshot</h2>
  <table><thead><tr><th>Date</th><th>Root</th><th>Cue</th><th>Domain</th><th>Status</th></tr></thead>
    <tbody>${rootsHtml || '<tr><td colspan="5">No daily roots yet.</td></tr>'}</tbody></table>
  <h2>Morning & Evening Rituals · today’s snapshot</h2>
  <table><thead><tr><th>Date</th><th>Ritual</th><th>Period</th><th>Duration</th><th>Status</th></tr></thead>
    <tbody>${ritualsHtml || '<tr><td colspan="5">No rituals yet.</td></tr>'}</tbody></table>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bloomday-tasks-report-${analysisRangeType}-${todayISO}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleOpenReflection = (task: BloomTask) => {
    setReflectingTask(task);
    const existing = task.unfinishedReason ?? '';
    if (PREDEFINED_UNFINISHED_REASONS.includes(existing)) {
      setSelectedPresetReason(existing);
      setCustomReasonText('');
    } else {
      setSelectedPresetReason('');
      setCustomReasonText(existing);
    }
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectingTask) return;
    const combined =
      selectedPresetReason && customReasonText.trim()
        ? `${selectedPresetReason} — ${customReasonText.trim()}`
        : customReasonText.trim() || selectedPresetReason;

    setTaskUnfinishedReason(reflectingTask.id, combined);

    // If opened during end-of-day check-in and more unfinished tasks lack reasons, keep calm or close
    setReflectingTask(null);
  };

  const handleCreateRoot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRootTitle.trim()) return;
    addHabit({
      title: newRootTitle.trim(),
      category: newRootCategory,
      cue: newRootCue.trim() || 'Daily gentle cue',
    });
    setNewRootTitle('');
    setNewRootCue('');
    setAddingRootOpen(false);
  };

  const beginRootEdit = (habit: (typeof habits)[number]) => {
    setEditingRootId(habit.id);
    setEditRootTitle(habit.title);
    setEditRootCategory(habit.category);
    setEditRootCue(habit.cue);
  };

  const handleSaveRootEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRootId || !editRootTitle.trim()) return;
    updateHabit(editingRootId, {
      title: editRootTitle.trim(),
      category: editRootCategory,
      cue: editRootCue.trim() || 'Daily gentle cue',
    });
    setEditingRootId(null);
  };

  const handleStartFocus = (taskId: string) => {
    setFocusTask(taskId);
    setRoute('focus');
  };

  const openMonthlyRootsTracker = () => {
    setGoalsSubTab('roots');
    setRoute('goals');
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-6"
    >
      {/* Top Emotional Greeting & "How Today Feels" Header */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono uppercase tracking-wider text-ink-500">
            <span>{format(new Date(), 'EEEE, MMMM d')}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-sage-600">
              <Sun className="h-3.5 w-3.5" /> Sunlit Rhythm
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink-900">
            {greetingInfo.greeting}
          </h1>

          {editingIntention ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setEditingIntention(false);
              }}
              className="max-w-xl pt-1"
            >
              <Input
                autoFocus
                value={todayIntention}
                onChange={(e) => setTodayIntention(e.target.value)}
                onBlur={() => setEditingIntention(false)}
                aria-label="Today's gentle intention"
                className="h-9 text-sm"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditingIntention(true)}
              title="Click to edit today's intention"
              className="text-left text-sm sm:text-base text-ink-500 hover:text-ink-900 transition-colors cursor-pointer bloom-focus rounded-md"
            >
              “{todayIntention}”
            </button>
          )}
        </div>

        {/* How Today Feels — Gentle Check-in Selector */}
        <div className="hidden flex-col items-start gap-2 sm:flex lg:items-end">
          <span className="text-xs font-medium text-ink-500">How today feels</span>
          <div
            role="radiogroup"
            aria-label="How today feels"
            className="flex flex-wrap items-center gap-1.5"
          >
            {MOOD_OPTIONS.map((opt) => {
              const selected = mood === opt.id;
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleMoodSelect(opt.id)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer bloom-focus',
                    selected
                      ? cn(opt.tone, 'shadow-bloom-xs scale-[1.02]')
                      : 'border-border-subtle bg-canvas-card/70 text-ink-500 hover:text-ink-900'
                  )}
                >
                  {opt.label}
                </motion.button>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMoodCheckInOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-border-subtle bg-canvas-card px-3 text-xs font-medium text-ink-700 shadow-bloom-xs transition-colors hover:border-sage-300 hover:bg-sage-50 bloom-focus sm:hidden"
        >
          <Heart className="h-4 w-4 text-peach-500" aria-hidden="true" />
          Check in with Pip
        </button>
      </section>

      {/* Quiet Companion Whisper Bar */}
      <OrganicCard
        noPadding
        className="hidden sm:block border-sage-200/80 bg-gradient-to-r from-sage-50/90 via-canvas-card to-peach-50/65 px-5 py-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            {theme === 'avocado' ? (
              <img
                src="/themes/avocado/avo-besties.jpg"
                alt="Avocado Picnic companions"
                className="h-12 w-12 shrink-0 rounded-2xl object-cover ring-3 ring-white shadow-bloom-xs"
              />
            ) : theme === 'capybara' ? (
              <img
                src="/themes/capybara/capy-frames-hi.jpg"
                alt="Capybara Latte companion"
                className="h-12 w-12 shrink-0 rounded-2xl object-cover object-top ring-3 ring-white shadow-bloom-xs"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-500/15 text-sage-600">
                <Sparkles className="h-4 w-4" />
              </span>
            )}
            <p className="text-sm text-ink-700">
              {mood === 'tired' || mood === 'tender' ? (
                <>
                  <strong className="font-medium text-ink-900">Gentle pace active:</strong> You marked
                  today as {mood}. Focus only on your top essential priority and let the rest wait.
                </>
              ) : nextEvent ? (
                <>
                  <strong className="font-medium text-ink-900">Coming up:</strong> {nextEvent.title} at{' '}
                  <span className="font-mono text-xs">{formatHour(nextEvent.startHour)}</span>. You still
                  have calm breathing space between blocks.
                </>
              ) : (
                <>
                  <strong className="font-medium text-ink-900">Open horizon:</strong> Your calendar is
                  clear—an ideal window for unhurried craft or rest.
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setThemeStudioOpen(true)}
              className="text-xs"
            >
              <Palette className="h-3.5 w-3.5 text-sage-600" /> Backdrop
            </Button>
            <Button
              variant="soft"
              size="sm"
              onClick={() => setCompanionOpen(true)}
            >
              Ask Pip <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </OrganicCard>

      {/* Main Constellation Grid: Centerpiece Ring + Surrounding Life Domains */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* CENTERPIECE COLUMN */}
        <div className="lg:col-span-4 lg:order-2 space-y-6">
          <OrganicCard elevated className="flex flex-col items-center text-center py-7">
            <PebbleBadge tone="sage" className="mb-4">
              <Sprout className="h-3.5 w-3.5" /> Today’s Living Harmony
            </PebbleBadge>

            <div className="my-2">
              <ProgressRing
                value={harmonyPercent}
                size={236}
                strokeWidth={15}
                tone="sage"
                showAura
                ariaLabel="Today's overall harmony completion"
              >
                <span className="text-[11px] font-mono uppercase tracking-widest text-ink-400">
                  Harmony
                </span>
                <div className="mt-1 font-serif text-5xl font-semibold tracking-tight text-ink-900">
                  <NumberTicker value={harmonyPercent} suffix="%" className="font-serif" />
                </div>
                <span className="mt-1.5 text-xs text-ink-500 max-w-[140px]">
                  {harmonyPercent >= 80
                    ? 'Thriving in full bloom'
                    : harmonyPercent >= 50
                    ? 'Steady, unhurried flow'
                    : 'Gently taking root'}
                </span>
              </ProgressRing>
            </div>

            <div className="mt-5 grid w-full grid-cols-3 gap-2.5 pt-3 border-t border-border-subtle/70">
              <div className="rounded-organic-sm bg-canvas-subtle/70 p-2.5">
                <p className="text-[11px] text-ink-500">Tasks</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-ink-900">
                  {completedTasks}/{todayTasks.length}
                </p>
              </div>
              <div className="rounded-organic-sm bg-canvas-subtle/70 p-2.5">
                <p className="text-[11px] text-ink-500">Roots & rituals</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-sage-600">
                  {completedHabits + completedRoutines}/{habits.length + routines.length}
                </p>
              </div>
              <div className="rounded-organic-sm bg-canvas-subtle/70 p-2.5">
                <p className="text-[11px] text-ink-500">Hydration</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-sky-500">
                  {Math.round(Math.min(1, waterMl / waterGoalMl) * 100)}%
                </p>
              </div>
            </div>

            {nextEssentialTask ? (
              <div className="mt-5 w-full rounded-organic-md bg-sage-50/80 border border-sage-200/70 p-3.5 text-left">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-sage-600">
                  <span>Suggested Focus</span>
                  <span>{nextEssentialTask.durationMin} min</span>
                </div>
                <p className="mt-1 text-sm font-medium text-ink-900 line-clamp-1">
                  {nextEssentialTask.title}
                </p>
                {nextEssentialTask.purpose ? (
                  <p className="mt-0.5 text-[11px] text-ink-500 line-clamp-1">
                    Purpose: {nextEssentialTask.purpose}
                  </p>
                ) : null}
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleStartFocus(nextEssentialTask.id)}
                  className="mt-3 w-full"
                >
                  <Timer className="h-3.5 w-3.5" /> Enter Focus Sanctuary
                </Button>
              </div>
            ) : null}
          </OrganicCard>

          {/* Quick Health & Self-Care Pulse Card */}
          <OrganicCard className="hidden sm:block space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-lg font-medium text-ink-900">Body & Care</h2>
                <p className="text-xs text-ink-500">Hydration, movement & sleep sanctuary</p>
              </div>
              <button
                type="button"
                onClick={() => setRoute('health')}
                className="text-xs font-medium text-sage-600 hover:underline cursor-pointer bloom-focus rounded"
              >
                Sanctuary →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-organic-md border border-sky-400/25 bg-sky-50/60 p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <Droplets className="h-4 w-4 text-sky-500" />
                  <span className="font-mono text-xs text-sky-500">
                    <NumberTicker value={waterMl} suffix=" ml" />
                  </span>
                </div>
                <div className="my-2.5 h-1.5 w-full overflow-hidden rounded-full bg-sky-100">
                  <motion.div
                    className="h-full rounded-full bg-sky-500"
                    animate={{ width: `${Math.min(100, Math.max(0, (waterMl / waterGoalMl) * 100))}%` }}
                    transition={SPRING_GENTLE}
                  />
                </div>
                <Button
                  variant="surface"
                  size="sm"
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    addWater(250, { x: r.left + r.width / 2, y: r.top });
                  }}
                  className="h-8 text-xs border-sky-400/30 text-sky-500 hover:bg-sky-100/50"
                >
                  +250 ml Sip
                </Button>
              </div>

              <div className="rounded-organic-md border border-peach-200/70 bg-peach-50/50 p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <Footprints className="h-4 w-4 text-peach-500" />
                  <span className="font-mono text-xs text-peach-600">
                    <NumberTicker value={stepsToday} />
                  </span>
                </div>
                <div className="my-2.5 h-1.5 w-full overflow-hidden rounded-full bg-peach-100">
                  <motion.div
                    className="h-full rounded-full bg-peach-500"
                    animate={{ width: `${Math.min(100, (stepsToday / stepsGoal) * 100)}%` }}
                    transition={SPRING_GENTLE}
                  />
                </div>
                <span className="text-[11px] text-ink-500">
                  Goal: {stepsGoal.toLocaleString()} steps
                </span>
              </div>
            </div>
          </OrganicCard>
        </div>

        {/* LEFT WING (5 cols): What Matters Today (Title + Purpose + Components + End-of-Day Reflection) */}
        <div className="lg:col-span-5 lg:order-1 space-y-6">
          <OrganicCard className="space-y-5">
            <div className="flex flex-col gap-3.5">
              <div className="space-y-1">
                <h2 className="font-serif text-xl font-medium text-ink-900">
                  {isViewingTaskHistory
                    ? `Tasks from ${format(selectedTaskDate, 'MMMM d')}`
                    : 'What Matters Today'}
                </h2>
                <p className="text-xs text-ink-500">
                  {isViewingTaskHistory
                    ? 'Your plans from this day, kept separate from today.'
                    : 'Anchor every task with a clear purpose, set reminders, or download analysis'}
                </p>
              </div>
              <div
                className="space-y-2"
                onPointerDown={handleDatePickerPointerDown}
                onPointerMove={handleDatePickerPointerMove}
                onPointerUp={handleDatePickerPointerEnd}
                onPointerCancel={handleDatePickerPointerEnd}
                style={{ touchAction: 'pan-y' }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => selectTaskDate(addDays(selectedTaskDate, -1))}
                    aria-label="Show previous day’s tasks"
                    title="Previous day"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-canvas-card text-ink-600 transition-colors hover:border-sage-400 hover:text-sage-700 bloom-focus"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDateCalendarExpanded((expanded) => !expanded)}
                    aria-expanded={dateCalendarExpanded}
                    aria-controls="task-date-calendar"
                    aria-label={`Choose task date, currently ${format(
                      selectedTaskDate,
                      'EEEE, MMMM d, yyyy'
                    )}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-subtle bg-canvas-card px-3.5 text-xs font-medium text-ink-700 transition-colors hover:border-sage-400 hover:text-sage-700 bloom-focus"
                  >
                    <CalendarDays className="h-4 w-4 text-sage-600" aria-hidden="true" />
                    {selectedTaskDateISO === todayISO
                      ? `Today · ${format(selectedTaskDate, 'MMM d')}`
                      : format(selectedTaskDate, 'EEE, MMM d, yyyy')}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTaskDate(addDays(selectedTaskDate, 1))}
                    aria-label="Show next day’s tasks"
                    title="Next day"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-canvas-card text-ink-600 transition-colors hover:border-sage-400 hover:text-sage-700 bloom-focus"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {selectedTaskDateISO !== todayISO ? (
                    <button
                      type="button"
                      onClick={() => selectTaskDate(parseISO(todayISO))}
                      className="inline-flex min-h-11 items-center rounded-full bg-sage-100 px-3.5 text-xs font-medium text-sage-700 transition-colors hover:bg-sage-200 bloom-focus"
                    >
                      Back to today
                    </button>
                  ) : null}
                  <span className="text-[11px] text-ink-500 sm:hidden">
                    Pinch to open calendar
                  </span>
                </div>
                <AnimatePresence initial={false}>
                  {dateCalendarExpanded ? (
                    <motion.div
                      id="task-date-calendar"
                      initial={{ opacity: 0, height: 0, y: -4 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -4 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-organic-md border border-border-subtle bg-canvas-subtle/55 p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setCalendarMonth((month) => addMonths(month, -1))}
                            aria-label="Previous month"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-canvas-card bloom-focus"
                          >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <h3 className="font-serif text-base font-medium text-ink-900">
                            {format(calendarMonth, 'MMMM yyyy')}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setCalendarMonth((month) => addMonths(month, 1))}
                            aria-label="Next month"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-canvas-card bloom-focus"
                          >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-medium uppercase text-ink-500">
                          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                            <span key={day} className="py-1">
                              {day}
                            </span>
                          ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {calendarDays.map((day) => {
                            const dateISO = format(day, 'yyyy-MM-dd');
                            const isSelected = dateISO === selectedTaskDateISO;
                            const isToday = dateISO === todayISO;
                            const isCurrentMonth =
                              format(day, 'yyyy-MM') === format(calendarMonth, 'yyyy-MM');
                            return (
                              <button
                                key={dateISO}
                                type="button"
                                onClick={() => selectTaskDate(day)}
                                aria-label={format(day, 'EEEE, MMMM d, yyyy')}
                                aria-pressed={isSelected}
                                className={cn(
                                  'h-11 min-w-0 rounded-full text-xs font-medium transition-colors bloom-focus',
                                  isSelected
                                    ? 'bg-sage-600 text-white'
                                    : isToday
                                      ? 'border border-sage-500 text-sage-700 hover:bg-sage-100'
                                      : isCurrentMonth
                                        ? 'text-ink-700 hover:bg-canvas-card'
                                        : 'text-ink-400 hover:bg-canvas-card/70'
                                )}
                              >
                                {format(day, 'd')}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAnalysisModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-canvas-subtle/80 px-3.5 py-1.5 text-xs font-medium text-ink-700 hover:border-sage-400 hover:bg-sage-50 transition-colors cursor-pointer bloom-focus"
                >
                  <Download className="h-3.5 w-3.5 text-sage-600" /> Download Analysis
                </button>
                {!isViewingTaskHistory && selectedUncompletedTasks.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const nextToReflect =
                        selectedUncompletedTasks.find((t) => !t.unfinishedReason) ??
                        selectedUncompletedTasks[0];
                      if (nextToReflect) handleOpenReflection(nextToReflect);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-peach-300/70 bg-peach-50/80 px-3.5 py-1.5 text-xs font-medium text-peach-600 hover:bg-peach-100/80 transition-colors cursor-pointer bloom-focus"
                  >
                    <MoonStar className="h-3.5 w-3.5" /> End-of-Day Reflection
                  </button>
                ) : !isViewingTaskHistory && selectedTasks.length > 0 ? (
                  <PebbleBadge tone="sage">
                    <Heart className="h-3 w-3" /> All tended!
                  </PebbleBadge>
                ) : isViewingTaskHistory ? (
                  <PebbleBadge tone="lavender">Previous day · read only</PebbleBadge>
                ) : null}
              </div>
            </div>

            {/* Domain Filter Pills — Clean Wrapped Grid Without Horizontal Scrollbar */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All Domains' },
                  { id: 'essential', label: 'Essentials' },
                  { id: 'work', label: 'Work' },
                  { id: 'fitness', label: 'Fitness' },
                  { id: 'self-care', label: 'Self-Care' },
                  { id: 'ritual', label: 'Rituals' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTaskFilter(tab.id)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer bloom-focus',
                    taskFilter === tab.id
                      ? 'bg-ink-900 text-canvas-card shadow-bloom-xs'
                      : 'bg-canvas-subtle/80 text-ink-600 hover:text-ink-900'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Rich Task & Purpose Composer */}
            <form
              onSubmit={handleAddTask}
              className="rounded-organic-md border border-border-subtle bg-canvas-subtle/45 p-4 space-y-3"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  value={newTaskTitle}
                  onFocus={() => setComposerExpanded(true)}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Task title — what would you like to tend to?"
                  aria-label="Task title"
                  className="flex-1 h-10 bg-canvas-card"
                />
                <Button type="submit" size="sm" className="h-10 px-4 shrink-0">
                  <Plus className="h-4 w-4" /> Plant Task
                </Button>
              </div>

              {/* Purpose + Other Task Components (Always visible when focused or toggleable) */}
              <AnimatePresence initial={false}>
                {(composerExpanded || newTaskTitle.trim().length > 0) ? (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2.5 overflow-hidden pt-0.5"
                  >
                    <Input
                      value={newTaskPurpose}
                      onChange={(e) => setNewTaskPurpose(e.target.value)}
                        placeholder={`Purpose — why does this matter to you ${isViewingTaskHistory ? 'that day' : 'today'}?`}
                      aria-label="Task purpose"
                      className="h-9 text-xs bg-canvas-card"
                    />

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      <select
                        value={newTaskCategory}
                        onChange={(e) => setNewTaskCategory(e.target.value as CategoryTone)}
                        aria-label="Task domain"
                        className="h-9 rounded-organic-sm border border-border-subtle bg-canvas-card px-2.5 text-xs font-medium text-ink-700 focus:border-sage-500 focus:outline-none cursor-pointer"
                      >
                        <option value="work">Work & Craft</option>
                        <option value="ritual">Ritual</option>
                        <option value="fitness">Fitness</option>
                        <option value="self-care">Self-Care</option>
                        <option value="creative">Creative</option>
                      </select>

                      <select
                        value={newTaskDuration}
                        onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                        aria-label="Duration estimate"
                        className="h-9 rounded-organic-sm border border-border-subtle bg-canvas-card px-2.5 text-xs font-medium text-ink-700 focus:border-sage-500 focus:outline-none cursor-pointer"
                      >
                        <option value={15}>15 min</option>
                        <option value={25}>25 min</option>
                        <option value={45}>45 min</option>
                        <option value={60}>60 min</option>
                        <option value={90}>90 min</option>
                      </select>

                      <Input
                        value={newTaskTimeHint}
                        onChange={(e) => setNewTaskTimeHint(e.target.value)}
                        placeholder="Slot (e.g. 3 PM)"
                        aria-label="Time hint"
                        className="h-9 text-xs bg-canvas-card px-2.5"
                      />

                      <div
                        title="Optional reminder notification time"
                        className="flex h-9 items-center gap-1 rounded-organic-sm border border-border-subtle bg-canvas-card px-2"
                      >
                        <Bell className="h-3 w-3 shrink-0 text-sage-600" />
                        <input
                          type="time"
                          value={newTaskReminderTime}
                          aria-label="Task reminder time"
                          onChange={(e) => setNewTaskReminderTime(e.target.value)}
                          className="w-full bg-transparent font-mono text-[11px] text-ink-800 focus:outline-none cursor-pointer"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setNewTaskEssential((v) => !v)}
                        aria-pressed={newTaskEssential}
                        className={cn(
                          'col-span-2 sm:col-span-1 inline-flex h-9 items-center justify-center gap-1 rounded-organic-sm border px-2 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                          newTaskEssential
                            ? 'border-peach-400 bg-peach-50 text-peach-600'
                            : 'border-border-subtle bg-canvas-card text-ink-500'
                        )}
                      >
                        <Star className="h-3 w-3" /> Essential
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setComposerExpanded(true)}
                    className="text-[11px] font-medium text-sage-600 hover:underline cursor-pointer"
                  >
                    + Add purpose, duration, domain & time window
                  </button>
                )}
              </AnimatePresence>
            </form>

            {/* Animated Task List */}
            {filteredTasks.length > 0 ? (
              <div
                role="table"
                aria-label={`Tasks for ${format(selectedTaskDate, 'MMMM d, yyyy')}`}
                className="overflow-hidden rounded-organic-md border border-border-subtle bg-canvas-card"
              >
                <div
                  role="row"
                  className="grid grid-cols-[1.5rem_minmax(0,1fr)_2.75rem_3.25rem] items-center gap-x-1.5 border-b border-border-subtle bg-canvas-subtle/70 px-2.5 py-2 text-[10px] font-medium uppercase tracking-wide text-ink-500 sm:grid-cols-[2.25rem_minmax(0,1fr)_3rem_4rem] sm:gap-x-3 sm:px-4 sm:text-xs"
                >
                  <span role="columnheader">No.</span>
                  <span role="columnheader">Task</span>
                  <span role="columnheader" className="text-center">
                    Done
                  </span>
                  <span role="columnheader" className="text-center leading-tight">
                    Not<br className="sm:hidden" /> done
                  </span>
                </div>
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredTasks.map((task, index) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      number={index + 1}
                      onToggle={toggleTask}
                      onFocus={handleStartFocus}
                      onReflectReason={handleOpenReflection}
                      onSetReminder={handleSetTaskReminder}
                      onEdit={openTaskEditor}
                      onDelete={deleteTask}
                      readOnly={isViewingTaskHistory}
                    />
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <EmptySanctuary
                title={isViewingTaskHistory ? 'No tasks saved for this day' : 'Quiet clearing'}
                description={
                  isViewingTaskHistory
                    ? 'Choose another date to revisit its tasks, or add a task to this day.'
                    : 'Nothing demands your energy in this filter right now. Enjoy the stillness or plant a purposeful step.'
                }
              />
            )}
          </OrganicCard>
        </div>

        {/* RIGHT WING (3 cols): What Comes Next + Manageable Daily Roots */}
        <div className="lg:col-span-3 lg:order-3 space-y-6">
          {/* Today's Flowing Schedule */}
          <OrganicCard className="hidden sm:block space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-lg font-medium text-ink-900">What Comes Next</h2>
                <p className="text-xs text-ink-500">Today’s unhurried rhythm</p>
              </div>
              <button
                type="button"
                onClick={() => setRoute('calendar')}
                aria-label="Open full calendar"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-canvas-subtle text-ink-500 hover:text-ink-900 cursor-pointer bloom-focus"
              >
                <CalendarClock className="h-4 w-4" />
              </button>
            </div>

            {todayEvents.length > 0 ? (
              <div className="relative space-y-3 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-px before:bg-border-subtle">
                {todayEvents.map((ev) => {
                  const isNext = nextEvent?.id === ev.id;
                  const meta = CATEGORY_META[ev.category];
                  return (
                    <div key={ev.id} className="relative flex items-start gap-3 pl-1">
                      <span
                        className={cn(
                          'mt-1.5 h-4 w-4 shrink-0 rounded-full border-2 border-canvas-card shadow-sm',
                          isNext ? 'bg-peach-500 ring-4 ring-peach-200/70' : meta.dot
                        )}
                      />
                      <div
                        className={cn(
                          'flex-1 rounded-organic-sm border p-3 transition-colors',
                          isNext
                            ? 'border-peach-200 bg-peach-50/55'
                            : 'border-border-subtle/70 bg-canvas-subtle/40'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-ink-500">
                            {formatHour(ev.startHour)}
                          </span>
                          {isNext ? (
                            <span className="rounded-full bg-peach-500 px-2 py-0.5 text-[10px] font-medium text-white">
                              Up next
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-ink-900">{ev.title}</p>
                        {ev.location ? (
                          <p className="text-[11px] text-ink-400">{ev.location}</p>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-organic-md border border-dashed border-border-subtle bg-canvas-subtle/40 p-4 text-center space-y-2">
                <p className="text-xs text-ink-500">
                  No time blocks scheduled for today yet.
                </p>
                <button
                  type="button"
                  onClick={() => setRoute('calendar')}
                  className="text-xs font-medium text-sage-600 hover:underline cursor-pointer"
                >
                  + Add schedule block in Calendar
                </button>
              </div>
            )}
          </OrganicCard>

          {/* Daily Roots — Add, Remove & Jump to 30/31-Circle Monthly Tracker */}
          <OrganicCard className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-serif text-lg font-medium text-ink-900 flex items-center gap-1.5">
                  Daily Roots <Flame className="h-4 w-4 text-amber-500" aria-hidden="true" />
                </h2>
                <p className="text-xs text-ink-500">Rest days nourish the soil</p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setAddingRootOpen((o) => !o)}
                  title="Add a new Daily Root"
                  aria-label="Add a new Daily Root"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sage-100 text-sage-700 hover:bg-sage-200 cursor-pointer bloom-focus"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setManagingRoots((m) => !m)}
                  title={managingRoots ? 'Done managing roots' : 'Manage or remove roots'}
                  aria-pressed={managingRoots}
                  className={cn(
                    'inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer bloom-focus',
                    managingRoots
                      ? 'bg-ink-900 text-canvas-card'
                      : 'bg-canvas-subtle text-ink-500 hover:text-ink-900'
                  )}
                >
                  <Settings2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Inline Add Daily Root Form */}
            <AnimatePresence>
              {addingRootOpen ? (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleCreateRoot}
                  className="space-y-2 overflow-hidden rounded-organic-md border border-sage-200 bg-sage-50/50 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink-900">New Daily Root</span>
                    <button
                      type="button"
                      onClick={() => setAddingRootOpen(false)}
                      className="text-ink-400 hover:text-ink-700 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Input
                    required
                    value={newRootTitle}
                    onChange={(e) => setNewRootTitle(e.target.value)}
                    placeholder="e.g., 10 pages before sleep"
                    className="h-9 text-xs bg-canvas-card"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={newRootCategory}
                      onChange={(e) => setNewRootCategory(e.target.value as CategoryTone)}
                      className="h-8 rounded-organic-sm border border-border-subtle bg-canvas-card px-2 text-xs text-ink-700"
                    >
                      <option value="ritual">Ritual</option>
                      <option value="work">Work</option>
                      <option value="fitness">Fitness</option>
                      <option value="self-care">Self-Care</option>
                      <option value="creative">Creative</option>
                    </select>
                    <Input
                      value={newRootCue}
                      onChange={(e) => setNewRootCue(e.target.value)}
                      placeholder="Cue (e.g. Morning)"
                      className="h-8 text-xs bg-canvas-card px-2"
                    />
                  </div>
                  <Button type="submit" size="sm" className="w-full h-8 text-xs">
                    Plant Daily Root
                  </Button>
                </motion.form>
              ) : null}
            </AnimatePresence>

            {/* Daily Roots List */}
            <div className="space-y-3">
              {habits.length === 0 ? (
                <div className="rounded-organic-md border border-dashed border-border-subtle bg-canvas-subtle/40 p-4 text-center space-y-2">
                  <p className="text-xs text-ink-500">
                    No Daily Roots planted yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAddingRootOpen(true)}
                    className="text-xs font-medium text-sage-600 hover:underline cursor-pointer"
                  >
                    + Plant your first Daily Root
                  </button>
                </div>
              ) : null}
              {habits.map((habit) => {
                const monthlyCount =
                  !habit.monthKey || habit.monthKey === currentMonthKey
                    ? (habit.monthlyCompletedDays ?? []).length
                    : 0;
                return (
                  <div
                    key={habit.id}
                    className={cn(
                      'group relative rounded-organic-md border p-3 transition-all',
                      habit.completedToday
                        ? 'border-sage-300/70 bg-sage-50/75'
                        : 'border-border-subtle bg-canvas-card hover:border-sage-200'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          const r = e.currentTarget.getBoundingClientRect();
                          toggleHabit(habit.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
                        }}
                        aria-pressed={habit.completedToday}
                        className="flex flex-1 items-center justify-between gap-2 text-left cursor-pointer bloom-focus rounded"
                      >
                        <span
                          className={cn(
                            'text-xs font-medium',
                            habit.completedToday
                              ? 'text-sage-700 dark:text-sage-600'
                              : 'text-ink-900'
                          )}
                        >
                          {habit.title}
                        </span>
                        <span
                          className={cn(
                            'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                            habit.completedToday
                              ? 'border-sage-500 bg-sage-500 text-white'
                              : 'border-border-strong bg-canvas-subtle'
                          )}
                        >
                          {habit.completedToday ? <Check className="h-3 w-3 stroke-[2.8]" /> : null}
                        </span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => beginRootEdit(habit)}
                          aria-label={`Edit ${habit.title}`}
                          title="Edit Daily Root"
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-sage-100 hover:text-sage-700 cursor-pointer bloom-focus"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {managingRoots ? (
                          <button
                            type="button"
                            onClick={() => deleteHabit(habit.id)}
                            aria-label={`Remove ${habit.title}`}
                            title="Remove root"
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-peach-50 text-peach-600 hover:bg-peach-100 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {/* 7-Day Pebble Rhythm + Monthly Count */}
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {habit.weekHistory.map((done, i) => (
                          <span
                            key={i}
                            className={cn(
                              'h-2 w-3.5 rounded-full transition-colors',
                              done ? 'bg-sage-500' : 'bg-border-subtle'
                            )}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[10px] text-ink-400">
                        {monthlyCount}/{daysInThisMonth}mo
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Direct Link to the 30/31-Circle Monthly Tracker */}
            <Button
              variant="soft"
              size="sm"
              onClick={openMonthlyRootsTracker}
              className="w-full text-xs"
            >
              <CircleDot className="h-3.5 w-3.5 text-sage-600" /> Open {daysInThisMonth}-Day Roots Circle Tracker
            </Button>
          </OrganicCard>
        </div>
      </div>

      <Dialog
        open={Boolean(editingRootId)}
        onOpenChange={(open) => {
          if (!open) setEditingRootId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Daily Root</DialogTitle>
            <DialogDescription>Change the root’s name, category, or daily cue.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveRootEdit} className="space-y-4">
            <div>
              <label htmlFor="edit-root-title" className="mb-1.5 block text-sm font-medium text-ink-700">
                Name
              </label>
              <Input
                id="edit-root-title"
                required
                value={editRootTitle}
                onChange={(e) => setEditRootTitle(e.target.value)}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-root-category" className="mb-1.5 block text-sm font-medium text-ink-700">
                  Category
                </label>
                <select
                  id="edit-root-category"
                  value={editRootCategory}
                  onChange={(e) => setEditRootCategory(e.target.value as CategoryTone)}
                  className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900"
                >
                  {Object.entries(CATEGORY_META).map(([value, meta]) => (
                    <option key={value} value={value}>{meta.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="edit-root-cue" className="mb-1.5 block text-sm font-medium text-ink-700">
                  Daily cue
                </label>
                <Input
                  id="edit-root-cue"
                  value={editRootCue}
                  onChange={(e) => setEditRootCue(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditingRootId(null)}>
                Cancel
              </Button>
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingTask)}
        onOpenChange={(open) => {
          if (!open) setEditingTask(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit task</DialogTitle>
            <DialogDescription>Update the details without losing its completion status.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateTask} className="space-y-4">
            <div>
              <label htmlFor="edit-task-title" className="mb-1.5 block text-sm font-medium text-ink-700">Title</label>
              <Input id="edit-task-title" required value={editTaskTitle} onChange={(e) => setEditTaskTitle(e.target.value)} />
            </div>
            <div>
              <label htmlFor="edit-task-purpose" className="mb-1.5 block text-sm font-medium text-ink-700">Purpose</label>
              <Textarea id="edit-task-purpose" value={editTaskPurpose} onChange={(e) => setEditTaskPurpose(e.target.value)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="edit-task-category" className="mb-1.5 block text-sm font-medium text-ink-700">Category</label>
                <select id="edit-task-category" value={editTaskCategory} onChange={(e) => setEditTaskCategory(e.target.value as CategoryTone)} className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900">
                  {Object.entries(CATEGORY_META).map(([value, meta]) => <option key={value} value={value}>{meta.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="edit-task-duration" className="mb-1.5 block text-sm font-medium text-ink-700">Minutes</label>
                <Input id="edit-task-duration" type="number" min={1} max={1440} required value={editTaskDuration} onChange={(e) => setEditTaskDuration(e.target.value)} />
              </div>
              <div>
                <label htmlFor="edit-task-date" className="mb-1.5 block text-sm font-medium text-ink-700">Due date</label>
                <Input id="edit-task-date" type="date" value={editTaskDueDate} onChange={(e) => setEditTaskDueDate(e.target.value)} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-700">
              <input type="checkbox" checked={editTaskEssential} onChange={(e) => setEditTaskEssential(e.target.checked)} />
              Mark as essential
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditingTask(null)}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* DOWNLOAD TASKS & PURPOSE ANALYSIS MODAL (WEEK OR MONTH) */}
      <Dialog open={analysisModalOpen} onOpenChange={setAnalysisModalOpen}>
        <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <PebbleBadge tone="sage">
                <Download className="h-3 w-3" /> Tasks & Purpose Archive
              </PebbleBadge>
            </div>
            <DialogTitle>Download Tasks Analysis Report</DialogTitle>
            <DialogDescription>
              Includes tasks for the selected period plus current completion snapshots for Daily Roots and morning/evening rituals.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Period Type Selector: Particular Week · Particular Month · All */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-organic-md border border-border-subtle bg-canvas-subtle/50 p-3.5">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'week', label: 'Particular Week' },
                    { id: 'month', label: 'Particular Month' },
                    { id: 'all', label: 'All Tasks' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnalysisRangeType(opt.id)}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                      analysisRangeType === opt.id
                        ? 'bg-sage-500 text-white shadow-bloom-xs'
                        : 'bg-canvas-card text-ink-600 hover:text-ink-900'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {analysisRangeType === 'week' ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-ink-500">Week starting:</span>
                  <input
                    type="date"
                    value={selectedWeekStart}
                    onChange={(e) => setSelectedWeekStart(e.target.value)}
                    className="h-9 rounded-organic-sm border border-border-subtle bg-canvas-card px-2.5 font-mono text-xs text-ink-900"
                  />
                </div>
              ) : analysisRangeType === 'month' ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-ink-500">Month:</span>
                  <input
                    type="month"
                    value={selectedMonthStr}
                    onChange={(e) => setSelectedMonthStr(e.target.value)}
                    className="h-9 rounded-organic-sm border border-border-subtle bg-canvas-card px-2.5 font-mono text-xs text-ink-900"
                  />
                </div>
              ) : null}
            </div>

            {/* Summary Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-organic-md border border-border-subtle bg-canvas-subtle/40 p-3 text-center">
                <p className="text-[11px] text-ink-500">Tasks in Period</p>
                <p className="mt-0.5 font-serif text-2xl font-semibold text-ink-900">
                  {analysisTasks.length}
                </p>
              </div>
              <div className="rounded-organic-md border border-sage-200 bg-sage-50/70 p-3 text-center">
                <p className="text-[11px] text-sage-700 dark:text-sage-600">Completed</p>
                <p className="mt-0.5 font-serif text-2xl font-semibold text-sage-700 dark:text-sage-600">
                  {analysisTasks.filter((t) => t.completed).length}
                </p>
              </div>
              <div className="rounded-organic-md border border-peach-200 bg-peach-50/65 p-3 text-center">
                <p className="text-[11px] text-peach-600">Unfinished</p>
                <p className="mt-0.5 font-serif text-2xl font-semibold text-peach-600">
                  {analysisTasks.filter((t) => !t.completed).length}
                </p>
              </div>
            </div>

            {/* Live Preview Table */}
            <div className="max-h-60 overflow-y-auto rounded-organic-md border border-border-subtle">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-canvas-subtle text-[11px] font-mono uppercase text-ink-500">
                  <tr>
                    <th className="px-3 py-2">Task & Purpose</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Reason Given</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle bg-canvas-card">
                  {analysisTasks.length > 0 ? (
                    analysisTasks.map((t) => (
                      <tr key={t.id}>
                        <td className="px-3 py-2.5">
                          <p className="font-medium text-ink-900">{t.title}</p>
                          {t.purpose ? (
                            <p className="text-[11px] text-ink-500">Purpose: {t.purpose}</p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          {t.completed ? (
                            <span className="text-sage-600 font-semibold">Completed ✓</span>
                          ) : (
                            <span className="text-peach-600 font-medium">Unfinished</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-ink-500">
                          {t.completed ? '—' : t.unfinishedReason || 'No reason logged'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-ink-400">
                        No tasks recorded in {analysisPeriodLabel}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Download Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <Button
                type="button"
                variant="soft"
                onClick={downloadTasksPrintableHtml}
                disabled={analysisTasks.length + habits.length + routines.length === 0}
              >
                <FileText className="h-4 w-4 text-sage-600" /> Download HTML / Print Report
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={downloadTasksCsv}
                disabled={analysisTasks.length + habits.length + routines.length === 0}
              >
                <FileSpreadsheet className="h-4 w-4" /> Download CSV (Excel)
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* End-of-Day Unfinished Task Reason & Reflection Modal */}
      <Dialog
        open={Boolean(reflectingTask)}
        onOpenChange={(open) => {
          if (!open) setReflectingTask(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <PebbleBadge tone="peach">
                <MoonStar className="h-3 w-3" /> Gentle End-of-Day Check-In
              </PebbleBadge>
            </div>
            <DialogTitle>Why did this stay unfinished today?</DialogTitle>
            <DialogDescription>
              No guilt—understanding your rhythm helps tomorrow feel lighter.
            </DialogDescription>
          </DialogHeader>

          {reflectingTask ? (
            <form onSubmit={handleSaveReflection} className="space-y-4">
              <div className="rounded-organic-md border border-border-subtle bg-canvas-subtle/50 p-3">
                <p className="text-sm font-semibold text-ink-900">{reflectingTask.title}</p>
                {reflectingTask.purpose ? (
                  <p className="mt-0.5 text-xs text-ink-500">Purpose: {reflectingTask.purpose}</p>
                ) : null}
              </div>

              {/* Predefined Reasons */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-ink-700">
                  Choose a reason (optional)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PREDEFINED_UNFINISHED_REASONS.map((preset) => {
                    const active = selectedPresetReason === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setSelectedPresetReason((curr) => (curr === preset ? '' : preset))
                        }
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer bloom-focus',
                          active
                            ? 'border-sage-500 bg-sage-500 text-white shadow-bloom-xs'
                            : 'border-border-subtle bg-canvas-subtle/70 text-ink-700 hover:border-sage-300'
                        )}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Own Reason Space */}
              <div>
                <label
                  htmlFor="custom-unfinished-reason"
                  className="block text-xs font-medium text-ink-700 mb-1.5"
                >
                  Write your own reason or reflection
                </label>
                <Textarea
                  id="custom-unfinished-reason"
                  value={customReasonText}
                  onChange={(e) => setCustomReasonText(e.target.value)}
                  placeholder="Share in your own words what happened or how your energy felt..."
                  className="min-h-[84px]"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                {reflectingTask.unfinishedReason ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setTaskUnfinishedReason(reflectingTask.id, '');
                      setReflectingTask(null);
                    }}
                  >
                    Clear Note
                  </Button>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2">
                  <Button type="button" variant="ghost" onClick={() => setReflectingTask(null)}>
                    Cancel
                  </Button>
                  <Button type="submit">Save Gentle Reason</Button>
                </div>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={isPhoneViewport && moodCheckInOpen}
        onOpenChange={(open) => {
          setMoodCheckInOpen(open);
          if (!open) markMoodCheckInHandled();
        }}
      >
        <DialogContent className="max-w-md p-5 sm:p-7">
          <DialogHeader className="items-center pr-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_GENTLE}
              className="mb-1 flex flex-col items-center gap-2"
            >
              <img
                src="/penguin-companion.jpg"
                alt="Pip"
                width={52}
                height={52}
                className="h-[52px] w-[52px] rounded-full border-2 border-canvas-card object-cover shadow-bloom-sm"
              />
              <PebbleBadge tone="peach">
                <Heart className="h-3 w-3" aria-hidden="true" /> Pip’s morning check-in
              </PebbleBadge>
            </motion.div>
            <DialogTitle className="text-center">
              How are you feeling{userName ? `, ${userName}` : ''}?
            </DialogTitle>
            <DialogDescription className="text-center">
              Choose what feels closest right now. There’s no wrong answer.
            </DialogDescription>
          </DialogHeader>

          <div
            role="group"
            aria-label="How are you feeling today?"
            className="grid grid-cols-2 gap-2"
          >
            {MOOD_OPTIONS.map((option, index) => {
              const selected = mood === option.id;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...SPRING_GENTLE, delay: index * 0.045 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleMoodSelect(option.id)}
                  className={cn(
                    'min-h-12 rounded-2xl border px-3 py-2 text-sm font-medium transition-colors bloom-focus',
                    selected
                      ? cn(option.tone, 'shadow-bloom-xs')
                      : 'border-border-subtle bg-canvas-subtle/70 text-ink-700 hover:border-sage-300'
                  )}
                >
                  {option.label}
                </motion.button>
              );
            })}
          </div>
          <Button
            type="button"
            variant="ghost"
            className="mt-2 min-h-11 w-full"
            onClick={() => {
              markMoodCheckInHandled();
              setMoodCheckInOpen(false);
            }}
          >
            Add later
          </Button>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};
