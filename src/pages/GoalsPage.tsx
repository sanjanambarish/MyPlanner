import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { format, getDaysInMonth } from 'date-fns';
import {
  ArrowRight,
  Check,
  CircleDot,
  Link2,
  Plus,
  Sparkles,
  Sprout,
  Trash2,
} from 'lucide-react';
import { useBloomStore, type BloomGoal, type CategoryTone } from '@/store/useBloomStore';
import { cn } from '@/lib/utils';
import { EASE_ORGANIC, pageTransitionVariants, SPRING_GENTLE, SPRING_TACTILE } from '@/lib/motion';
import { OrganicCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { NumberTicker } from '@/components/ui/NumberTicker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { EmptySanctuary, Input, PebbleBadge, Textarea } from '@/components/ui/Inputs';

/**
 * Procedural Botanical Plant that physically grows as goal progress rises (0% -> 100%).
 */
const LivingPlantIllustration: React.FC<{ progress: number; category: CategoryTone }> = ({
  progress,
  category,
}) => {
  const stemHeight = 22 + (progress / 100) * 78;
  const stemTopY = 138 - stemHeight;

  const flowerColor =
    category === 'work'
      ? '#E07A5F'
      : category === 'fitness'
      ? '#E9B44C'
      : category === 'creative'
      ? '#9B7EDE'
      : '#F28482';

  const stageLabel =
    progress < 25
      ? 'Rooting Seed'
      : progress < 50
      ? 'Tender Sprout'
      : progress < 78
      ? 'Leafy Stem'
      : 'Full Bloom';

  return (
    <div className="relative flex flex-col items-center">
      <svg
        width="150"
        height="176"
        viewBox="0 0 150 176"
        role="img"
        aria-label={`Botanical goal plant at ${progress}% growth (${stageLabel})`}
        className="overflow-visible"
      >
        <circle cx="75" cy="90" r="56" fill="hsl(var(--sage-200) / 0.25)" />

        <motion.path
          fill="none"
          stroke="#4B7B58"
          strokeWidth="4.5"
          strokeLinecap="round"
          animate={{
            d: `M 75 138 Q ${75 - progress * 0.08} ${138 - stemHeight * 0.5} 75 ${stemTopY}`,
          }}
          transition={{ duration: 0.8, ease: EASE_ORGANIC }}
        />

        <motion.path
          d="M 75 118 Q 48 110 46 95 Q 64 96 75 114"
          fill="#6A9C78"
          initial={false}
          animate={{
            scale: progress >= 18 ? 1 : 0,
            opacity: progress >= 18 ? 1 : 0,
          }}
          style={{ transformOrigin: '75px 118px' }}
          transition={SPRING_GENTLE}
        />
        <motion.path
          d="M 75 112 Q 102 102 104 88 Q 86 90 75 108"
          fill="#558763"
          initial={false}
          animate={{
            scale: progress >= 32 ? 1 : 0,
            opacity: progress >= 32 ? 1 : 0,
          }}
          style={{ transformOrigin: '75px 112px' }}
          transition={SPRING_GENTLE}
        />

        <motion.path
          d="M 75 90 Q 45 78 48 63 Q 66 67 75 86"
          fill="#74A882"
          initial={false}
          animate={{
            scale: progress >= 50 ? 1 : 0,
            opacity: progress >= 50 ? 1 : 0,
          }}
          style={{ transformOrigin: '75px 90px' }}
          transition={SPRING_GENTLE}
        />
        <motion.path
          d="M 75 84 Q 104 72 102 58 Q 84 62 75 80"
          fill="#4B7B58"
          initial={false}
          animate={{
            scale: progress >= 64 ? 1 : 0,
            opacity: progress >= 64 ? 1 : 0,
          }}
          style={{ transformOrigin: '75px 84px' }}
          transition={SPRING_GENTLE}
        />

        <motion.g
          animate={{ y: stemTopY - 4 }}
          transition={{ duration: 0.8, ease: EASE_ORGANIC }}
        >
          {progress >= 72 ? (
            <motion.g
              initial={{ scale: 0.3 }}
              animate={{ scale: 1 }}
              transition={SPRING_GENTLE}
            >
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <ellipse
                  key={deg}
                  cx="75"
                  cy="-10"
                  rx="6.5"
                  ry="12"
                  fill={flowerColor}
                  opacity={0.92}
                  transform={`rotate(${deg} 75 0)`}
                />
              ))}
              <circle cx="75" cy="0" r="6.5" fill="#F6C95E" />
            </motion.g>
          ) : progress >= 45 ? (
            <ellipse cx="75" cy="-4" rx="6" ry="9" fill={flowerColor} opacity={0.8} />
          ) : (
            <circle cx="75" cy="-2" r="4" fill="#74A882" />
          )}
        </motion.g>

        <ellipse cx="75" cy="138" rx="28" ry="5" fill="#5C4738" />
        <path d="M 45 138 L 52 168 Q 75 173 98 168 L 105 138 Z" fill="#D97C5F" />
        <rect x="42" y="133" width="66" height="8" rx="4" fill="#E48D72" />
      </svg>
      <span className="mt-1 font-mono text-[11px] text-sage-600">{stageLabel}</span>
    </div>
  );
};

