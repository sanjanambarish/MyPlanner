import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import confetti from 'canvas-confetti';
import { soundscape } from '@/lib/soundscape';
import { THEME_REGISTRY, type ThemeId } from '@/lib/themes';
import { type ReminderFrequency } from '@/lib/notifications';

export type BloomRoute =
  | 'today'
  | 'journal'
  | 'calendar'
  | 'health'
  | 'focus'
  | 'goals'
  | 'money'
  | 'vision'
  | 'library'
  | 'profile';

export type MoneyEntryType = 'expense' | 'income' | 'savings' | 'investment';
export type MoneyCategory =
  | 'essentials'
  | 'groceries'
  | 'joy'
  | 'wellness'
  | 'craft'
  | 'salary'
  | 'freelance'
  | 'portfolio';

export interface MoneyTransaction {
  id: string;
  title: string;
  amount: number;
  type: MoneyEntryType;
  category: MoneyCategory;
  dateLabel: string;
  weekIndex: 1 | 2 | 3 | 4;
  note?: string;
}

export interface InvestmentHolding {
  id: string;
  name: string;
  assetClass:
    | 'ETF / Index'
    | 'High-Yield Cash'
    | 'Retirement'
    | 'Stocks'
    | 'Gold / Bonds'
    | 'Other';
  balance: number;
  monthlyContribution: number;
  returnPercent: number;
}

export type CategoryTone = 'work' | 'ritual' | 'fitness' | 'self-care' | 'creative';
export type MoodState = 'radiant' | 'serene' | 'grounded' | 'tender' | 'tired';
export type SleepQuality = 'deep' | 'peaceful' | 'light' | 'restless';
export type BookSpineColor =
  | 'forest'
  | 'terracotta'
  | 'navy'
  | 'ochre'
  | 'plum'
  | 'espresso'
  | 'sage'
  | 'rose';

export interface BookQuote {
  id: string;
  text: string;
  page?: number;
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  finished: boolean;
  spineColor: BookSpineColor;
  quotes: BookQuote[];
}

export interface BloomTask {
  id: string;
  title: string;
  purpose?: string;
  unfinishedReason?: string;
  category: CategoryTone;
  essential: boolean; // Top "What Matters" items
  completed: boolean;
  durationMin: number;
  timeHint?: string;
  dueDate?: string; // YYYY-MM-DD
  createdAt?: string; // YYYY-MM-DD for weekly/monthly analysis export
  completedDates?: string[]; // YYYY-MM-DD completion history for daily rollover
  reminderEnabled?: boolean;
  reminderTime?: string; // "HH:MM" 24h
  linkedGoalId?: string;
  xp: number;
}

export interface BloomHabit {
  id: string;
  title: string;
  category: CategoryTone;
  completedToday: boolean;
  weekHistory: boolean[]; // 7 days, forgiving visualization
  monthlyCompletedDays: number[]; // 1..31 day numbers completed this month
  monthKey?: string; // YYYY-MM for the monthly day-number collection
  linkedGoalId?: string;
  cue: string;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  dayOffset: number; // 0 = today, -1 = yesterday, +1 = tomorrow, etc.
  startHour: number; // e.g., 9.5 = 9:30 AM
  durationHours: number; // e.g., 1.5
  category: CategoryTone;
  location?: string;
  notes?: string;
}

export interface RoutineStep {
  id: string;
  title: string;
  period: 'morning' | 'evening';
  duration: string;
  completed: boolean;
}

export type ExerciseType =
  | 'Yoga & Mobility'
  | 'Strength'
  | 'Cardio & Run'
  | 'Pilates'
  | 'Walk & Hike'
  | 'Sports';

export interface ExerciseItem {
  id: string;
  title: string;
  type: ExerciseType;
  durationMin: number;
  intensity: 'Gentle' | 'Moderate' | 'Energizing';
  completed: boolean;
}

export interface SupplementItem {
  id: string;
  name: string;
  dosage: string;
  timing: string;
  taken: boolean;
  reminderEnabled?: boolean;
  reminderTime?: string; // "HH:MM"
  secondReminderTime?: string; // for 'twice-daily'
  frequency?: ReminderFrequency;
  weekDays?: number[]; // 0=Sun..6=Sat
  dayOfMonth?: number; // 1..31
  intervalDays?: number; // Every X days
}

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface BloomGoal {
  id: string;
  title: string;
  why: string;
  category: CategoryTone;
  progress: number; // 0..100
  milestones: GoalMilestone[];
  linkedHabitIds: string[];
  suggestedAction: string;
  targetSeason: string;
}

export interface VisionPin {
  id: string;
  type: 'polaroid' | 'sticky' | 'quote';
  title: string;
  caption: string;
  tag: string;
  x: number;
  y: number;
  rotation: number;
  tone: 'sage' | 'peach' | 'amber' | 'sky' | 'lavender';
  artwork: 'conservatory' | 'ceramics' | 'kyoto' | 'meadow' | 'none';
  imageUrl?: string;
}

export interface XpFlight {
  id: string;
  amount: number;
  startX: number;
  startY: number;
}

export interface BloomToast {
  id: string;
  title: string;
  subtitle?: string;
  tone?: 'sage' | 'peach' | 'amber';
}

export interface JournalPlacedSticker {
  id: string;
  src: string;
  label: string;
  xPercent: number;
  yPercent: number;
  scale: number;
  rotation: number;
  isQuoteFrame?: boolean;
  quoteText?: string;
}

export interface JournalEntryPage {
  id: string;
  dateISO: string;
  timeLabel: string;
  title: string;
  content: string;
  moodTag: string;
  quoteFrameSrc: string;
  featuredQuote: string;
  paperBgId: string;
  fontStyle: 'serif' | 'cursive' | 'mono';
  inkColor: string;
  stickers: JournalPlacedSticker[];
}

export interface JournalCover {
  coverBgId: string;
  customCoverUrl: string;
  title: string;
  subtitle: string;
  plaqueStyle: 'parchment' | 'vintage-card' | 'gold-foil' | 'minimal' | 'none';
  fontStyle: 'serif' | 'cursive' | 'mono';
  spineColor: string;
  ribbonColor: string;
  stickers: JournalPlacedSticker[];
}

interface BloomState {
  // User & Preferences
  userName: string;
  xp: number;
  theme: ThemeId;
  wallpaperId: string;
  wallpaperOpacity: number; // 10..55
  cornerStickersEnabled: boolean;
  themeStudioOpen: boolean;
  highContrast: boolean;
  soundEnabled: boolean;
  activeRoute: BloomRoute;
  goalsSubTab: 'goals' | 'roots';
  companionOpen: boolean;
  commandOpen: boolean;
  todayIntention: string;
  lastDailyLogDate: string;

  // Core Life Data
  tasks: BloomTask[];
  habits: BloomHabit[];
  events: CalendarEventItem[];
  waterMl: number;
  waterGoalMl: number;
  mood: MoodState | null;
  energyLevel: number | null;
  stepsToday: number;
  stepsGoal: number;
  sleepHours: number;
  sleepGoalHours: number;
  sleepBedtime: string;
  sleepWakeTime: string;
  sleepQuality: SleepQuality | null;
  sleepWeekHistory: { day: string; hours: number; logged?: boolean }[];
  exercises: ExerciseItem[];
  exerciseGoalMin: number;
  routines: RoutineStep[];
  supplements: SupplementItem[];
  morningReminderEnabled: boolean;
  morningReminderTime: string;
  notificationsGranted: boolean;
  backgroundPushConnected: boolean;
  cloudModalOpen: boolean;
  cloudUserId: string | null;
  cloudUserEmail: string | null;
  cloudSyncStatus: 'offline' | 'syncing' | 'synced' | 'error';
  cloudLastSyncedAt: string | null;
  goals: BloomGoal[];
  visionPins: VisionPin[];
  books: LibraryBook[];
  journalReflection: string;
  journalCover: JournalCover;
  journalEntries: JournalEntryPage[];
  budgetPulse: {
    monthlyGentleCap: number;
    spentSoFar: number;
    joyAllocation: string;
  };
  monthlyIncome: number;
  monthlySavingsGoal: number;
  weeklySavingsGoal: number;
  noSpendTarget: number;
  noSpendDays: number[];
  investments: InvestmentHolding[];
  moneyTransactions: MoneyTransaction[];
  focusTaskId: string | null;
  focusSessionsCompleted: number;

  // Transient UI Feedback
  xpFlights: XpFlight[];
  toasts: BloomToast[];

