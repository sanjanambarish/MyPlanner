import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { format, getDaysInMonth } from 'date-fns';
import {
  ArrowRight,
  Check,
  CircleDot,
  Link2,
  Pencil,
  Plus,
  Sparkles,
  Sprout,
  Trash2,
} from 'lucide-react';
import { useBloomStore, type BloomGoal, type CategoryTone } from '@/store/useBloomStore';
import { cn } from '@/lib/utils';
import { pageTransitionVariants, SPRING_GENTLE, SPRING_TACTILE } from '@/lib/motion';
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
  const stageLabel =
    progress < 25
      ? 'Rooting Seed'
      : progress < 50
      ? 'Tender Sprout'
      : progress < 78
      ? 'Leafy Stem'
      : 'Full Bloom';

  const stageImage =
    progress < 50
      ? '/images/goal-stages/seed-to-tree.png'
      : '/images/goal-stages/sapling-to-bloom.png';

  return (
    <div className="relative flex flex-col items-center">
      <img
        src={stageImage}
        alt={`${category} goal growth stage: ${stageLabel}, ${progress}% complete`}
        className="h-36 w-56 rounded-organic-md object-cover shadow-bloom-xs"
      />
      <span className="mt-1 font-mono text-[11px] text-sage-600">{stageLabel}</span>
    </div>
  );
};