const GoalCard: React.FC<{ goal: BloomGoal }> = ({ goal }) => {
  const habits = useBloomStore((s) => s.habits);
  const toggleGoalMilestone = useBloomStore((s) => s.toggleGoalMilestone);
  const sproutSuggestedActionToToday = useBloomStore((s) => s.sproutSuggestedActionToToday);

  const linkedHabits = habits.filter((h) => goal.linkedHabitIds.includes(h.id));

  return (
    <OrganicCard className="flex flex-col justify-between space-y-5">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="shrink-0 rounded-organic-lg bg-canvas-subtle/65 px-4 py-3 border border-border-subtle/70">
          <LivingPlantIllustration progress={goal.progress} category={goal.category} />
        </div>

        <div className="flex-1 space-y-2.5 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
            <PebbleBadge tone="sage">{goal.targetSeason}</PebbleBadge>
            <span className="font-serif text-2xl font-semibold text-ink-900">
              <NumberTicker value={goal.progress} suffix="%" className="font-serif" />
            </span>
          </div>

          <h2 className="font-serif text-xl font-medium text-ink-900">{goal.title}</h2>
          <p className="text-xs text-ink-500 leading-relaxed">“{goal.why}”</p>

          {linkedHabits.length > 0 ? (
            <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] text-ink-400">
                <Link2 className="h-3 w-3" /> Nourished by:
              </span>
              {linkedHabits.map((lh) => (
                <span
                  key={lh.id}
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-[11px] font-medium border',
                    lh.completedToday
                      ? 'border-sage-300 bg-sage-50 text-sage-700 dark:text-sage-600'
                      : 'border-border-subtle bg-canvas-subtle text-ink-500'
                  )}
                >
                  {lh.title} {lh.completedToday ? '✓' : ''}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-400">
          Growth Milestones
        </p>
        {goal.milestones.map((ms) => (
          <motion.button
            key={ms.id}
            type="button"
            whileTap={{ scale: 0.985 }}
            transition={SPRING_TACTILE}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              toggleGoalMilestone(goal.id, ms.id, { x: r.left + r.width / 2, y: r.top });
            }}
            aria-pressed={ms.completed}
            className={cn(
              'flex w-full items-center gap-3 rounded-organic-md border px-3.5 py-2.5 text-left transition-colors cursor-pointer bloom-focus',
              ms.completed
                ? 'border-sage-200 bg-sage-50/70'
                : 'border-border-subtle bg-canvas-card hover:border-sage-300'
            )}
          >
            <span
              className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                ms.completed
                  ? 'border-sage-500 bg-sage-500 text-white'
                  : 'border-border-strong'
              )}
            >
              {ms.completed ? <Check className="h-3 w-3 stroke-[2.8]" /> : null}
            </span>
            <span
              className={cn(
                'text-xs font-medium',
                ms.completed ? 'line-through text-ink-400' : 'text-ink-900'
              )}
            >
              {ms.title}
            </span>
          </motion.button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-organic-md border border-amber-400/35 bg-amber-50/65 p-3.5">
        <div className="flex items-start gap-2.5">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-amber-500">
              Suggested Next Step
            </p>
            <p className="text-xs font-medium text-ink-900">{goal.suggestedAction}</p>
          </div>
        </div>
        <Button
          variant="surface"
          size="sm"
          onClick={() => sproutSuggestedActionToToday(goal.id)}
          className="shrink-0"
        >
          Sprout to Today <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </OrganicCard>
  );
};

/**
 * 30 / 31-Circle Monthly Daily Roots Tracker
 * Every root displays clickable circles for each day of the current month, plus add/remove controls!
 */
const MonthlyDailyRootsTracker: React.FC = () => {
  const habits = useBloomStore((s) => s.habits);
  const goals = useBloomStore((s) => s.goals);
  const toggleHabitMonthDay = useBloomStore((s) => s.toggleHabitMonthDay);
  const addHabit = useBloomStore((s) => s.addHabit);
  const deleteHabit = useBloomStore((s) => s.deleteHabit);

  const [newRootTitle, setNewRootTitle] = React.useState('');
  const [newRootCategory, setNewRootCategory] = React.useState<CategoryTone>('ritual');
  const [newRootCue, setNewRootCue] = React.useState('');
  const [linkedGoalId, setLinkedGoalId] = React.useState('');

  const now = new Date();
  const daysInMonth = getDaysInMonth(now); // 30 or 31 (or 28/29 in Feb)
  const todayDayNum = now.getDate();
  const monthLabel = format(now, 'MMMM yyyy');
  const dayCircles = React.useMemo(
    () => Array.from({ length: daysInMonth }, (_, i) => i + 1),
    [daysInMonth]
  );

  const handlePlantRoot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRootTitle.trim()) return;
    addHabit({
      title: newRootTitle.trim(),
      category: newRootCategory,
      cue: newRootCue.trim() || 'Daily gentle cue',
      linkedGoalId: linkedGoalId || undefined,
    });
    setNewRootTitle('');
    setNewRootCue('');
    setLinkedGoalId('');
  };

  return (
    <div className="space-y-6">
      {/* Add a New Daily Root Bar */}
      <OrganicCard className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-medium text-ink-900">
              {monthLabel} · {daysInMonth}-Circle Daily Roots Tracker
            </h2>
            <p className="text-xs text-ink-500">
              Click any numbered circle (1–{daysInMonth}) to mark a day tended. Today is Day {todayDayNum}.
            </p>
          </div>
          <PebbleBadge tone="sage">
            <CircleDot className="h-3.5 w-3.5" /> {habits.length} Active Roots
          </PebbleBadge>
        </div>

        <form
          onSubmit={handlePlantRoot}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1"
        >
          <Input
            required
            value={newRootTitle}
            onChange={(e) => setNewRootTitle(e.target.value)}
            placeholder="Add a new Daily Root (e.g., Read 15 pages, Drink matcha, Stretch)..."
            aria-label="New Daily Root title"
            className="sm:col-span-5 h-10"
          />
          <select
            value={newRootCategory}
            onChange={(e) => setNewRootCategory(e.target.value as CategoryTone)}
            aria-label="Root category"
            className="sm:col-span-2 h-10 rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-xs font-medium text-ink-800"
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
            placeholder="Cue (e.g. After waking)"
            aria-label="Daily cue"
            className="sm:col-span-3 h-10 text-xs"
          />
          <Button type="submit" size="sm" className="sm:col-span-2 h-10">
            <Plus className="h-4 w-4" /> Add Root
          </Button>
        </form>
      </OrganicCard>

      {/* Each Daily Root with its 30 / 31 Clickable Day Circles */}
      <div className="space-y-4">
        {habits.length > 0 ? (
          habits.map((habit) => {
            const completedDays = habit.monthlyCompletedDays ?? [];
            const doneCount = completedDays.length;
            const monthPct = Math.round((doneCount / daysInMonth) * 100);
            const linkedGoal = goals.find((g) => g.id === habit.linkedGoalId);

            return (
              <OrganicCard key={habit.id} className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-medium text-ink-900">
                        {habit.title}
                      </h3>
                      <PebbleBadge tone="sage" className="capitalize">
                        {habit.category}
                      </PebbleBadge>
                      {linkedGoal ? (
                        <PebbleBadge tone="amber">
                          <Link2 className="h-3 w-3" /> {linkedGoal.title}
                        </PebbleBadge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-500">
                      Cue: {habit.cue} · {doneCount} of {daysInMonth} days watered ({monthPct}%)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="hidden sm:block w-28 h-2 overflow-hidden rounded-full bg-canvas-subtle border border-border-subtle">
                      <motion.div
                        className="h-full rounded-full bg-sage-500"
                        animate={{ width: `${monthPct}%` }}
                        transition={SPRING_GENTLE}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteHabit(habit.id)}
                      aria-label={`Remove Daily Root ${habit.title}`}
                      title="Remove this Daily Root"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 hover:bg-peach-50 hover:text-peach-600 transition-colors cursor-pointer bloom-focus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* 30 / 31 Clickable Numbered Circles */}
                <div
                  role="group"
                  aria-label={`${daysInMonth}-day tracker circles for ${habit.title}`}
                  className="flex flex-wrap items-center gap-2"
                >
                  {dayCircles.map((dayNum) => {
                    const isDone = completedDays.includes(dayNum);
                    const isToday = dayNum === todayDayNum;
                    return (
                      <motion.button
                        key={dayNum}
                        type="button"
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.86 }}
                        transition={SPRING_TACTILE}
                        onClick={(e) => {
                          const r = e.currentTarget.getBoundingClientRect();
                          toggleHabitMonthDay(habit.id, dayNum, {
                            x: r.left + r.width / 2,
                            y: r.top,
                          });
                        }}
                        aria-pressed={isDone}
                        aria-label={`Day ${dayNum} ${isDone ? 'completed' : 'not completed'}${
                          isToday ? ' (Today)' : ''
                        }`}
                        title={`Day ${dayNum}${isToday ? ' · Today' : ''}`}
                        className={cn(
                          'relative flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs font-medium transition-colors cursor-pointer bloom-focus',
                          isDone
                            ? 'border-sage-600 bg-sage-500 text-white shadow-bloom-xs'
                            : 'border-border-strong/80 bg-canvas-subtle/60 text-ink-600 hover:border-sage-400 hover:bg-sage-50',
                          isToday && !isDone && 'ring-2 ring-peach-400 border-peach-500 text-peach-600 font-semibold',
                          isToday && isDone && 'ring-2 ring-peach-400 ring-offset-2 ring-offset-canvas-card'
                        )}
                      >
                        {dayNum}
                      </motion.button>
                    );
                  })}
                </div>
              </OrganicCard>
            );
          })
        ) : (
          <EmptySanctuary
            title="No Daily Roots planted yet"
            description="Add a gentle daily ritual above to track its 31-day circle rhythm."
          />
        )}
      </div>
    </div>
  );
};