  // Actions
  setRoute: (route: BloomRoute) => void;
  setGoalsSubTab: (tab: 'goals' | 'roots') => void;
  setUserName: (name: string) => void;
  updateTask: (id: string, patch: Partial<Omit<BloomTask, 'id' | 'completed' | 'xp'>>) => void;
  updateHabit: (id: string, patch: Partial<Omit<BloomHabit, 'id' | 'completedToday' | 'weekHistory' | 'monthlyCompletedDays'>>) => void;
  updateRoutine: (id: string, patch: Partial<Omit<RoutineStep, 'id' | 'completed'>>) => void;
  resetAccountData: () => void;
  rolloverDailyLogs: () => void;
  setTheme: (theme: ThemeId) => void;
  toggleTheme: () => void;
  setWallpaperId: (wallpaperId: string) => void;
  setWallpaperOpacity: (opacity: number) => void;
  setCornerStickersEnabled: (enabled: boolean) => void;
  setThemeStudioOpen: (open: boolean) => void;
  loadAvocadoVisionPack: () => void;
  loadCapybaraVisionPack: () => void;
  setHighContrast: (enabled: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setCompanionOpen: (open: boolean) => void;
  setCommandOpen: (open: boolean) => void;
  setCloudModalOpen: (open: boolean) => void;
  setCloudAuthState: (
    patch: Partial<{
      cloudUserId: string | null;
      cloudUserEmail: string | null;
      cloudSyncStatus: 'offline' | 'syncing' | 'synced' | 'error';
      cloudLastSyncedAt: string | null;
    }>
  ) => void;
  setTodayIntention: (text: string) => void;
  setJournalReflection: (text: string) => void;
  updateJournalCover: (patch: Partial<Omit<JournalCover, 'stickers'>>) => void;
  addCoverSticker: (sticker: Omit<JournalPlacedSticker, 'id'>) => string;
  updateCoverSticker: (id: string, patch: Partial<JournalPlacedSticker>) => void;
  removeCoverSticker: (id: string) => void;
  addJournalEntry: (dateISO?: string) => string;
  updateJournalEntry: (id: string, patch: Partial<Omit<JournalEntryPage, 'id'>>) => void;
  deleteJournalEntry: (id: string) => void;
  addEntrySticker: (entryId: string, sticker: Omit<JournalPlacedSticker, 'id'>) => string;
  updateEntrySticker: (
    entryId: string,
    stickerId: string,
    patch: Partial<JournalPlacedSticker>
  ) => void;
  removeEntrySticker: (entryId: string, stickerId: string) => void;

  // Micro-interaction rewards
  awardXp: (amount: number, origin?: { x: number; y: number }, message?: string) => void;
  removeXpFlight: (id: string) => void;
  pushToast: (toast: Omit<BloomToast, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Tasks & Habits (Daily Roots)
  toggleTask: (id: string, origin?: { x: number; y: number }) => void;
  addTask: (task: Omit<BloomTask, 'id' | 'completed' | 'xp'>) => void;
  setTaskUnfinishedReason: (id: string, reason: string) => void;
  updateTaskReminder: (
    id: string,
    patch: { reminderEnabled: boolean; reminderTime?: string }
  ) => void;
  deleteTask: (id: string) => void;
  toggleHabit: (id: string, origin?: { x: number; y: number }) => void;
  toggleHabitMonthDay: (id: string, dayNum: number, origin?: { x: number; y: number }) => void;
  addHabit: (habit: { title: string; category: CategoryTone; cue?: string; linkedGoalId?: string }) => void;
  deleteHabit: (id: string) => void;

  // Calendar
  moveEvent: (id: string, dayOffset: number, startHour: number) => void;
  updateEvent: (id: string, patch: Partial<Omit<CalendarEventItem, 'id'>>) => void;
  addEvent: (event: Omit<CalendarEventItem, 'id'>) => void;
  deleteEvent: (id: string) => void;

  // Health
  addWater: (ml: number, origin?: { x: number; y: number }) => void;
  setWaterGoal: (ml: number) => void;
  setMood: (mood: MoodState) => void;
  setEnergyLevel: (level: number) => void;
  toggleRoutine: (id: string, origin?: { x: number; y: number }) => void;
  addRoutine: (step: Omit<RoutineStep, 'id' | 'completed'>) => void;
  deleteRoutine: (id: string) => void;
  toggleSupplement: (id: string, origin?: { x: number; y: number }) => void;
  addSupplement: (item: Omit<SupplementItem, 'id' | 'taken'>) => void;
  updateSupplementReminder: (id: string, patch: Partial<SupplementItem>) => void;
  deleteSupplement: (id: string) => void;
  addExercise: (ex: Omit<ExerciseItem, 'id' | 'completed'>) => void;
  toggleExercise: (id: string, origin?: { x: number; y: number }) => void;
  updateExercise: (id: string, patch: Partial<Omit<ExerciseItem, 'id' | 'completed'>>) => void;
  deleteExercise: (id: string) => void;
  updateMorningReminder: (patch: { enabled?: boolean; time?: string }) => void;
  setNotificationStatus: (granted: boolean, backgroundConnected: boolean) => void;
  addSteps: (steps: number) => void;
  updateSleep: (
    patch: Partial<{
      sleepHours: number;
      sleepBedtime: string;
      sleepWakeTime: string;
      sleepQuality: SleepQuality | null;
    }>
  ) => void;
  logTonightSleep: (origin?: { x: number; y: number }) => void;

  // Library Bookshelf
  addBook: (book: {
    title: string;
    author: string;
    totalPages: number;
    currentPage: number;
    finished: boolean;
    spineColor: BookSpineColor;
    initialQuote?: string;
  }) => void;
  updateBook: (id: string, patch: Partial<Omit<LibraryBook, 'id'>>) => void;
  deleteBook: (id: string) => void;
  addBookQuote: (bookId: string, quote: { text: string; page?: number }) => void;
  updateBookQuote: (bookId: string, quoteId: string, text: string, page?: number) => void;
  deleteBookQuote: (bookId: string, quoteId: string) => void;

  // Money & Abundance Sanctuary
  updateMoneyTargets: (
    patch: Partial<{
      monthlyIncome: number;
      monthlySavingsGoal: number;
      weeklySavingsGoal: number;
      noSpendTarget: number;
    }>
  ) => void;
  toggleNoSpendDay: (dayNum: number, origin?: { x: number; y: number }) => void;
  addMoneyTransaction: (
    tx: Omit<MoneyTransaction, 'id'>,
    origin?: { x: number; y: number }
  ) => void;
  deleteMoneyTransaction: (id: string) => void;
  addInvestment: (holding: Omit<InvestmentHolding, 'id'>) => void;
  updateInvestment: (id: string, patch: Partial<Omit<InvestmentHolding, 'id'>>) => void;
  topUpInvestment: (id: string, amount: number, origin?: { x: number; y: number }) => void;
  deleteInvestment: (id: string) => void;

  // Focus
  setFocusTask: (taskId: string | null) => void;
  completeFocusSession: (minutes: number) => void;

  // Goals
  toggleGoalMilestone: (goalId: string, milestoneId: string, origin?: { x: number; y: number }) => void;
  updateGoal: (id: string, patch: Partial<Omit<BloomGoal, 'id'>>) => void;
  addGoalMilestone: (goalId: string, title: string) => void;
  deleteGoalMilestone: (goalId: string, milestoneId: string) => void;
  addGoal: (goal: {
    title: string;
    why: string;
    category: CategoryTone;
    suggestedAction: string;
    milestones?: GoalMilestone[];
  }) => void;
  sproutSuggestedActionToToday: (goalId: string) => void;

  // Vision Board
  updatePinPosition: (id: string, x: number, y: number) => void;
  addVisionPin: (pin: Omit<VisionPin, 'id' | 'x' | 'y' | 'rotation'>) => void;
  removeVisionPin: (id: string) => void;
}

const triggerBotanicalConfetti = (origin?: { x: number; y: number }) => {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const x = origin ? origin.x / window.innerWidth : 0.5;
  const y = origin ? origin.y / window.innerHeight : 0.55;

  confetti({
    particleCount: 18,
    spread: 52,
    startVelocity: 18,
    gravity: 0.65,
    scalar: 0.75,
    ticks: 90,
    origin: { x, y },
    colors: ['#5A8C68', '#E07A5F', '#E9B44C', '#A8C6B0', '#F4C6B8'],
    disableForReducedMotion: true,
  });
};

const EMPTY_USER_DATA: Pick<
  BloomState,
  | 'userName'
  | 'xp'
  | 'todayIntention'
  | 'tasks'
  | 'habits'
  | 'events'
  | 'waterMl'
  | 'mood'
  | 'energyLevel'
  | 'stepsToday'
  | 'sleepHours'
  | 'sleepBedtime'
  | 'sleepWakeTime'
  | 'sleepQuality'
  | 'sleepWeekHistory'
  | 'routines'
  | 'supplements'
  | 'exercises'
  | 'morningReminderEnabled'
  | 'goals'
  | 'visionPins'
  | 'books'
  | 'journalReflection'
  | 'journalCover'
  | 'journalEntries'
  | 'budgetPulse'
  | 'monthlyIncome'
  | 'monthlySavingsGoal'
  | 'weeklySavingsGoal'
  | 'noSpendTarget'
  | 'noSpendDays'
  | 'investments'
  | 'moneyTransactions'
  | 'focusTaskId'
  | 'focusSessionsCompleted'
> = {
  userName: '',
  xp: 0,
  todayIntention: '',
  tasks: [],
  habits: [],
  events: [],
  waterMl: 0,
  mood: null,
  energyLevel: null,
  stepsToday: 0,
  sleepHours: 0,
  sleepBedtime: '',
  sleepWakeTime: '',
  sleepQuality: null,
  sleepWeekHistory: [],
  routines: [],
  supplements: [],
  exercises: [],
  morningReminderEnabled: false,
  goals: [],
  visionPins: [],
  books: [],
  journalReflection: '',
  journalCover: {
    coverBgId: '',
    customCoverUrl: '',
    title: '',
    subtitle: '',
    plaqueStyle: 'parchment',
    fontStyle: 'serif',
    spineColor: '#6E2630',
    ribbonColor: '#A42E39',
    stickers: [],
  },
  journalEntries: [],
  budgetPulse: { monthlyGentleCap: 0, spentSoFar: 0, joyAllocation: '' },
  monthlyIncome: 0,
  monthlySavingsGoal: 0,
  weeklySavingsGoal: 0,
  noSpendTarget: 0,
  noSpendDays: [],
  investments: [],
  moneyTransactions: [],
  focusTaskId: null,
  focusSessionsCompleted: 0,
};

const getLocalDateKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const getPreviousLocalDateKey = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return getLocalDateKey(yesterday);
};

export const normalizeTaskDates = (tasks: BloomTask[]) => {
  const fallbackDate = getPreviousLocalDateKey();
  return tasks.map((task) => {
    const dueDate = task.dueDate ?? task.createdAt ?? fallbackDate;
    return {
      ...task,
      dueDate,
      completedDates: task.completedDates ?? (task.completed ? [dueDate] : []),
    };
  });
};

const getDateOrdinal = (dateKey: string) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
};

const calculateSleepHours = (bedtime: string, wakeTime: string) => {
  const parseMinutes = (time: string) => {
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
  };
  const bedMinutes = parseMinutes(bedtime);
  const wakeMinutes = parseMinutes(wakeTime);
  if (bedMinutes === null || wakeMinutes === null) return null;
  const durationMinutes = (wakeMinutes - bedMinutes + 1_440) % 1_440;
  return Number((durationMinutes / 60).toFixed(1));
};