const GoalCard: React.FC<{ goal: BloomGoal }> = ({ goal }) => {
  const habits = useBloomStore((s) => s.habits);
  const toggleGoalMilestone = useBloomStore((s) => s.toggleGoalMilestone);
  const addGoalMilestone = useBloomStore((s) => s.addGoalMilestone);
  const deleteGoalMilestone = useBloomStore((s) => s.deleteGoalMilestone);
  const sproutSuggestedActionToToday = useBloomStore((s) => s.sproutSuggestedActionToToday);
  const [milestoneDraft, setMilestoneDraft] = React.useState('');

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
          <motion.div
            key={ms.id}
            transition={SPRING_TACTILE}
            className={cn(
              'flex w-full items-center gap-3 rounded-organic-md border px-2 py-1.5 text-left transition-colors',
              ms.completed
                ? 'border-sage-200 bg-sage-50/70'
                : 'border-border-subtle bg-canvas-card hover:border-sage-300'
            )}
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={(event) => {
                const r = event.currentTarget.getBoundingClientRect();
                toggleGoalMilestone(goal.id, ms.id, { x: r.left + r.width / 2, y: r.top });
              }}
              aria-pressed={ms.completed}
              className="flex min-h-11 flex-1 items-center gap-3 rounded-organic-sm text-left cursor-pointer bloom-focus"
            >
              <span className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                ms.completed ? 'border-sage-500 bg-sage-500 text-white' : 'border-border-strong'
              )}>
                {ms.completed ? <Check className="h-3 w-3 stroke-[2.8]" /> : null}
              </span>
              <span className={cn(
                'flex-1 text-xs font-medium',
                ms.completed ? 'line-through text-ink-400' : 'text-ink-900'
              )}>
                {ms.title}
              </span>
            </motion.button>
            <button
              type="button"
              aria-label={`Remove milestone ${ms.title}`}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-400 hover:bg-peach-50 hover:text-peach-600 bloom-focus"
              onClick={() => deleteGoalMilestone(goal.id, ms.id)}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        ))}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!milestoneDraft.trim()) return;
            addGoalMilestone(goal.id, milestoneDraft);
            setMilestoneDraft('');
          }}
          className="flex gap-2"
        >
          <Input
            value={milestoneDraft}
            onChange={(event) => setMilestoneDraft(event.target.value)}
            placeholder="Add your own milestone"
            aria-label={`New milestone for ${goal.title}`}
          />
          <Button type="submit" variant="soft" aria-label="Add milestone">
            <Plus className="h-4 w-4" />
          </Button>
        </form>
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
  const updateHabit = useBloomStore((s) => s.updateHabit);
  const deleteHabit = useBloomStore((s) => s.deleteHabit);

  const [newRootTitle, setNewRootTitle] = React.useState('');
  const [newRootCategory, setNewRootCategory] = React.useState<CategoryTone>('ritual');
  const [newRootCue, setNewRootCue] = React.useState('');
  const [linkedGoalId, setLinkedGoalId] = React.useState('');
  const [editingHabitId, setEditingHabitId] = React.useState<string | null>(null);
  const [editRootTitle, setEditRootTitle] = React.useState('');
  const [editRootCue, setEditRootCue] = React.useState('');
  const [editRootCategory, setEditRootCategory] = React.useState<CategoryTone>('ritual');

  const now = new Date();
  const daysInMonth = getDaysInMonth(now); // 30 or 31 (or 28/29 in Feb)
  const todayDayNum = now.getDate();
  const monthLabel = format(now, 'MMMM yyyy');
  const monthKey = format(now, 'yyyy-MM');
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
            const completedDays =
              habit.monthKey && habit.monthKey !== monthKey ? [] : habit.monthlyCompletedDays ?? [];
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
                      onClick={() => {
                        setEditingHabitId(habit.id);
                        setEditRootTitle(habit.title);
                        setEditRootCue(habit.cue);
                        setEditRootCategory(habit.category);
                      }}
                      aria-label={`Edit Daily Root ${habit.title}`}
                      title="Edit Daily Root"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-400 hover:bg-sage-100 hover:text-sage-600 transition-colors cursor-pointer bloom-focus"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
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
      <Dialog
        open={Boolean(editingHabitId)}
        onOpenChange={(open) => {
          if (!open) setEditingHabitId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Daily Root</DialogTitle>
            <DialogDescription>Update the root details while keeping its checked days.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!editingHabitId || !editRootTitle.trim()) return;
              updateHabit(editingHabitId, {
                title: editRootTitle.trim(),
                cue: editRootCue.trim(),
                category: editRootCategory,
              });
              setEditingHabitId(null);
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="edit-root-title" className="mb-1.5 block text-sm font-medium text-ink-700">Daily Root</label>
              <Input id="edit-root-title" required value={editRootTitle} onChange={(event) => setEditRootTitle(event.target.value)} />
            </div>
            <div>
              <label htmlFor="edit-root-cue" className="mb-1.5 block text-sm font-medium text-ink-700">Cue</label>
              <Input id="edit-root-cue" value={editRootCue} onChange={(event) => setEditRootCue(event.target.value)} />
            </div>
            <div>
              <label htmlFor="edit-root-category" className="mb-1.5 block text-sm font-medium text-ink-700">Category</label>
              <select id="edit-root-category" value={editRootCategory} onChange={(event) => setEditRootCategory(event.target.value as CategoryTone)} className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900">
                <option value="ritual">Ritual</option>
                <option value="work">Work</option>
                <option value="fitness">Fitness</option>
                <option value="self-care">Self-Care</option>
                <option value="creative">Creative</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditingHabitId(null)}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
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
  const [milestoneInput, setMilestoneInput] = React.useState('');
  const [milestoneDrafts, setMilestoneDrafts] = React.useState<string[]>([]);
  const [suggestingMilestones, setSuggestingMilestones] = React.useState(false);
  const [milestoneSuggestionError, setMilestoneSuggestionError] = React.useState('');

  const daysInMonth = getDaysInMonth(new Date());

  const handlePlantGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal({
      title: title.trim(),
      why: why.trim() || 'Grow steadily with joy and patience.',
      category,
      suggestedAction: suggestedAction.trim() || `Spend 20 calm minutes on ${title.trim()}`,
      milestones: milestoneDrafts.map((milestone, index) => ({
        id: `m-${Date.now()}-${index}`,
        title: milestone,
        completed: false,
      })),
    });
    setTitle('');
    setWhy('');
    setSuggestedAction('');
    setMilestoneDrafts([]);
    setMilestoneInput('');
    setDialogOpen(false);
  };

  const handleSuggestMilestones = async () => {
    if (!title.trim()) {
      setMilestoneSuggestionError('Add your goal first so Pip can tailor the milestones.');
      return;
    }
    setSuggestingMilestones(true);
    setMilestoneSuggestionError('');
    try {
      const response = await fetch('/api/ollama/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen3:8b',
          messages: [
            {
              role: 'system',
              content: 'Suggest realistic goal milestones. Return only a numbered list, one actionable milestone per line, no intro or conclusion.',
            },
            {
              role: 'user',
              content: `Suggest 4 to 6 achievable, specific milestones for this goal. Consider its purpose and domain.\nGoal: ${title.trim()}\nWhy it matters: ${why.trim() || 'Not specified'}\nDomain: ${category}`,
            },
          ],
          stream: false,
          think: false,
          options: { temperature: 0.3 },
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { message?: { content?: unknown }; error?: string }
        | null;
      if (!response.ok) {
        throw new Error(
          payload?.error ||
            (response.status === 404
              ? 'Pip AI is available locally only. Start Ollama with Qwen3 8B and try again.'
              : `Pip AI request failed (${response.status}).`)
        );
      }
      if (typeof payload?.message?.content !== 'string') {
        throw new Error('Pip AI returned an invalid suggestion. Please try again.');
      }
      const suggestions = payload.message.content
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
        .filter((line) => line.length > 0)
        .slice(0, 6);
      if (suggestions.length === 0) throw new Error('Pip did not return any milestones. Try again.');
      setMilestoneDrafts(suggestions);
    } catch (error) {
      setMilestoneSuggestionError(
        error instanceof Error ? error.message : 'Could not get milestone suggestions from Pip.'
      );
    } finally {
      setSuggestingMilestones(false);
    }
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

            <section className="space-y-2.5 rounded-organic-md border border-border-subtle bg-canvas-subtle/45 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-medium text-ink-900">Goal milestones</h3>
                  <p className="text-xs text-ink-500">Write your own or ask local Pip for suggestions.</p>
                </div>
                <Button type="button" size="sm" variant="soft" disabled={suggestingMilestones} onClick={handleSuggestMilestones}>
                  <Sparkles className="h-3.5 w-3.5" />
                  {suggestingMilestones ? 'Thinking…' : 'Suggest with Pip'}
                </Button>
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!milestoneInput.trim()) return;
                  setMilestoneDrafts((existing) => [...existing, milestoneInput.trim()]);
                  setMilestoneInput('');
                }}
                className="flex gap-2"
              >
                <Input
                  value={milestoneInput}
                  onChange={(event) => setMilestoneInput(event.target.value)}
                  placeholder="Add a milestone"
                  aria-label="Write a goal milestone"
                />
                <Button type="submit" variant="soft" aria-label="Add written milestone">
                  <Plus className="h-4 w-4" />
                </Button>
              </form>
              {milestoneDrafts.length > 0 ? (
                <ul className="space-y-1.5">
                  {milestoneDrafts.map((milestone, index) => (
                    <li key={`${milestone}-${index}`} className="flex items-center justify-between gap-2 rounded-xl bg-canvas-card px-3 py-2 text-xs text-ink-700">
                      <span>{milestone}</span>
                      <button
                        type="button"
                        aria-label={`Remove milestone: ${milestone}`}
                        onClick={() => setMilestoneDrafts((current) => current.filter((_, i) => i !== index))}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-400 hover:bg-peach-50 hover:text-peach-600 bloom-focus"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              {milestoneSuggestionError ? <p role="alert" className="text-xs text-peach-600">{milestoneSuggestionError}</p> : null}
            </section>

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
