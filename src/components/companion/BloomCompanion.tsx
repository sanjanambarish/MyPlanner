import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarClock,
  Droplets,
  Heart,
  Send,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import { useBloomStore } from '@/store/useBloomStore';
import { formatHour } from '@/lib/utils';
import { SPRING_GENTLE } from '@/lib/motion';
import { Button } from '@/components/ui/Button';
import { Input, PebbleBadge } from '@/components/ui/Inputs';

interface CompanionNote {
  id: string;
  sender: 'bloomday' | 'user';
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const BloomCompanion: React.FC = () => {
  const open = useBloomStore((s) => s.companionOpen);
  const setOpen = useBloomStore((s) => s.setCompanionOpen);
  const userName = useBloomStore((s) => s.userName);
  const tasks = useBloomStore((s) => s.tasks);
  const habits = useBloomStore((s) => s.habits);
  const mood = useBloomStore((s) => s.mood);
  const energyLevel = useBloomStore((s) => s.energyLevel);
  const waterMl = useBloomStore((s) => s.waterMl);
  const waterGoalMl = useBloomStore((s) => s.waterGoalMl);
  const events = useBloomStore((s) => s.events);
  const goals = useBloomStore((s) => s.goals);
  const monthlyIncome = useBloomStore((s) => s.monthlyIncome);
  const monthlySavingsGoal = useBloomStore((s) => s.monthlySavingsGoal);
  const noSpendDays = useBloomStore((s) => s.noSpendDays);
  const investments = useBloomStore((s) => s.investments);
  const moneyTransactions = useBloomStore((s) => s.moneyTransactions);
  const budgetPulse = useBloomStore((s) => s.budgetPulse);
  const journalReflection = useBloomStore((s) => s.journalReflection);
  const visionPins = useBloomStore((s) => s.visionPins);

  const addWater = useBloomStore((s) => s.addWater);
  const sproutSuggestedActionToToday = useBloomStore((s) => s.sproutSuggestedActionToToday);
  const setRoute = useBloomStore((s) => s.setRoute);

  const [prompt, setPrompt] = React.useState('');
  const [notes, setNotes] = React.useState<CompanionNote[]>([]);

  const remainingTasks = tasks.filter((t) => !t.completed);
  const todayEvents = events
    .filter((e) => e.dayOffset === 0)
    .toSorted((a, b) => a.startHour - b.startHour);
  const topGoal = goals[0];

  // Initialize gentle context-aware opening reflection
  React.useEffect(() => {
    if (notes.length > 0) return;
    const nextBlock = todayEvents[0];
    setNotes([
      {
        id: 'welcome',
        sender: 'bloomday',
        text: `Hello ${userName}. You’re feeling ${mood} with ${energyLevel}% inner battery today. You have ${remainingTasks.length} gentle tasks open, ${waterMl}ml of ${waterGoalMl}ml hydrated, and ${
          nextBlock ? `“${nextBlock.title}” on your rhythm at ${formatHour(nextBlock.startHour)}` : 'an open calendar ahead'
        }. How can I lighten or clarify your day?`,
      },
    ]);
  }, [
    notes.length,
    userName,
    mood,
    energyLevel,
    remainingTasks.length,
    waterMl,
    waterGoalMl,
    todayEvents,
  ]);

  const craftContextualReply = (query: string): CompanionNote => {
    const q = query.toLowerCase();

    if (q.includes('afternoon') || q.includes('overwhelm') || q.includes('lighten') || q.includes('mood')) {
      const essential = remainingTasks.find((t) => t.essential) ?? remainingTasks[0];
      return {
        id: `b-${Date.now()}`,
        sender: 'bloomday',
        text:
          mood === 'tired' || mood === 'tender' || (energyLevel !== null && energyLevel < 60)
            ? `Since your energy is ${energyLevel === null ? 'not logged' : `softer (${energyLevel}%)`} and today feels ${mood ?? 'unchecked'}, let’s protect your peace: focus solely on “${
                essential?.title ?? 'resting deeply'
              }” and treat every non-essential item as optional.`
            : `Your pace looks steady! You have ${todayEvents.length} blocks scheduled today. Keep a 15-minute screen-free buffer after your next session and sip 250ml of water (${
                waterGoalMl - waterMl > 0 ? `${waterGoalMl - waterMl}ml left for today` : 'goal already met!'
              }).`,
        actionLabel: 'Log 250ml Water Sip',
        onAction: () => addWater(250),
      };
    }

    if (q.includes('goal') || q.includes('grow') || q.includes('next step')) {
      return {
        id: `b-${Date.now()}`,
        sender: 'bloomday',
        text: topGoal
          ? `Your “${topGoal.title}” plant is at ${topGoal.progress}% growth, anchored to “${topGoal.why}”. A calm 20-minute move you can make right now: ${topGoal.suggestedAction}.`
          : 'Your conservatory is ready whenever you want to plant a new seasonal goal.',
        actionLabel: topGoal ? 'Sprout Step to Today' : undefined,
        onAction: topGoal ? () => sproutSuggestedActionToToday(topGoal.id) : undefined,
      };
    }

    if (
      q.includes('money') ||
      q.includes('saving') ||
      q.includes('invest') ||
      q.includes('spend') ||
      q.includes('income') ||
      q.includes('budget')
    ) {
      const savedTotal = moneyTransactions
        .filter((t) => t.type === 'savings')
        .reduce((a, b) => a + b.amount, 0);
      const portfolioTotal = investments.reduce((a, b) => a + b.balance, 0);
      return {
        id: `b-${Date.now()}`,
        sender: 'bloomday',
        text: `Abundance Pulse: On ₹${monthlyIncome.toLocaleString(
          'en-IN'
        )}/mo income, you’ve tucked away ₹${savedTotal.toLocaleString(
          'en-IN'
        )} toward your ₹${monthlySavingsGoal.toLocaleString(
          'en-IN'
        )} savings goal, logged ${noSpendDays.length} No-Spend Days this month, and grown your Investments Grove to ₹${portfolioTotal.toLocaleString(
          'en-IN'
        )}!`,
        actionLabel: 'Open Money Sanctuary',
        onAction: () => {
          setRoute('money');
          setOpen(false);
        },
      };
    }

    if (q.includes('journal') || q.includes('vision') || q.includes('pulse')) {
      const remainingBudget = budgetPulse.monthlyGentleCap - budgetPulse.spentSoFar;
      const pinHighlight = visionPins[0]?.title ?? 'your sanctuary';
      return {
        id: `b-${Date.now()}`,
        sender: 'bloomday',
        text: `Holistic Pulse: You have ₹${remainingBudget.toLocaleString(
          'en-IN'
        )} comfortably remaining in your monthly rhythm (${budgetPulse.joyAllocation}). Your journal notes gratitude for “${journalReflection.slice(
          0,
          68
        )}…”, aligning beautifully with “${pinHighlight}” on your Vision Wall.`,
        actionLabel: 'Visit Vision Wall',
        onAction: () => {
          setRoute('vision');
          setOpen(false);
        },
      };
    }

    // Default holistic synthesis across all 9 domains
    const tendedHabits = habits.filter((h) => h.completedToday).length;
    return {
      id: `b-${Date.now()}`,
      sender: 'bloomday',
      text: `Looking across your whole sanctuary: ${
        tasks.length - remainingTasks.length
      }/${tasks.length} tasks and ${tendedHabits}/${habits.length} daily roots are tended, hydration sits at ${Math.round(
        (waterMl / waterGoalMl) * 100
      )}%, and your top dream “${
        topGoal?.title ?? 'Unhurried Craft'
      }” is thriving. Would you like to step into Focus Sanctuary for 15 quiet minutes?`,
      actionLabel: 'Open Focus Sanctuary',
      onAction: () => {
        setRoute('focus');
        setOpen(false);
      },
    };
  };

  const handleSend = (textToSend?: string) => {
    const clean = (textToSend ?? prompt).trim();
    if (!clean) return;

    const userMsg: CompanionNote = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
    };
    const reply = craftContextualReply(clean);

    setNotes((prev) => [...prev, userMsg, reply]);
    if (!textToSend) setPrompt('');
  };

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-ink-900/20 backdrop-blur-[2px]"
          />