export const GoalsPage: React.FC = () => {
  const goals = useBloomStore((s) => s.goals);
  const addGoal = useBloomStore((s) => s.addGoal);
  const goalsSubTab = useBloomStore((s) => s.goalsSubTab);
  const setGoalsSubTab = useBloomStore((s) => s.setGoalsSubTab);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [why, setWhy] = React.useState('');
  const [category, setCategory] = React.useState<CategoryTone>('creative');
  const [suggestedAction, setSuggestedAction] = React.useState('');

  const daysInMonth = getDaysInMonth(new Date());

  const handlePlantGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal({
      title: title.trim(),
      why: why.trim() || 'Grow steadily with joy and patience.',
      category,
      suggestedAction: suggestedAction.trim() || `Spend 20 calm minutes on ${title.trim()}`,
    });
    setTitle('');
    setWhy('');
    setSuggestedAction('');
    setDialogOpen(false);
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sage-600">
            <Sprout className="h-3.5 w-3.5" />
            <span>Botanical Conservatory & Daily Roots</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-medium text-ink-900">
            {goalsSubTab === 'roots'
              ? 'Daily Roots Monthly Circle Tracker'
              : 'Living Goals That Grow With You'}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {goalsSubTab === 'roots'
              ? `Tap each day’s circle across all ${daysInMonth} days of the month—rest days are always forgiven.`
              : 'Checking milestones or linked daily roots automatically waters and blooms each plant.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Sub-view Switcher: Living Goals <-> 30/31-Day Roots Tracker */}
          <div
            role="tablist"
            aria-label="Goals and Daily Roots views"
            className="inline-flex items-center rounded-full border border-border-subtle bg-canvas-card p-1 shadow-bloom-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={goalsSubTab === 'goals'}
              onClick={() => setGoalsSubTab('goals')}
              className={cn(
                'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                goalsSubTab === 'goals' ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900'
              )}
            >
              {goalsSubTab === 'goals' ? (
                <motion.span
                  layoutId="goals-roots-tab"
                  transition={SPRING_TACTILE}
                  className="absolute inset-0 rounded-full bg-sage-100/90"
                />
              ) : null}
              <span className="relative z-10 flex items-center gap-1.5">
                <Sprout className="h-3.5 w-3.5 text-sage-600" /> Living Goals
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={goalsSubTab === 'roots'}
              onClick={() => setGoalsSubTab('roots')}
              className={cn(
                'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                goalsSubTab === 'roots' ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900'
              )}
            >
              {goalsSubTab === 'roots' ? (
                <motion.span
                  layoutId="goals-roots-tab"
                  transition={SPRING_TACTILE}
                  className="absolute inset-0 rounded-full bg-sage-100/90"
                />
              ) : null}
              <span className="relative z-10 flex items-center gap-1.5">
                <CircleDot className="h-3.5 w-3.5 text-sage-600" /> {daysInMonth}-Day Roots Tracker
              </span>
            </button>
          </div>

          {goalsSubTab === 'goals' ? (
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Plant New Goal
            </Button>
          ) : null}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {goalsSubTab === 'roots' ? (
          <motion.div
            key="roots-tracker"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
          >
            <MonthlyDailyRootsTracker />
          </motion.div>
        ) : (
          <motion.div
            key="living-goals"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="grid grid-cols-1 gap-6 xl:grid-cols-2"
          >
            {goals.length > 0 ? (
              goals.map((goal) => <GoalCard key={goal.id} goal={goal} />)
            ) : (
              <OrganicCard className="xl:col-span-2 flex flex-col items-center justify-center py-12 text-center space-y-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-100 text-sage-600">
                  <Sprout className="h-6 w-6" />
                </span>
                <div className="space-y-1 max-w-md">
                  <h2 className="font-serif text-xl font-medium text-ink-900">
                    Your Botanical Goal Garden Is Ready
                  </h2>
                  <p className="text-xs text-ink-500 leading-relaxed">
                    Plant a meaningful goal for this season—each milestone and linked daily root waters your plant into bloom.
                  </p>
                </div>
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus className="h-4 w-4" /> Plant Your First Goal
                </Button>
              </OrganicCard>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Plant a Living Goal</DialogTitle>
            <DialogDescription>
              Anchor your goal to how you want life to feel—not just a metric.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handlePlantGoal} className="space-y-4">
            <div>
              <label htmlFor="g-title" className="block text-xs font-medium text-ink-700 mb-1.5">
                What would you love to cultivate?
              </label>
              <Input
                id="g-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Write & Illustrate a Botanical Zine"
              />
            </div>

            <div>
              <label htmlFor="g-why" className="block text-xs font-medium text-ink-700 mb-1.5">
                Why does this matter to your heart?
              </label>
              <Textarea
                id="g-why"
                value={why}
                onChange={(e) => setWhy(e.target.value)}
                placeholder="e.g., Share quiet wonder and create something tactile."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="g-cat" className="block text-xs font-medium text-ink-700 mb-1.5">
                  Life Domain
                </label>
                <select
                  id="g-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryTone)}
                  className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900 focus:border-sage-500 focus:outline-none"
                >
                  <option value="work">Craft & Work</option>
                  <option value="creative">Creative</option>
                  <option value="fitness">Vitality & Fitness</option>
                  <option value="self-care">Self-Care</option>
                  <option value="ritual">Ritual</option>
                </select>
              </div>
              <div>
                <label htmlFor="g-next" className="block text-xs font-medium text-ink-700 mb-1.5">
                  First 15-Minute Step
                </label>
                <Input
                  id="g-next"
                  value={suggestedAction}
                  onChange={(e) => setSuggestedAction(e.target.value)}
                  placeholder="e.g., Gather 5 favorite leaf sketches"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Plant Seed</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};