export const useBloomStore = create<BloomState>()(
  persist(
    (set, get) => {
      const initialState: BloomState = {
      userName: 'Clara',
      xp: 640,
      theme: 'capybara',
      wallpaperId: 'capy-heart-gingham',
      wallpaperOpacity: 44,
      cornerStickersEnabled: true,
      themeStudioOpen: false,
      highContrast: false,
      soundEnabled: true,
      activeRoute: 'today',
      goalsSubTab: 'goals',
      companionOpen: false,
      commandOpen: false,
      todayIntention: 'Move with quiet clarity and leave breathing room between blocks.',
      lastDailyLogDate: getLocalDateKey(),

      tasks: [
        {
          id: 't-1',
          title: 'Refine botanical brand typography & tactile card motion',
          purpose: 'Give our studio showcase a calm, unmistakable signature feel',
          category: 'work',
          essential: true,
          completed: false,
          durationMin: 45,
          timeHint: '2:30 PM',
          linkedGoalId: 'g-1',
          xp: 35,
        },
        {
          id: 't-2',
          title: 'Brew ceremonial matcha & step onto the balcony for sunlight',
          purpose: 'Anchor circadian rhythm before opening any glowing screens',
          category: 'ritual',
          essential: true,
          completed: true,
          durationMin: 15,
          timeHint: '9:00 AM',
          xp: 20,
        },
        {
          id: 't-3',
          title: '25-minute mobility flow & shoulder decompression',
          purpose: 'Release desk tension so evening rest feels light and pain-free',
          category: 'fitness',
          essential: true,
          completed: false,
          durationMin: 25,
          timeHint: '5:00 PM',
          linkedGoalId: 'g-2',
          xp: 30,
        },
        {
          id: 't-4',
          title: 'Sketch ceramic vessel proportions in notebook',
          purpose: 'Keep hands connected to tactile craft away from digital noise',
          category: 'creative',
          essential: false,
          completed: false,
          durationMin: 30,
          timeHint: '7:30 PM',
          linkedGoalId: 'g-3',
          xp: 25,
        },
        {
          id: 't-5',
          title: 'Send warm thank-you note to Mia after studio review',
          purpose: 'Nurture thoughtful creative friendships',
          category: 'self-care',
          essential: false,
          completed: true,
          durationMin: 10,
          timeHint: '11:30 AM',
          xp: 20,
        },
      ],

      habits: [
        {
          id: 'h-1',
          title: 'Morning sunlight before screens',
          category: 'ritual',
          completedToday: true,
          weekHistory: [true, true, false, true, true, true, true],
          monthlyCompletedDays: [1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 14, 15, 16, 18, 19, 20, 21, 23, 24, 25, 26],
          linkedGoalId: 'g-2',
          cue: 'First 15 mins awake',
        },
        {
          id: 'h-2',
          title: 'Deep creative block (45m uninterrupted)',
          category: 'work',
          completedToday: false,
          weekHistory: [true, true, true, false, true, true, false],
          monthlyCompletedDays: [1, 2, 4, 5, 6, 9, 10, 11, 12, 15, 16, 17, 19, 20, 21, 23, 24],
          linkedGoalId: 'g-1',
          cue: 'After morning tea',
        },
        {
          id: 'h-3',
          title: 'Outdoor walk without headphones',
          category: 'fitness',
          completedToday: false,
          weekHistory: [false, true, true, true, false, true, false],
          monthlyCompletedDays: [2, 3, 6, 7, 9, 11, 13, 14, 16, 18, 20, 21, 22, 24],
          linkedGoalId: 'g-2',
          cue: 'Golden hour',
        },
        {
          id: 'h-4',
          title: 'Three lines of evening gratitude',
          category: 'self-care',
          completedToday: false,
          weekHistory: [true, true, true, true, false, true, false],
          monthlyCompletedDays: [1, 3, 4, 5, 7, 8, 9, 10, 12, 14, 15, 17, 18, 20, 21, 22, 23, 25],
          linkedGoalId: 'g-3',
          cue: 'Before bedside lamp off',
        },
      ],

      events: [
        {
          id: 'ev-1',
          title: 'Morning Matcha & Sunlit Pages',
          dayOffset: 0,
          startHour: 8.5,
          durationHours: 1,
          category: 'ritual',
          location: 'Sunroom',
          notes: 'Quiet reading & setting gentle intentions.',
        },
        {
          id: 'ev-2',
          title: 'Design Atelier — Spatial Prototypes',
          dayOffset: 0,
          startHour: 10.5,
          durationHours: 2,
          category: 'work',
          location: 'Studio Desk',
          notes: 'Focus on organic curves and zero-clutter hierarchy.',
        },
        {
          id: 'ev-3',
          title: 'Warm Nourishing Bowl & Walk',
          dayOffset: 0,
          startHour: 13,
          durationHours: 1,
          category: 'self-care',
          location: 'Botanical Park',
        },
        {
          id: 'ev-4',
          title: 'Deep Craft Session — Motion Physics',
          dayOffset: 0,
          startHour: 14.5,
          durationHours: 1.5,
          category: 'work',
          location: 'Focus Sanctuary',
          notes: 'Fine-tune spring damping and progress ring transitions.',
        },
        {
          id: 'ev-5',
          title: 'Restorative Mobility & Breathwork',
          dayOffset: 0,
          startHour: 17,
          durationHours: 1,
          category: 'fitness',
          location: 'Living Mat',
        },
        {
          id: 'ev-6',
          title: 'Wheel-Throwing Ceramic Practice',
          dayOffset: 1,
          startHour: 11,
          durationHours: 2,
          category: 'creative',
          location: 'Clay Collective',
        },
        {
          id: 'ev-7',
          title: 'Weekly Gentle Reflection & Tea',
          dayOffset: 1,
          startHour: 16,
          durationHours: 1,
          category: 'ritual',
          location: 'Home Conservatory',
        },
        {
          id: 'ev-8',
          title: 'Product Architecture Sync',
          dayOffset: 2,
          startHour: 10,
          durationHours: 1.5,
          category: 'work',
          location: 'Linear Room',
        },
        {
          id: 'ev-9',
          title: 'Pilates & Cedar Sauna',
          dayOffset: -1,
          startHour: 17.5,
          durationHours: 1.5,
          category: 'fitness',
          location: 'grove club',
        },
      ],

      waterMl: 0,
      waterGoalMl: 2250,
      mood: 'serene',
      energyLevel: 76,
      stepsToday: 6420,
      stepsGoal: 8500,
      sleepHours: 7.5,
      sleepGoalHours: 8,
      sleepBedtime: '22:45',
      sleepWakeTime: '06:15',
      sleepQuality: 'peaceful',
      sleepWeekHistory: [
        { day: 'Mon', hours: 7.2 },
        { day: 'Tue', hours: 7.8 },
        { day: 'Wed', hours: 6.8 },
        { day: 'Thu', hours: 8.1 },
        { day: 'Fri', hours: 7.5 },
        { day: 'Sat', hours: 8.3 },
        { day: 'Sun', hours: 7.5 },
      ],

      routines: [
        { id: 'r-1', title: 'Open curtains & drink warm lemon water', period: 'morning', duration: '3 min', completed: true },
        { id: 'r-2', title: '5 slow nasal breaths by the window', period: 'morning', duration: '4 min', completed: true },
        { id: 'r-3', title: 'Choose 3 gentle priorities for today', period: 'morning', duration: '5 min', completed: true },
        { id: 'r-4', title: 'Dim overhead lights to warm amber lamps', period: 'evening', duration: '2 min', completed: false },
        { id: 'r-5', title: 'Herbal chamomile & release tomorrow’s worries', period: 'evening', duration: '10 min', completed: false },
        { id: 'r-6', title: 'Read 10 pages of fiction on paper', period: 'evening', duration: '15 min', completed: false },
      ],

      supplements: [
        {
          id: 's-1',
          name: 'Vitamin D3 + K2',
          dosage: '2000 IU',
          timing: 'With breakfast',
          taken: true,
          reminderEnabled: true,
          reminderTime: '08:30',
          frequency: 'daily',
        },
        {
          id: 's-2',
          name: 'Omega-3 Algae',
          dosage: '1000 mg',
          timing: 'Midday meal',
          taken: true,
          reminderEnabled: true,
          reminderTime: '13:00',
          frequency: 'daily',
        },
        {
          id: 's-3',
          name: 'Vitamin B12 Complex',
          dosage: '1500 mcg',
          timing: 'Twice a week',
          taken: false,
          reminderEnabled: true,
          reminderTime: '09:00',
          frequency: 'twice-weekly',
          weekDays: [1, 4],
        },
        {
          id: 's-4',
          name: 'Magnesium Glycinate',
          dosage: '300 mg',
          timing: 'Evening wind-down',
          taken: false,
          reminderEnabled: true,
          reminderTime: '21:30',
          frequency: 'daily',
        },
      ],

      exercises: [
        {
          id: 'ex-1',
          title: 'Morning Sun Salutations & Hip Mobility',
          type: 'Yoga & Mobility',
          durationMin: 20,
          intensity: 'Gentle',
          completed: true,
        },
        {
          id: 'ex-2',
          title: 'Core & Posture Strength Flow',
          type: 'Pilates',
          durationMin: 25,
          intensity: 'Moderate',
          completed: false,
        },
      ],
      exerciseGoalMin: 45,

      morningReminderEnabled: true,
      morningReminderTime: '07:30',
      notificationsGranted: false,
      backgroundPushConnected: false,

      goals: [
        {
          id: 'g-1',
          title: 'Launch Independent Design Studio',
          why: 'Craft calm digital tools that respect human attention.',
          category: 'work',
          progress: 68,
          targetSeason: 'Spring Equinox',
          linkedHabitIds: ['h-2'],
          suggestedAction: 'Polish case study narrative for 20 quiet minutes',
          milestones: [
            { id: 'm-1', title: 'Define signature visual language & specimen', completed: true },
            { id: 'm-2', title: 'Build interactive showcase prototype', completed: true },
            { id: 'm-3', title: 'Write 2 thoughtful essays on calm software', completed: false },
            { id: 'm-4', title: 'Welcome first two aligned studio partners', completed: false },
          ],
        },
        {
          id: 'g-2',
          title: 'Cultivate Steady Unhurried Vitality',
          why: 'Feel energized in the mornings and deeply rested at night.',
          category: 'fitness',
          progress: 82,
          targetSeason: 'Ongoing Rhythm',
          linkedHabitIds: ['h-1', 'h-3'],
          suggestedAction: 'Roll out mat for 15-min hip & spine mobility',
          milestones: [
            { id: 'm-5', title: 'Anchor 7:30 AM sunlit wake-up rhythm', completed: true },
            { id: 'm-6', title: '20 outdoor walks without podcasts', completed: true },
            { id: 'm-7', title: 'Complete 4 weeks of gentle strength + mobility', completed: true },
            { id: 'm-8', title: 'Host a weekend hike with close friends', completed: false },
          ],
        },
        {
          id: 'g-3',
          title: 'Hand-Build a Stoneware Tea Collection',
          why: 'Work with earth and hands away from glowing rectangles.',
          category: 'creative',
          progress: 38,
          targetSeason: 'Late Winter',
          linkedHabitIds: ['h-4'],
          suggestedAction: 'Sketch 3 chawan tea bowl silhouettes tonight',
          milestones: [
            { id: 'm-9', title: 'Source speckled stoneware clay & ash glaze', completed: true },
            { id: 'm-10', title: 'Throw first 4 balanced vessels on the wheel', completed: false },
            { id: 'm-11', title: 'Bisque fire & test matte sage glaze', completed: false },
          ],
        },
      ],

      visionPins: [
        {
          id: 'vp-avo-1',
          type: 'polaroid',
          title: 'Sunhat Avocado Morning',
          caption: 'Wavy straw hat, matcha paper & unhurried sunshine.',
          tag: 'Avocado Picnic',
          x: 34,
          y: 28,
          rotation: -2.4,
          tone: 'sage',
          artwork: 'none',
          imageUrl: '/themes/avocado/avo-sunhat.jpg',
        },
        {
          id: 'vp-avo-2',
          type: 'polaroid',
          title: 'Little Avo Besties',
          caption: 'Warm companionship, gentle kindness & rosy hearts.',
          tag: 'Gratitude',
          x: 318,
          y: 24,
          rotation: 1.9,
          tone: 'peach',
          artwork: 'none',
          imageUrl: '/themes/avocado/avo-besties.jpg',
        },
        {
          id: 'vp-avo-3',
          type: 'polaroid',
          title: 'Sparkling Avocado Zen',
          caption: 'Eyes closed, deep breath, golden calm all around.',
          tag: 'Inner Peace',
          x: 604,
          y: 32,
          rotation: -1.8,
          tone: 'sage',
          artwork: 'none',
          imageUrl: '/themes/avocado/avo-zen.jpg',
        },
        {
          id: 'vp-avo-4',
          type: 'polaroid',
          title: 'Gingham & Sage Butterflies',
          caption: 'Cookie breaks, white blossoms & pastel picnic afternoons.',
          tag: 'Joyful Rhythm',
          x: 165,
          y: 292,
          rotation: 1.6,
          tone: 'amber',
          artwork: 'none',
          imageUrl: '/themes/avocado/avo-gingham-stickers.jpg',
        },
        {
          id: 'vp-2',
          type: 'sticky',
          title: 'Avocado Philosophy',
          caption: '“Nourish your core first. Leave 20% of every day unscheduled & sweet.”',
          tag: 'Gentle Note',
          x: 478,
          y: 306,
          rotation: -1.5,
          tone: 'sage',
          artwork: 'none',
        },
      ],

      books: [
        {
          id: 'bk-1',
          title: 'Braiding Sweetgrass',
          author: 'Robin Wall Kimmerer',
          totalPages: 390,
          currentPage: 214,
          finished: false,
          spineColor: 'forest',
          quotes: [
            {
              id: 'q-1',
              page: 123,
              text: 'As we work to heal the earth, the earth heals us.',
            },
            {
              id: 'q-2',
              page: 189,
              text: 'Paying attention is a form of reciprocity with the living world.',
            },
          ],
        },
        {
          id: 'bk-2',
          title: 'The Creative Act',
          author: 'Rick Rubin',
          totalPages: 406,
          currentPage: 148,
          finished: false,
          spineColor: 'ochre',
          quotes: [
            {
              id: 'q-3',
              page: 74,
              text: 'Look for what you notice but no one else sees.',
            },
          ],
        },
        {
          id: 'bk-3',
          title: 'Klara and the Sun',
          author: 'Kazuo Ishiguro',
          totalPages: 303,
          currentPage: 92,
          finished: false,
          spineColor: 'terracotta',
          quotes: [
            {
              id: 'q-4',
              page: 41,
              text: 'The Sun always finds a way to reach those who need his nourishment.',
            },
          ],
        },
        {
          id: 'bk-4',
          title: 'Wintering',
          author: 'Katherine May',
          totalPages: 256,
          currentPage: 256,
          finished: true,
          spineColor: 'navy',
          quotes: [
            {
              id: 'q-5',
              page: 14,
              text: 'Plants and animals don’t fight the winter; they prepare and rest deeply inside it.',
            },
          ],
        },
        {
          id: 'bk-5',
          title: 'In Praise of Shadows',
          author: 'Jun’ichirō Tanizaki',
          totalPages: 73,
          currentPage: 73,
          finished: true,
          spineColor: 'espresso',
          quotes: [
            {
              id: 'q-6',
              page: 29,
              text: 'We find beauty in the soft patterns of shadows, the gentle light and stillness.',
            },
          ],
        },
        {
          id: 'bk-6',
          title: 'The Sound of a Wild Snail Eating',
          author: 'Elisabeth Tova Bailey',
          totalPages: 208,
          currentPage: 208,
          finished: true,
          spineColor: 'sage',
          quotes: [
            {
              id: 'q-7',
              page: 112,
              text: 'Its slow, steady pace gradually reset my own sense of hurry.',
            },
          ],
        },
      ],

      journalReflection:
        'Grateful for unhurried morning light and how calm the afternoon feels when I focus on just three essential things.',
      journalCover: EMPTY_USER_DATA.journalCover,
      journalEntries: [],

      budgetPulse: {
        monthlyGentleCap: 45000,
        spentSoFar: 28050,
        joyAllocation: '₹3,500 set aside for stoneware glazing & books',
      },

      monthlyIncome: 85000,
      monthlySavingsGoal: 25000,
      weeklySavingsGoal: 6250,
      noSpendTarget: 15,
      noSpendDays: [2, 3, 6, 8, 9, 11, 14, 15, 17, 20, 21, 23, 25],

      investments: [
        {
          id: 'inv-1',
          name: 'Nifty 50 Index Fund (SIP)',
          assetClass: 'ETF / Index',
          balance: 345000,
          monthlyContribution: 10000,
          returnPercent: 13.4,
        },
        {
          id: 'inv-2',
          name: 'Calm Emergency FD & Liquid Reserve',
          assetClass: 'High-Yield Cash',
          balance: 210000,
          monthlyContribution: 5000,
          returnPercent: 7.2,
        },
        {
          id: 'inv-3',
          name: 'PPF & Retirement Sanctuary',
          assetClass: 'Retirement',
          balance: 480000,
          monthlyContribution: 7500,
          returnPercent: 7.9,
        },
        {
          id: 'inv-4',
          name: 'Sovereign Gold Bonds (SGB)',
          assetClass: 'Gold / Bonds',
          balance: 125000,
          monthlyContribution: 2500,
          returnPercent: 11.2,
        },
      ],

      moneyTransactions: [
        {
          id: 'mtx-1',
          title: 'Primary Monthly Salary',
          amount: 72000,
          type: 'income',
          category: 'salary',
          dateLabel: 'Dec 1',
          weekIndex: 1,
          note: 'Monthly base income',
        },
        {
          id: 'mtx-2',
          title: 'Freelance Design Project',
          amount: 13000,
          type: 'income',
          category: 'freelance',
          dateLabel: 'Dec 14',
          weekIndex: 2,
          note: 'Editorial illustration piece',
        },
        {
          id: 'mtx-3',
          title: 'Home Rent, Wi-Fi & Electricity',
          amount: 18500,
          type: 'expense',
          category: 'essentials',
          dateLabel: 'Dec 2',
          weekIndex: 1,
        },
        {
          id: 'mtx-4',
          title: 'Fresh Market, Fruits & Groceries',
          amount: 5400,
          type: 'expense',
          category: 'groceries',
          dateLabel: 'Dec 10',
          weekIndex: 2,
        },
        {
          id: 'mtx-5',
          title: 'Week 1 Calm Buffer Savings',
          amount: 6500,
          type: 'savings',
          category: 'portfolio',
          dateLabel: 'Dec 7',
          weekIndex: 1,
        },
        {
          id: 'mtx-6',
          title: 'Mid-Month Savings Transfer',
          amount: 7000,
          type: 'savings',
          category: 'portfolio',
          dateLabel: 'Dec 15',
          weekIndex: 2,
        },
        {
          id: 'mtx-7',
          title: 'Nifty 50 & PPF Monthly SIP',
          amount: 17500,
          type: 'investment',
          category: 'portfolio',
          dateLabel: 'Dec 16',
          weekIndex: 3,
        },
        {
          id: 'mtx-8',
          title: 'Books, Pottery Clay & Matcha',
          amount: 1950,
          type: 'expense',
          category: 'craft',
          dateLabel: 'Dec 19',
          weekIndex: 3,
        },
        {
          id: 'mtx-9',
          title: 'Yoga Studio & Supplements',
          amount: 2200,
          type: 'expense',
          category: 'wellness',
          dateLabel: 'Dec 22',
          weekIndex: 4,
        },
        {
          id: 'mtx-10',
          title: 'This Week’s Mindful Savings',
          amount: 6800,
          type: 'savings',
          category: 'portfolio',
          dateLabel: 'Dec 26',
          weekIndex: 4,
          note: 'Boosted by No-Spend days!',
        },
      ],

      focusTaskId: 't-1',
      focusSessionsCompleted: 2,
      cloudModalOpen: false,
      cloudUserId: null,
      cloudUserEmail: null,
      cloudSyncStatus: 'offline',
      cloudLastSyncedAt: null,
      xpFlights: [],
      toasts: [],

      setRoute: (route) => set({ activeRoute: route }),
      setGoalsSubTab: (goalsSubTab) => set({ goalsSubTab }),
      setUserName: (userName) => set({ userName }),
      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((task) => (task.id === id ? { ...task, ...patch } : task)),
        })),
      updateHabit: (id, patch) =>
        set((s) => ({
          habits: s.habits.map((habit) => (habit.id === id ? { ...habit, ...patch } : habit)),
        })),
      updateRoutine: (id, patch) =>
        set((s) => ({
          routines: s.routines.map((routine) =>
            routine.id === id ? { ...routine, ...patch } : routine
          ),
        })),
      resetAccountData: () =>
        set((state) => ({
          ...state,
          ...EMPTY_USER_DATA,
          lastDailyLogDate: getLocalDateKey(),
          waterGoalMl: 2250,
          stepsGoal: 8500,
          sleepGoalHours: 8,
          exerciseGoalMin: 45,
          morningReminderTime: '07:30',
          notificationsGranted: false,
          backgroundPushConnected: false,
          theme: 'capybara',
          wallpaperId: 'capy-heart-gingham',
          wallpaperOpacity: 44,
          cornerStickersEnabled: true,
          themeStudioOpen: false,
          highContrast: false,
          soundEnabled: true,
          activeRoute: 'today',
          goalsSubTab: 'goals',
          companionOpen: false,
          commandOpen: false,
          cloudModalOpen: false,
          cloudUserId: null,
          cloudUserEmail: null,
          cloudSyncStatus: 'offline',
          cloudLastSyncedAt: null,
          xpFlights: [],
          toasts: [],
        })),
      rolloverDailyLogs: () => {
        const state = get();
        const today = getLocalDateKey();
        if (state.lastDailyLogDate === today) return;

        const todayOrdinal = getDateOrdinal(today);
        const lastOrdinal = getDateOrdinal(state.lastDailyLogDate);
        const elapsed = Number.isFinite(lastOrdinal)
          ? Math.max(1, todayOrdinal - lastOrdinal)
          : 1;
        const daysToShift = Math.min(elapsed, 7);
        set((current) => ({
          lastDailyLogDate: today,
          todayIntention: '',
          tasks: current.tasks.map((task) => ({ ...task, completed: false })),
          habits: current.habits.map((habit) => {
            const history = [
              ...Array(Math.max(0, 7 - habit.weekHistory.length)).fill(false),
              ...habit.weekHistory,
            ].slice(-7);
            return {
              ...habit,
              completedToday: false,
              weekHistory: [
                ...history.slice(daysToShift),
                ...Array(daysToShift).fill(false),
              ].slice(-7),
            };
          }),
          events: current.events.map((event) => ({
            ...event,
            dayOffset: event.dayOffset - elapsed,
          })),
          waterMl: 0,
          mood: null,
          energyLevel: null,
          stepsToday: 0,
          exercises: current.exercises.map((exercise) => ({ ...exercise, completed: false })),
          routines: current.routines.map((routine) => ({ ...routine, completed: false })),
          supplements: current.supplements.map((supplement) => ({ ...supplement, taken: false })),
          focusSessionsCompleted: 0,
        }));
      },
      setTheme: (theme) => {
        const def = THEME_REGISTRY[theme];
        const defaultWp = def.wallpapers[0]?.id ?? 'none';
        soundscape.playChime('complete', get().soundEnabled);
        set({
          theme,
          wallpaperId: defaultWp,
        });
        get().pushToast({
          title: `Theme switched to ${def.name}`,
          subtitle: def.badge,
          tone: 'sage',
        });
      },
      toggleTheme: () => {
        const order: ThemeId[] = ['capybara', 'avocado', 'linen', 'dusk'];
        const curr = get().theme;
        const next = order[(order.indexOf(curr) + 1) % order.length];
        get().setTheme(next);
      },
      setWallpaperId: (wallpaperId) => set({ wallpaperId }),
      setWallpaperOpacity: (wallpaperOpacity) => set({ wallpaperOpacity }),
      setCornerStickersEnabled: (cornerStickersEnabled) => set({ cornerStickersEnabled }),
      setThemeStudioOpen: (themeStudioOpen) => set({ themeStudioOpen }),
      loadAvocadoVisionPack: () => {
        set({
          visionPins: [
            {
              id: `vp-avo-1-${Date.now()}`,
              type: 'polaroid',
              title: 'Sunhat Avocado Morning',
              caption: 'Wavy straw hat, matcha paper & unhurried sunshine.',
              tag: 'Avocado Picnic',
              x: 34,
              y: 28,
              rotation: -2.4,
              tone: 'sage',
              artwork: 'none',
              imageUrl: '/themes/avocado/avo-sunhat.jpg',
            },
            {
              id: `vp-avo-2-${Date.now()}`,
              type: 'polaroid',
              title: 'Little Avo Besties',
              caption: 'Warm companionship, gentle kindness & rosy hearts.',
              tag: 'Gratitude',
              x: 318,
              y: 24,
              rotation: 1.9,
              tone: 'peach',
              artwork: 'none',
              imageUrl: '/themes/avocado/avo-besties.jpg',
            },
            {
              id: `vp-avo-3-${Date.now()}`,
              type: 'polaroid',
              title: 'Sparkling Avocado Zen',
              caption: 'Eyes closed, deep breath, golden calm all around.',
              tag: 'Inner Peace',
              x: 604,
              y: 32,
              rotation: -1.8,
              tone: 'sage',
              artwork: 'none',
              imageUrl: '/themes/avocado/avo-zen.jpg',
            },
            {
              id: `vp-avo-4-${Date.now()}`,
              type: 'polaroid',
              title: 'Cookie & Lily Picnic',
              caption: 'Sweet cookie breaks, white bouquet & gingham charm.',
              tag: 'Picnic Joy',
              x: 155,
              y: 288,
              rotation: 1.5,
              tone: 'amber',
              artwork: 'none',
              imageUrl: '/themes/avocado/avo-picnic-plaid.jpg',
            },
            {
              id: `vp-avo-5-${Date.now()}`,
              type: 'polaroid',
              title: 'Sage Butterflies & Blossoms',
              caption: 'Die-cut botanical stickers on pastel green plaid.',
              tag: 'Botanical',
              x: 465,
              y: 292,
              rotation: -1.6,
              tone: 'sage',
              artwork: 'none',
              imageUrl: '/themes/avocado/avo-butterfly-collage.jpg',
            },
          ],
        });
        soundscape.playChime('bloom', get().soundEnabled);
        get().pushToast({
          title: 'Avocado stars gathered!',
          subtitle: 'A little constellation of gentle wishes is ready to explore.',
          tone: 'sage',
        });
      },
      loadCapybaraVisionPack: () => {
        set({
          visionPins: [
            {
              id: `vp-capy-1-${Date.now()}`,
              type: 'polaroid',
              title: 'Waving Hi~ Capybaras',
              caption: 'Soft warm latte frames, rosy cheeks & friendly energy.',
              tag: 'Capybara Latte',
              x: 34,
              y: 26,
              rotation: -2.2,
              tone: 'amber',
              artwork: 'none',
              imageUrl: '/themes/capybara/capy-frames-hi.jpg',
            },
            {
              id: `vp-capy-2-${Date.now()}`,
              type: 'polaroid',
              title: 'Yuzu Tangerine Stack',
              caption: 'Four unbothered capybaras balancing little oranges together.',
              tag: 'Zen Balance',
              x: 318,
              y: 24,
              rotation: 1.8,
              tone: 'peach',
              artwork: 'none',
              imageUrl: '/themes/capybara/capy-stack-tangerine.jpg',
            },
            {
              id: `vp-capy-3-${Date.now()}`,
              type: 'polaroid',
              title: 'Golden Brown Scrapbook',
              caption: 'Boba tea, warm croissants, coffee candles & cozy afternoons.',
              tag: 'Cozy Mood',
              x: 604,
              y: 30,
              rotation: -1.6,
              tone: 'amber',
              artwork: 'none',
              imageUrl: '/themes/capybara/capy-scrapbook-collage.jpg',
            },
            {
              id: `vp-capy-4-${Date.now()}`,
              type: 'polaroid',
              title: 'Peeking Under Cocoa Stars',
              caption: 'Gentle curiosity and warm milk-tea skies.',
              tag: 'Sweet Rest',
              x: 162,
              y: 288,
              rotation: 1.5,
              tone: 'sage',
              artwork: 'none',
              imageUrl: '/themes/capybara/capy-peeking-stars.jpg',
            },
            {
              id: `vp-capy-5-${Date.now()}`,
              type: 'sticky',
              title: 'Capybara Wisdom',
              caption: '“Sit warmly in the hot spring, balance an orange on your head, and let hurry float past.”',
              tag: 'Unbothered',
              x: 472,
              y: 302,
              rotation: -1.4,
              tone: 'amber',
              artwork: 'none',
            },
          ],
        });
        soundscape.playChime('bloom', get().soundEnabled);
        get().pushToast({
          title: 'Capybara stars gathered!',
          subtitle: 'A cozy little constellation is ready to explore.',
          tone: 'amber',
        });
      },
      setHighContrast: (enabled) => set({ highContrast: enabled }),
      setSoundEnabled: (enabled) => {
        if (!enabled) soundscape.stopAmbient();
        set({ soundEnabled: enabled });
      },
      setCompanionOpen: (open) => set({ companionOpen: open }),
      setCommandOpen: (open) => set({ commandOpen: open }),
      setCloudModalOpen: (cloudModalOpen) => set({ cloudModalOpen }),
      setCloudAuthState: (patch) => set((s) => ({ ...s, ...patch })),
      setTodayIntention: (text) => set({ todayIntention: text }),
      setJournalReflection: (text) => set({ journalReflection: text }),
      updateJournalCover: (patch) =>
        set((s) => ({ journalCover: { ...s.journalCover, ...patch } })),
      addCoverSticker: (sticker) => {
        const id = `cover-sticker-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((s) => ({
          journalCover: {
            ...s.journalCover,
            stickers: [...s.journalCover.stickers, { ...sticker, id }],
          },
        }));
        return id;
      },
      updateCoverSticker: (id, patch) =>
        set((s) => ({
          journalCover: {
            ...s.journalCover,
            stickers: s.journalCover.stickers.map((sticker) =>
              sticker.id === id ? { ...sticker, ...patch } : sticker
            ),
          },
        })),
      removeCoverSticker: (id) =>
        set((s) => ({
          journalCover: {
            ...s.journalCover,
            stickers: s.journalCover.stickers.filter((sticker) => sticker.id !== id),
          },
        })),
      addJournalEntry: (dateISO) => {
        const now = new Date();
        const localDate = [
          now.getFullYear(),
          String(now.getMonth() + 1).padStart(2, '0'),
          String(now.getDate()).padStart(2, '0'),
        ].join('-');
        const id = `journal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const entry: JournalEntryPage = {
          id,
          dateISO: dateISO ?? localDate,
          timeLabel: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
          title: '',
          content: '',
          moodTag: '',
          quoteFrameSrc: 'minimal',
          featuredQuote: '',
          paperBgId: 'cream-ruled',
          fontStyle: 'serif',
          inkColor: '#2C221E',
          stickers: [],
        };
        set((s) => ({ journalEntries: [...s.journalEntries, entry] }));
        return id;
      },
      updateJournalEntry: (id, patch) =>
        set((s) => ({
          journalEntries: s.journalEntries.map((entry) =>
            entry.id === id ? { ...entry, ...patch } : entry
          ),
        })),
      deleteJournalEntry: (id) =>
        set((s) => ({ journalEntries: s.journalEntries.filter((entry) => entry.id !== id) })),
      addEntrySticker: (entryId, sticker) => {
        const id = `entry-sticker-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((s) => ({
          journalEntries: s.journalEntries.map((entry) =>
            entry.id === entryId
              ? { ...entry, stickers: [...entry.stickers, { ...sticker, id }] }
              : entry
          ),
        }));
        return id;
      },
      updateEntrySticker: (entryId, stickerId, patch) =>
        set((s) => ({
          journalEntries: s.journalEntries.map((entry) =>
            entry.id === entryId
              ? {
                  ...entry,
                  stickers: entry.stickers.map((sticker) =>
                    sticker.id === stickerId ? { ...sticker, ...patch } : sticker
                  ),
                }
              : entry
          ),
        })),
      removeEntrySticker: (entryId, stickerId) =>
        set((s) => ({
          journalEntries: s.journalEntries.map((entry) =>
            entry.id === entryId
              ? { ...entry, stickers: entry.stickers.filter((sticker) => sticker.id !== stickerId) }
              : entry
          ),
        })),

      awardXp: (amount, _origin, message) => {
        set((state) => ({ xp: state.xp + amount }));

        if (message) {
          get().pushToast({
            title: message,
            tone: 'sage',
          });
        }
      },

      removeXpFlight: (id) =>
        set((state) => ({
          xpFlights: state.xpFlights.filter((f) => f.id !== id),
        })),

      pushToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((state) => ({
          toasts: [...state.toasts.slice(-2), { ...toast, id }],
        }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 3800);
      },

      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      toggleTask: (id, origin) => {
        const state = get();
        const target = state.tasks.find((t) => t.id === id);
        if (!target) return;

        const completing = !target.completed;
        const today = getLocalDateKey();
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  completed: completing,
                  completedDates: completing
                    ? Array.from(new Set([...(t.completedDates ?? []), today]))
                    : (t.completedDates ?? []).filter((date) => date !== today),
                }
              : t
          ),
          goals: target.linkedGoalId
            ? s.goals.map((g) =>
                g.id === target.linkedGoalId
                  ? {
                      ...g,
                      progress: Math.max(0, Math.min(100, g.progress + (completing ? 5 : -5))),
                    }
                  : g
              )
            : s.goals,
        }));

        if (completing) {
          soundscape.playChime('complete', state.soundEnabled);
          triggerBotanicalConfetti(origin);
          get().awardXp(target.xp, origin, 'Gentle win celebrated');
        }
      },

      addTask: (task) => {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const today = `${yyyy}-${mm}-${dd}`;
        const newTask: BloomTask = {
          ...task,
          id: `t-${Date.now()}`,
          dueDate: task.dueDate ?? today,
          createdAt: task.createdAt || today,
          completed: false,
          completedDates: task.completedDates ?? [],
          xp: task.essential ? 35 : 20,
        };
        set((s) => ({ tasks: [newTask, ...s.tasks] }));
        get().pushToast({
          title: newTask.dueDate === today ? 'Added to today’s garden' : 'Added to your selected day',
          subtitle: newTask.reminderEnabled && newTask.reminderTime
            ? `${newTask.title} · Reminder at ${newTask.reminderTime}`
            : newTask.title,
          tone: 'sage',
        });
      },

      updateTaskReminder: (id, patch) => {
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        }));
        soundscape.playChime('complete', get().soundEnabled);
        get().pushToast({
          title: patch.reminderEnabled
            ? `Task reminder set for ${patch.reminderTime ?? 'today'}`
            : 'Task reminder turned off',
          subtitle: 'Synced with background notifications',
          tone: 'sage',
        });
      },

      setTaskUnfinishedReason: (id, reason) => {
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, unfinishedReason: reason.trim() || undefined } : t
          ),
        }));
        soundscape.playChime('complete', get().soundEnabled);
        get().pushToast({
          title: 'Reflection gently recorded',
          subtitle: 'Tomorrow begins fresh and guilt-free.',
          tone: 'peach',
        });
      },

      deleteTask: (id) =>
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      toggleHabit: (id, origin) => {
        const state = get();
        const habit = state.habits.find((h) => h.id === id);
        if (!habit) return;
        const completing = !habit.completedToday;
        const todayDayNum = new Date().getDate();
        const monthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;

        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== id) return h;
            const updatedWeek = [...h.weekHistory];
            updatedWeek[updatedWeek.length - 1] = completing;
            const existingDays =
              !h.monthKey || h.monthKey === monthKey ? h.monthlyCompletedDays ?? [] : [];
            const nextMonthDays = completing
              ? Array.from(new Set([...existingDays, todayDayNum])).sort((a, b) => a - b)
              : existingDays.filter((d) => d !== todayDayNum);
            return {
              ...h,
              completedToday: completing,
              weekHistory: updatedWeek,
              monthlyCompletedDays: nextMonthDays,
              monthKey,
            };
          }),
          // Automatically nourish linked Goal progress!
          goals: habit.linkedGoalId
            ? s.goals.map((g) =>
                g.id === habit.linkedGoalId
                  ? {
                      ...g,
                      progress: Math.max(0, Math.min(100, g.progress + (completing ? 4 : -4))),
                    }
                  : g
              )
            : s.goals,
        }));

        if (completing) {
          soundscape.playChime('complete', state.soundEnabled);
          triggerBotanicalConfetti(origin);
          get().awardXp(25, origin, `Ritual tended: ${habit.title}`);
        }
      },

      toggleHabitMonthDay: (id, dayNum, origin) => {
        const state = get();
        const habit = state.habits.find((h) => h.id === id);
        if (!habit) return;
        const todayDayNum = new Date().getDate();
        const now = new Date();
        const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()) {
          return;
        }
        const existing =
          !habit.monthKey || habit.monthKey === monthKey ? habit.monthlyCompletedDays ?? [] : [];
        const completing = !existing.includes(dayNum);

        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== id) return h;
            const currDays =
              !h.monthKey || h.monthKey === monthKey ? h.monthlyCompletedDays ?? [] : [];
            const nextDays = completing
              ? Array.from(new Set([...currDays, dayNum])).sort((a, b) => a - b)
              : currDays.filter((d) => d !== dayNum);
            const isToday = dayNum === todayDayNum;
            const nextWeek = [...h.weekHistory];
            if (isToday) {
              nextWeek[nextWeek.length - 1] = completing;
            }
            return {
              ...h,
              monthlyCompletedDays: nextDays,
              monthKey,
              completedToday: isToday ? completing : h.completedToday,
              weekHistory: nextWeek,
            };
          }),
        }));

        if (completing) {
          soundscape.playChime('complete', state.soundEnabled);
          get().awardXp(15, origin, `Day ${dayNum} tended for ${habit.title}`);
        }
      },

      addHabit: ({ title, category, cue, linkedGoalId }) => {
        const newHabit: BloomHabit = {
          id: `h-${Date.now()}`,
          title: title.trim(),
          category,
          completedToday: false,
          weekHistory: [false, false, false, false, false, false, false],
          monthlyCompletedDays: [],
          monthKey: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
          cue: cue?.trim() || 'Daily gentle rhythm',
          linkedGoalId: linkedGoalId || undefined,
        };
        set((s) => ({ habits: [...s.habits, newHabit] }));
        soundscape.playChime('complete', get().soundEnabled);
        get().pushToast({
          title: 'New Daily Root planted',
          subtitle: newHabit.title,
          tone: 'sage',
        });
      },

      deleteHabit: (id) => {
        set((s) => ({ habits: s.habits.filter((h) => h.id !== id) }));
        get().pushToast({
          title: 'Daily Root released',
          subtitle: 'Making space for what truly nourishes you',
          tone: 'amber',
        });
      },

      moveEvent: (id, dayOffset, startHour) => {
        const snappedHour = Math.max(0, Math.min(23.5, Math.round(startHour * 2) / 2));
        set((s) => ({
          events: s.events.map((ev) =>
            ev.id === id ? { ...ev, dayOffset, startHour: snappedHour } : ev
          ),
        }));
        get().pushToast({
          title: 'Schedule gently shifted',
          subtitle: 'Magnetically snapped into your 24h rhythm',
          tone: 'amber',
        });
      },
      updateEvent: (id, patch) =>
        set((s) => ({
          events: s.events.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)),
        })),
      addEvent: (event) => {
        const newEv: CalendarEventItem = {
          ...event,
          id: `ev-${Date.now()}`,
        };
        set((s) => ({ events: [...s.events, newEv] }));
        get().pushToast({
          title: 'Time block planted',
          subtitle: newEv.title,
          tone: 'sage',
        });
      },

      deleteEvent: (id) =>
        set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      addWater: (ml, origin) => {
        const state = get();
        const next = Math.max(0, Math.min(20000, state.waterMl + ml));
        set({ waterMl: next });
        if (ml > 0) {
          soundscape.playChime('water', state.soundEnabled);
          get().awardXp(10, origin, 'Hydration replenished');
        }
      },

      setWaterGoal: (ml) => {
        if (!Number.isFinite(ml)) return;
        set({ waterGoalMl: Math.max(250, Math.min(10000, Math.round(ml))) });
      },

      setMood: (mood) => {
        set({ mood });
        get().pushToast({
          title: `Feeling ${mood} today`,
          subtitle: 'Thank you for checking in with yourself.',
          tone: 'peach',
        });
      },

      setEnergyLevel: (level) => set({ energyLevel: level }),

      toggleRoutine: (id, origin) => {
        const state = get();
        const step = state.routines.find((r) => r.id === id);
        if (!step) return;
        const completing = !step.completed;
        set((s) => ({
          routines: s.routines.map((r) => (r.id === id ? { ...r, completed: completing } : r)),
        }));
        if (completing) {
          soundscape.playChime('complete', state.soundEnabled);
          get().awardXp(15, origin, 'Nurturing ritual complete');
        }
      },
      addRoutine: (step) =>
        set((s) => ({
          routines: [...s.routines, { ...step, id: `r-${Date.now()}`, completed: false }],
        })),
      deleteRoutine: (id) =>
        set((s) => ({ routines: s.routines.filter((step) => step.id !== id) })),

      toggleSupplement: (id, origin) => {
        const state = get();
        const item = state.supplements.find((s) => s.id === id);
        if (!item) return;
        const taking = !item.taken;
        set((s) => ({
          supplements: s.supplements.map((sup) =>
            sup.id === id ? { ...sup, taken: taking } : sup
          ),
        }));
        if (taking) {
          soundscape.playChime('water', state.soundEnabled);
          get().awardXp(10, origin, `${item.name} logged`);
        }
      },

      addSupplement: (item) => {
        const newSup: SupplementItem = {
          ...item,
          id: `s-${Date.now()}`,
          taken: false,
        };
        set((s) => ({ supplements: [...s.supplements, newSup] }));
        soundscape.playChime('complete', get().soundEnabled);
        get().pushToast({
          title: 'Medicine / Supplement added',
          subtitle: newSup.reminderEnabled
            ? `${newSup.name} · Reminder at ${newSup.reminderTime}`
            : newSup.name,
          tone: 'sage',
        });
      },

      updateSupplementReminder: (id, patch) => {
        set((s) => ({
          supplements: s.supplements.map((sup) =>
            sup.id === id ? { ...sup, ...patch } : sup
          ),
        }));
        soundscape.playChime('complete', get().soundEnabled);
        get().pushToast({
          title: 'Medication reminder updated',
          subtitle: 'Synced to background notification schedule',
          tone: 'sage',
        });
      },

      deleteSupplement: (id) =>
        set((s) => ({
          supplements: s.supplements.filter((sup) => sup.id !== id),
        })),

      addExercise: (ex) => {
        const newEx: ExerciseItem = {
          ...ex,
          id: `ex-${Date.now()}`,
          completed: false,
        };
        set((s) => ({ exercises: [newEx, ...s.exercises] }));
        soundscape.playChime('complete', get().soundEnabled);
        get().pushToast({
          title: 'Exercise added to Movement Studio',
          subtitle: `${newEx.title} (${newEx.durationMin}m)`,
          tone: 'sage',
        });
      },

      toggleExercise: (id, origin) => {
        const state = get();
        const target = state.exercises.find((e) => e.id === id);
        if (!target) return;
        const completing = !target.completed;
        set((s) => ({
          exercises: s.exercises.map((e) =>
            e.id === id ? { ...e, completed: completing } : e
          ),
        }));
        if (completing) {
          soundscape.playChime('bloom', state.soundEnabled);
          triggerBotanicalConfetti(origin);
          get().awardXp(30, origin, `${target.title} completed!`);
        }
      },

      deleteExercise: (id) =>
        set((s) => ({
          exercises: s.exercises.filter((e) => e.id !== id),
        })),
      updateExercise: (id, patch) =>
        set((s) => ({
          exercises: s.exercises.map((exercise) =>
            exercise.id === id ? { ...exercise, ...patch } : exercise
          ),
        })),

      updateMorningReminder: (patch) => {
        set((s) => ({
          morningReminderEnabled: patch.enabled ?? s.morningReminderEnabled,
          morningReminderTime: patch.time ?? s.morningReminderTime,
        }));
        get().pushToast({
          title: 'Daily Morning Check-In updated',
          subtitle: `Reminds you to add tasks & log sleep`,
          tone: 'sage',
        });
      },

      setNotificationStatus: (granted, backgroundConnected) =>
        set({
          notificationsGranted: granted,
          backgroundPushConnected: backgroundConnected,
        }),

      addSteps: (steps) =>
        set((s) => ({ stepsToday: Math.max(0, s.stepsToday + steps) })),

      updateSleep: (patch) =>
        set((state) => {
          const nextBedtime = patch.sleepBedtime ?? state.sleepBedtime;
          const nextWakeTime = patch.sleepWakeTime ?? state.sleepWakeTime;
          const hasTimeChange = 'sleepBedtime' in patch || 'sleepWakeTime' in patch;
          const calculatedHours = hasTimeChange
            ? calculateSleepHours(nextBedtime, nextWakeTime)
            : null;
          return {
            ...patch,
            ...(calculatedHours !== null ? { sleepHours: calculatedHours } : {}),
          };
        }),

      logTonightSleep: (origin) => {
        const state = get();
        const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const currentDayIndex = (new Date().getDay() + 6) % 7;
        const updatedHistory = Array.from({ length: 7 }, (_, index) => ({
          day: weekdayLabels[index],
          hours: state.sleepWeekHistory[index]?.hours ?? 0,
          logged: state.sleepWeekHistory[index]?.logged ?? (state.sleepWeekHistory[index]?.hours ?? 0) > 0,
        }));
        updatedHistory[currentDayIndex] = {
          day: weekdayLabels[currentDayIndex],
          hours: state.sleepHours,
          logged: true,
        };
        set({ sleepWeekHistory: updatedHistory });
        soundscape.playChime('bloom', state.soundEnabled);
        get().awardXp(20, origin, `${state.sleepHours}h restful sleep logged`);
      },

      addBook: ({ title, author, totalPages, currentPage, finished, spineColor, initialQuote }) => {
        const safeTotal = Math.max(1, totalPages);
        const safeCurrent = finished ? safeTotal : Math.max(0, Math.min(safeTotal, currentPage));
        const newBook: LibraryBook = {
          id: `bk-${Date.now()}`,
          title: title.trim(),
          author: author.trim() || 'Unknown Author',
          totalPages: safeTotal,
          currentPage: safeCurrent,
          finished,
          spineColor,
          quotes: initialQuote?.trim()
            ? [{ id: `q-${Date.now()}`, text: initialQuote.trim() }]
            : [],
        };
        set((s) => ({ books: [newBook, ...s.books] }));
        soundscape.playChime('complete', get().soundEnabled);
        get().awardXp(20, undefined, `Placed “${newBook.title}” on your wooden shelf`);
      },

      updateBook: (id, patch) => {
        const prev = get().books.find((b) => b.id === id);
        set((s) => ({
          books: s.books.map((b) => {
            if (b.id !== id) return b;
            const next = { ...b, ...patch };
            next.totalPages = Math.max(1, next.totalPages);
            if (patch.finished === true) {
              next.currentPage = next.totalPages;
            } else if (patch.currentPage !== undefined) {
              next.currentPage = Math.max(0, Math.min(next.totalPages, patch.currentPage));
              if (next.currentPage >= next.totalPages) {
                next.finished = true;
              }
            }
            return next;
          }),
        }));
        if (prev && !prev.finished && patch.finished === true) {
          soundscape.playChime('bloom', get().soundEnabled);
          triggerBotanicalConfetti();
          get().awardXp(45, undefined, `Finished reading “${prev.title}”! Moved to Finished Shelf`);
        }
      },

      deleteBook: (id) =>
        set((s) => ({ books: s.books.filter((b) => b.id !== id) })),

      addBookQuote: (bookId, quote) => {
        if (!quote.text.trim()) return;
        set((s) => ({
          books: s.books.map((b) =>
            b.id === bookId
              ? {
                  ...b,
                  quotes: [
                    ...b.quotes,
                    {
                      id: `q-${Date.now()}`,
                      text: quote.text.trim(),
                      page: quote.page,
                    },
                  ],
                }
              : b
          ),
        }));
        soundscape.playChime('complete', get().soundEnabled);
        get().pushToast({
          title: 'Line cherished inside book',
          subtitle: `“${quote.text.trim().slice(0, 46)}…”`,
          tone: 'amber',
        });
      },

      updateBookQuote: (bookId, quoteId, text, page) =>
        set((s) => ({
          books: s.books.map((b) =>
            b.id === bookId
              ? {
                  ...b,
                  quotes: b.quotes.map((q) =>
                    q.id === quoteId ? { ...q, text: text.trim(), page } : q
                  ),
                }
              : b
          ),
        })),

      deleteBookQuote: (bookId, quoteId) =>
        set((s) => ({
          books: s.books.map((b) =>
            b.id === bookId
              ? { ...b, quotes: b.quotes.filter((q) => q.id !== quoteId) }
              : b
          ),
        })),

      setFocusTask: (taskId) => set({ focusTaskId: taskId }),

      completeFocusSession: (minutes) => {
        const state = get();
        soundscape.playChime('bloom', state.soundEnabled);
        triggerBotanicalConfetti();
        set((s) => ({ focusSessionsCompleted: s.focusSessionsCompleted + 1 }));
        get().awardXp(50, undefined, `${minutes}m deep focus bloomed`);
      },

      toggleGoalMilestone: (goalId, milestoneId, origin) => {
        const state = get();
        const goal = state.goals.find((g) => g.id === goalId);
        if (!goal) return;
        const ms = goal.milestones.find((m) => m.id === milestoneId);
        if (!ms) return;
        const completing = !ms.completed;

        set((s) => ({
          goals: s.goals.map((g) => {
            if (g.id !== goalId) return g;
            const nextMilestones = g.milestones.map((m) =>
              m.id === milestoneId ? { ...m, completed: completing } : m
            );
            const doneCount = nextMilestones.filter((m) => m.completed).length;
            const computedProgress = Math.round((doneCount / nextMilestones.length) * 100);
            return {
              ...g,
              milestones: nextMilestones,
              progress: Math.max(computedProgress, completing ? Math.min(100, g.progress + 12) : Math.max(10, g.progress - 12)),
            };
          }),
        }));

        if (completing) {
          soundscape.playChime('bloom', state.soundEnabled);
          triggerBotanicalConfetti(origin);
          get().awardXp(45, origin, 'Goal milestone sprouted new leaves');
        }
      },

      updateGoal: (id, patch) =>
        set((s) => ({
          goals: s.goals.map((goal) => (goal.id === id ? { ...goal, ...patch } : goal)),
        })),
      addGoalMilestone: (goalId, title) => {
        const cleanTitle = title.trim();
        if (!cleanTitle) return;
        set((s) => ({
          goals: s.goals.map((goal) =>
            goal.id === goalId
              ? {
                  ...goal,
                  milestones: [
                    ...goal.milestones,
                    { id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title: cleanTitle, completed: false },
                  ],
                }
              : goal
          ),
        }));
      },
      deleteGoalMilestone: (goalId, milestoneId) =>
        set((s) => ({
          goals: s.goals.map((goal) =>
            goal.id === goalId
              ? {
                  ...goal,
                  milestones: goal.milestones.filter((milestone) => milestone.id !== milestoneId),
                }
              : goal
          ),
        })),
      addGoal: ({ title, why, category, suggestedAction, milestones }) => {
        const newGoal: BloomGoal = {
          id: `g-${Date.now()}`,
          title,
          why,
          category,
          progress: 12,
          targetSeason: 'This Season',
          linkedHabitIds: [],
          suggestedAction: suggestedAction || 'Take one 15-minute gentle step today',
          milestones: milestones?.length
            ? milestones
            : [
            { id: `m-${Date.now()}-1`, title: 'Plant initial seed & outline first step', completed: true },
            { id: `m-${Date.now()}-2`, title: 'Complete three calm practice sessions', completed: false },
            { id: `m-${Date.now()}-3`, title: 'Celebrate mid-season progress', completed: false },
              ],
        };
        set((s) => ({ goals: [newGoal, ...s.goals] }));
        get().pushToast({
          title: 'New living goal planted',
          subtitle: title,
          tone: 'sage',
        });
      },

      sproutSuggestedActionToToday: (goalId) => {
        const goal = get().goals.find((g) => g.id === goalId);
        if (!goal) return;
        get().addTask({
          title: goal.suggestedAction,
          category: goal.category,
          essential: true,
          durationMin: 20,
          timeHint: 'Today',
          linkedGoalId: goal.id,
        });
      },

      updatePinPosition: (id, x, y) =>
        set((s) => ({
          visionPins: s.visionPins.map((p) =>
            p.id === id ? { ...p, x: Math.max(8, x), y: Math.max(8, y) } : p
          ),
        })),

      addVisionPin: (pin) => {
        const offset = (get().visionPins.length % 5) * 34;
        const newPin: VisionPin = {
          ...pin,
          id: `vp-${Date.now()}`,
          x: 120 + offset,
          y: 90 + offset,
          rotation: Number(((Math.random() - 0.5) * 5).toFixed(1)),
        };
        set((s) => ({ visionPins: [...s.visionPins, newPin] }));
        soundscape.playChime('complete', get().soundEnabled);
        get().pushToast({
          title: 'Pinned to your Vision Atelier',
          subtitle: pin.title,
          tone: 'peach',
        });
      },

      removeVisionPin: (id) =>
        set((s) => ({ visionPins: s.visionPins.filter((p) => p.id !== id) })),

      updateMoneyTargets: (patch) =>
        set((s) => ({
          ...s,
          ...patch,
        })),

      toggleNoSpendDay: (dayNum, origin) => {
        const state = get();
        const exists = state.noSpendDays.includes(dayNum);
        const nextDays = exists
          ? state.noSpendDays.filter((d) => d !== dayNum)
          : [...state.noSpendDays, dayNum].sort((a, b) => a - b);

        set({ noSpendDays: nextDays });
        if (!exists) {
          soundscape.playChime('complete', state.soundEnabled);
          triggerBotanicalConfetti(origin);
          get().awardXp(15, origin, `Day ${dayNum} marked as a No-Spend Day!`);
        }
      },

      addMoneyTransaction: (tx, origin) => {
        const state = get();
        const newTx: MoneyTransaction = {
          ...tx,
          id: `mtx-${Date.now()}`,
        };
        set((s) => ({
          moneyTransactions: [newTx, ...s.moneyTransactions],
          monthlyIncome:
            tx.type === 'income' ? s.monthlyIncome + tx.amount : s.monthlyIncome,
          budgetPulse:
            tx.type === 'expense'
              ? { ...s.budgetPulse, spentSoFar: s.budgetPulse.spentSoFar + tx.amount }
              : s.budgetPulse,
        }));
        soundscape.playChime('complete', state.soundEnabled);
        if (tx.type === 'savings' || tx.type === 'investment') {
          get().awardXp(
            20,
            origin,
            `+₹${tx.amount.toLocaleString('en-IN')} added to ${tx.type}`
          );
        } else {
          get().pushToast({
            title: `${tx.type === 'income' ? 'Income' : 'Expense'} logged mindfully`,
            subtitle: `${tx.title} · ₹${tx.amount.toLocaleString('en-IN')}`,
            tone: 'sage',
          });
        }
      },

      deleteMoneyTransaction: (id) =>
        set((s) => ({
          moneyTransactions: s.moneyTransactions.filter((t) => t.id !== id),
        })),

      addInvestment: (holding) => {
        const newInv: InvestmentHolding = {
          ...holding,
          id: `inv-${Date.now()}`,
        };
        set((s) => ({ investments: [...s.investments, newInv] }));
        soundscape.playChime('bloom', get().soundEnabled);
        get().awardXp(25, undefined, `Planted “${holding.name}” in Wealth Grove`);
      },

      updateInvestment: (id, patch) =>
        set((s) => ({
          investments: s.investments.map((inv) =>
            inv.id === id ? { ...inv, ...patch } : inv
          ),
        })),

      topUpInvestment: (id, amount, origin) => {
        const state = get();
        const target = state.investments.find((i) => i.id === id);
        if (!target || amount <= 0) return;
        const weekIdx = Math.min(4, Math.max(1, Math.ceil(new Date().getDate() / 7))) as
          | 1
          | 2
          | 3
          | 4;
        const newTx: MoneyTransaction = {
          id: `mtx-${Date.now()}`,
          title: `Invested in ${target.name}`,
          amount,
          type: 'investment',
          category: 'portfolio',
          dateLabel: 'Today',
          weekIndex: weekIdx,
        };
        set((s) => ({
          investments: s.investments.map((inv) =>
            inv.id === id ? { ...inv, balance: inv.balance + amount } : inv
          ),
          moneyTransactions: [newTx, ...s.moneyTransactions],
        }));
        soundscape.playChime('bloom', state.soundEnabled);
        triggerBotanicalConfetti(origin);
        get().awardXp(
          25,
          origin,
          `Invested ₹${amount.toLocaleString('en-IN')} into ${target.name}`
        );
      },

      deleteInvestment: (id) =>
        set((s) => ({
          investments: s.investments.filter((i) => i.id !== id),
        })),
      };
      return Object.assign(initialState, EMPTY_USER_DATA);
    },
    {
      name: 'bloomday-sanctuary-v1',
      version: 10,
      migrate: (persistedState: unknown, version: number) => {
        const state = (persistedState as Record<string, unknown>) || {};
        if (version < 4) {
          if (state.activeRoute === 'system') state.activeRoute = 'library';
        }
        if (version < 6) {
          if (state.morningReminderEnabled === undefined) {
            state.morningReminderEnabled = true;
            state.morningReminderTime = '07:30';
          }
          if (!Array.isArray(state.exercises)) {
            state.exercises = [
              {
                id: 'ex-1',
                title: 'Morning Sun Salutations & Hip Mobility',
                type: 'Yoga & Mobility',
                durationMin: 20,
                intensity: 'Gentle',
                completed: true,
              },
              {
                id: 'ex-2',
                title: 'Core & Posture Strength Flow',
                type: 'Pilates',
                durationMin: 25,
                intensity: 'Moderate',
                completed: false,
              },
            ];
            state.exerciseGoalMin = 45;
          }
          if (Array.isArray(state.supplements)) {
            const defaultTimes = ['08:30', '13:00', '16:00', '21:30'];
            state.supplements = (state.supplements as SupplementItem[]).map((s, idx) => ({
              ...s,
              reminderEnabled: s.reminderEnabled ?? true,
              reminderTime: s.reminderTime ?? defaultTimes[idx % defaultTimes.length],
              frequency: s.frequency ?? 'daily',
              weekDays: s.weekDays ?? [1, 4],
              dayOfMonth: s.dayOfMonth ?? 1,
              intervalDays: s.intervalDays ?? 2,
            }));
          }
          if (Array.isArray(state.tasks)) {
            const now = new Date();
            const yyyy = now.getFullYear();
            const mm = String(now.getMonth() + 1).padStart(2, '0');
            const dd = String(now.getDate()).padStart(2, '0');
            const todayISO = `${yyyy}-${mm}-${dd}`;
            state.tasks = (state.tasks as BloomTask[]).map((t) => ({
              ...t,
              createdAt: t.createdAt ?? todayISO,
            }));
          }
        }
        if (version < 8) {
          const seededIds: Record<string, string[]> = {
            tasks: ['t-1', 't-2', 't-3', 't-4', 't-5'],
            habits: ['h-1', 'h-2', 'h-3', 'h-4'],
            events: ['ev-1', 'ev-2', 'ev-3', 'ev-4', 'ev-5', 'ev-6', 'ev-7', 'ev-8', 'ev-9'],
            routines: ['r-1', 'r-2', 'r-3', 'r-4', 'r-5', 'r-6'],
            supplements: ['s-1', 's-2', 's-3', 's-4'],
            exercises: ['ex-1', 'ex-2'],
            goals: ['g-1', 'g-2', 'g-3'],
            visionPins: ['vp-avo-1', 'vp-avo-2', 'vp-avo-3', 'vp-avo-4', 'vp-2'],
            books: ['bk-1', 'bk-2', 'bk-3', 'bk-4', 'bk-5', 'bk-6'],
            investments: ['inv-1', 'inv-2', 'inv-3', 'inv-4'],
            moneyTransactions: [
              'mtx-1', 'mtx-2', 'mtx-3', 'mtx-4', 'mtx-5',
              'mtx-6', 'mtx-7', 'mtx-8', 'mtx-9', 'mtx-10',
            ],
          };
          Object.entries(seededIds).forEach(([key, ids]) => {
            if (Array.isArray(state[key])) {
              state[key] = (state[key] as { id: string }[]).filter((item) => !ids.includes(item.id));
            }
          });

          if (state.userName === 'Clara') state.userName = '';
          if (state.xp === 640) state.xp = 0;
          if (
            state.todayIntention ===
            'Move with quiet clarity and leave breathing room between blocks.'
          ) {
            state.todayIntention = '';
          }
          if (state.journalReflection === 'Grateful for unhurried morning light and how calm the afternoon feels when I focus on just three essential things.') {
            state.journalReflection = '';
          }
          if (state.focusTaskId === 't-1') state.focusTaskId = null;
          if (state.focusSessionsCompleted === 2) state.focusSessionsCompleted = 0;
          if (state.waterMl === 1250) state.waterMl = 0;
          if (state.mood === 'serene' && state.energyLevel === 76) state.mood = null;
          if (state.energyLevel === 76) state.energyLevel = null;
          if (state.mood === 'grounded' && state.energyLevel === 0) state.mood = null;
          if (state.energyLevel === 0) state.energyLevel = null;
          if (state.stepsToday === 6420) state.stepsToday = 0;
          if (state.sleepHours === 7.5) {
            state.sleepHours = 0;
            if (state.sleepQuality === 'peaceful') state.sleepQuality = null;
          }
          if (state.sleepBedtime === '22:45') state.sleepBedtime = '';
          if (state.sleepWakeTime === '06:15') state.sleepWakeTime = '';
          if (state.sleepHours === 0 && state.sleepQuality === 'light') state.sleepQuality = null;
          if (
            JSON.stringify(state.sleepWeekHistory) ===
            JSON.stringify([
              { day: 'Mon', hours: 7.2 }, { day: 'Tue', hours: 7.8 },
              { day: 'Wed', hours: 6.8 }, { day: 'Thu', hours: 8.1 },
              { day: 'Fri', hours: 7.5 }, { day: 'Sat', hours: 8.3 },
              { day: 'Sun', hours: 7.5 },
            ])
          ) {
            state.sleepWeekHistory = [];
          }
          if (state.morningReminderEnabled === true && state.morningReminderTime === '07:30') {
            state.morningReminderEnabled = false;
          }
          if (JSON.stringify(state.noSpendDays) === JSON.stringify([2, 3, 6, 8, 9, 11, 14, 15, 17, 20, 21, 23, 25])) {
            state.noSpendDays = [];
          }
          const budgetPulse = state.budgetPulse as Record<string, unknown> | undefined;
          if (budgetPulse?.monthlyGentleCap === 45000 && budgetPulse.spentSoFar === 28050) {
            state.budgetPulse = EMPTY_USER_DATA.budgetPulse;
          }
          if (state.monthlyIncome === 85000) state.monthlyIncome = 0;
          if (state.monthlySavingsGoal === 25000) state.monthlySavingsGoal = 0;
          if (state.weeklySavingsGoal === 6250) state.weeklySavingsGoal = 0;
          if (state.noSpendTarget === 15) state.noSpendTarget = 0;
          state.journalEntries = Array.isArray(state.journalEntries) ? state.journalEntries : [];
        }
        if (version < 9) {
          const previousDate = getPreviousLocalDateKey();
          state.lastDailyLogDate = previousDate;
          if (Array.isArray(state.tasks)) {
            state.tasks = (state.tasks as BloomTask[]).map((task) => ({
              ...task,
              completedDates:
                task.completedDates ?? (task.completed ? [previousDate] : []),
            }));
          }
        }
        if (version < 10 && Array.isArray(state.tasks)) {
          state.tasks = normalizeTaskDates(state.tasks as BloomTask[]);
        }
        return state;
      },
      partialize: (state) => ({
        userName: state.userName,
        xp: state.xp,
        theme: state.theme,
        wallpaperId: state.wallpaperId,
        wallpaperOpacity: state.wallpaperOpacity,
        cornerStickersEnabled: state.cornerStickersEnabled,
        highContrast: state.highContrast,
        soundEnabled: state.soundEnabled,
        todayIntention: state.todayIntention,
        lastDailyLogDate: state.lastDailyLogDate,
        tasks: state.tasks,
        habits: state.habits,
        events: state.events,
        waterMl: state.waterMl,
        waterGoalMl: state.waterGoalMl,
        mood: state.mood,
        energyLevel: state.energyLevel,
        stepsToday: state.stepsToday,
        sleepHours: state.sleepHours,
        sleepGoalHours: state.sleepGoalHours,
        sleepBedtime: state.sleepBedtime,
        sleepWakeTime: state.sleepWakeTime,
        sleepQuality: state.sleepQuality,
        sleepWeekHistory: state.sleepWeekHistory,
        exercises: state.exercises,
        exerciseGoalMin: state.exerciseGoalMin,
        routines: state.routines,
        supplements: state.supplements,
        morningReminderEnabled: state.morningReminderEnabled,
        morningReminderTime: state.morningReminderTime,
        goals: state.goals,
        visionPins: state.visionPins,
        books: state.books,
        journalReflection: state.journalReflection,
        journalCover: state.journalCover,
        journalEntries: state.journalEntries,
        budgetPulse: state.budgetPulse,
        monthlyIncome: state.monthlyIncome,
        monthlySavingsGoal: state.monthlySavingsGoal,
        weeklySavingsGoal: state.weeklySavingsGoal,
        noSpendTarget: state.noSpendTarget,
        noSpendDays: state.noSpendDays,
        investments: state.investments,
        moneyTransactions: state.moneyTransactions,
        focusSessionsCompleted: state.focusSessionsCompleted,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('Bloomday daily logs could not be restored.', error);
          return;
        }
        state?.rolloverDailyLogs();
      },
    }
  )
);