          <motion.aside
            aria-label="Bloomday Thoughtful Companion"
            initial={{ x: '100%', opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={SPRING_GENTLE}
            className="fixed bottom-3 right-3 top-3 z-50 flex w-[calc(100%-1.5rem)] max-w-md flex-col overflow-hidden rounded-organic-xl border border-border-subtle bg-canvas-card shadow-bloom-lg"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border-subtle bg-gradient-to-r from-sage-50/90 to-peach-50/60 px-5 py-4">
              <div className="flex items-center gap-3">
                <img
                  src="/penguin-companion.jpg"
                  alt="Pip — Your Bloomday Penguin Companion"
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-white shadow-bloom-xs"
                />
                <div>
                  <h2 className="font-serif text-lg font-medium text-ink-900">
                    Pip · Bloomday Companion
                  </h2>
                  <p className="text-[11px] text-ink-500">
                    Aware of tasks, mood, health, goals, budget & vision
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close companion"
                className="rounded-full p-1.5 text-ink-500 hover:bg-canvas-subtle hover:text-ink-900 cursor-pointer bloom-focus"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Live Context Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle/70 px-4 py-2.5 bg-canvas-subtle/40">
              <PebbleBadge tone="sage">
                <Heart className="h-3 w-3" /> {mood}
              </PebbleBadge>
              <PebbleBadge tone="sky">
                <Droplets className="h-3 w-3" /> {waterMl}ml
              </PebbleBadge>
              <PebbleBadge tone="amber">
                <CalendarClock className="h-3 w-3" /> {todayEvents.length} blocks
              </PebbleBadge>
              <PebbleBadge tone="peach">
                <Sprout className="h-3 w-3" /> {remainingTasks.length} open
              </PebbleBadge>
            </div>

            {/* Conversation Stream */}
            <div className="flex-1 space-y-3.5 overflow-y-auto p-5">
              {notes.map((note) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={
                    note.sender === 'user'
                      ? 'ml-auto max-w-[82%] rounded-organic-md bg-sage-500 px-4 py-2.5 text-sm text-white shadow-bloom-xs'
                      : 'mr-auto max-w-[90%] space-y-2.5 rounded-organic-md border border-border-subtle bg-canvas-subtle/65 p-4 text-sm text-ink-900 leading-relaxed'
                  }
                >
                  <p>{note.text}</p>
                  {note.actionLabel && note.onAction ? (
                    <Button
                      variant="surface"
                      size="sm"
                      onClick={note.onAction}
                      className="h-8 text-xs"
                    >
                      {note.actionLabel}
                    </Button>
                  ) : null}
                </motion.div>
              ))}
            </div>

            {/* Gentle 1-Tap Suggestion Chips */}
            <div className="border-t border-border-subtle/70 bg-canvas-subtle/30 px-4 py-2.5">
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {[
                  'Lighten my afternoon',
                  'Suggest a goal step',
                  'Holistic budget & vision pulse',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleSend(suggestion)}
                    className="rounded-full border border-border-subtle bg-canvas-card px-3 py-1 text-xs text-ink-700 hover:border-sage-400 hover:bg-sage-50 transition-colors cursor-pointer bloom-focus"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <Input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Whisper a thought or ask for calm clarity..."
                  aria-label="Message Bloomday Companion"
                  className="h-10 text-xs"
                />
                <Button type="submit" size="icon" aria-label="Send message" className="h-10 w-10 shrink-0">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
};
