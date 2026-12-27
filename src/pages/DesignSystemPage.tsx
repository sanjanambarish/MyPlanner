import * as React from 'react';
import { motion } from 'framer-motion';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import {
  Layers,
  Palette,
  Sparkles,
  Sprout,
  Type,
  Wand2,
} from 'lucide-react';
import { useBloomStore } from '@/store/useBloomStore';
import { pageTransitionVariants } from '@/lib/motion';
import { OrganicCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { NumberTicker } from '@/components/ui/NumberTicker';
import { ProgressRing } from '@/components/ui/ProgressRing';
import {
  EmptySanctuary,
  Input,
  PebbleBadge,
  SkeletonBlock,
  Slider,
  Switch,
} from '@/components/ui/Inputs';

const RHYTHM_CHART_SPECIMEN = [
  { name: 'Mon', craft: 4, rest: 3 },
  { name: 'Tue', craft: 5, rest: 3 },
  { name: 'Wed', craft: 3, rest: 4 },
  { name: 'Thu', craft: 5, rest: 3 },
  { name: 'Fri', craft: 4, rest: 4 },
  { name: 'Sat', craft: 2, rest: 5 },
  { name: 'Sun', craft: 2, rest: 6 },
];

const VIRTUAL_MINDFUL_ARCHIVE = Array.from({ length: 240 }, (_, idx) => ({
  id: idx + 1,
  day: `Day ${240 - idx}`,
  note:
    idx % 3 === 0
      ? 'Completed 25m sunlit focus block & tended morning matcha ritual'
      : idx % 3 === 1
      ? 'Outdoor cedar walk without headphones · Hydrated 2,250 ml'
      : 'Forgave a quiet rest afternoon · Sketched stoneware chawan curve',
  xp: idx % 2 === 0 ? '+35 XP' : '+25 XP',
}));

export const DesignSystemPage: React.FC = () => {
  const awardXp = useBloomStore((s) => s.awardXp);
  const pushToast = useBloomStore((s) => s.pushToast);

  const [demoRing, setDemoRing] = React.useState(74);
  const [demoSwitch, setDemoSwitch] = React.useState(true);
  const [showSkeleton, setShowSkeleton] = React.useState(false);

  const scrollParentRef = React.useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: VIRTUAL_MINDFUL_ARCHIVE.length,
    getScrollElement: () => scrollParentRef.current,
    estimateSize: () => 54,
    overscan: 6,
  });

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
            <Layers className="h-3.5 w-3.5" />
            <span>Sunlit Conservatory Visual Language</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-medium text-ink-900">
            Bloomday Living Design System
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Every surface, curve, typeface, and spring curve unified into one recognizable identity.
          </p>
        </div>
        <PebbleBadge tone="sage">WCAG AA · 60fps Motion · Reduced-Motion Safe</PebbleBadge>
      </div>

      {/* 1. Color Palette & Elevation Surfaces */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <OrganicCard className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-sage-600" />
            <h2 className="font-serif text-xl font-medium text-ink-900">
              Organic Semantic Palette
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { name: 'Morning Linen', token: '--bg-canvas', swatch: 'bg-canvas border border-border-strong' },
              { name: 'Sunlit Cream', token: '--bg-card', swatch: 'bg-canvas-card border border-border-subtle' },
              { name: 'Botanical Sage', token: '--sage-500', swatch: 'bg-sage-500 text-white' },
              { name: 'Sunlit Terracotta', token: '--peach-500', swatch: 'bg-peach-500 text-white' },
              { name: 'Honey Sun', token: '--amber-500', swatch: 'bg-amber-500 text-white' },
              { name: 'River Mist', token: '--sky-500', swatch: 'bg-sky-500 text-white' },
            ].map((c) => (
              <div key={c.name} className="rounded-organic-md border border-border-subtle p-2.5 bg-canvas-subtle/40">
                <div className={`h-12 w-full rounded-organic-sm ${c.swatch}`} />
                <p className="mt-2 text-xs font-semibold text-ink-900">{c.name}</p>
                <p className="font-mono text-[10px] text-ink-400">{c.token}</p>
              </div>
            ))}
          </div>
        </OrganicCard>

        {/* 2. Tri-Stack Typography Specimen */}
        <OrganicCard className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <Type className="h-4 w-4 text-peach-500" />
            <h2 className="font-serif text-xl font-medium text-ink-900">
              Typography Tri-Stack
            </h2>
          </div>

          <div className="space-y-3.5">
            <div className="rounded-organic-md bg-canvas-subtle/60 p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-sage-600">
                Fraunces · Editorial Voice
              </span>
              <p className="mt-1 font-serif text-2xl font-medium text-ink-900">
                “That’s unmistakably Bloomday.”
              </p>
            </div>
            <div className="rounded-organic-md bg-canvas-subtle/60 p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-peach-500">
                Plus Jakarta Sans · Calm Interface
              </span>
              <p className="mt-1 text-sm text-ink-700 leading-relaxed">
                Generous spacing, approachable humanist geometry, and crystal-clear hierarchy at every viewport size.
              </p>
            </div>
            <div className="rounded-organic-md bg-canvas-subtle/60 p-3.5 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-sky-500">
                JetBrains Mono · Tabular Metrics
              </span>
              <span className="font-mono text-lg font-semibold text-ink-900">
                <NumberTicker value={demoRing} suffix="% · 25:00" />
              </span>
            </div>
          </div>
        </OrganicCard>
      </div>

      {/* 3. Tactile Buttons, Progress Rings, Inputs, Loading & Empty States */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <OrganicCard className="lg:col-span-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-sage-600" />
              <h2 className="font-serif text-xl font-medium text-ink-900">
                Tactile Controls & Micro-Interactions
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                awardXp(25, { x: r.left + r.width / 2, y: r.top }, 'Tactile XP burst tested');
              }}
            >
              <Sparkles className="h-4 w-4" /> Fly +25 XP Spore
            </Button>
            <Button
              variant="warm"
              onClick={() =>
                pushToast({
                  title: 'Warm Linen Toast',
                  subtitle: 'Gentle encouragement without interruption.',
                  tone: 'peach',
                })
              }
            >
              Trigger Warm Toast
            </Button>
            <Button variant="soft" onClick={() => setDemoRing((v) => (v >= 95 ? 32 : v + 18))}>
              Animate Ring
            </Button>
            <Button variant="ghost" onClick={() => setShowSkeleton((s) => !s)}>
              {showSkeleton ? 'Show Live State' : 'Preview Loading State'}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
            <div className="flex flex-col items-center rounded-organic-md bg-canvas-subtle/50 p-4">
              <ProgressRing value={demoRing} size={132} strokeWidth={11} tone="sage" showAura>
                <NumberTicker value={demoRing} suffix="%" className="text-xl font-semibold text-ink-900" />
              </ProgressRing>
              <Slider
                value={[demoRing]}
                min={0}
                max={100}
                step={1}
                onValueChange={([v]) => setDemoRing(v)}
                aria-label="Demo ring percentage"
                className="mt-4"
              />
            </div>

            <div className="space-y-3">
              {showSkeleton ? (
                <div className="space-y-2.5">
                  <SkeletonBlock className="h-10 w-full" />
                  <SkeletonBlock className="h-10 w-4/5" />
                  <SkeletonBlock className="h-16 w-full" />
                </div>
              ) : (
                <>
                  <Input placeholder="Organic tactile input..." aria-label="Sample input" />
                  <div className="flex items-center justify-between rounded-organic-md border border-border-subtle bg-canvas-subtle/40 px-3.5 py-2.5">
                    <span className="text-xs font-medium text-ink-700">Forgiving Streak Mode</span>
                    <Switch
                      checked={demoSwitch}
                      onCheckedChange={setDemoSwitch}
                      aria-label="Forgiving streak mode"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </OrganicCard>

        {/* 4. Charts & Empty State Specimen */}
        <OrganicCard className="lg:col-span-6 space-y-5">
          <h2 className="font-serif text-xl font-medium text-ink-900">
            Self-Drawing Craft vs. Rest Balance & Empty States
          </h2>

          <div className="h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={RHYTHM_CHART_SPECIMEN} barGap={4}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: 'hsl(var(--ink-500))' }}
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
                <Bar dataKey="craft" name="Deep Craft (h)" fill="#4B7B58" radius={[6, 6, 6, 6]} />
                <Bar dataKey="rest" name="Rest & Life (h)" fill="#E07A5F" radius={[6, 6, 6, 6]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <EmptySanctuary
            title="Calm Empty Sanctuary Specimen"
            description="Empty states in Bloomday celebrate spaciousness rather than pressuring you to fill every pixel."
          />
        </OrganicCard>
      </div>

      {/* 5. High-Performance TanStack Virtualized Archive (240 items at 60fps) */}
      <OrganicCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-medium text-ink-900">
              Virtualized Season Archive (60fps Performance)
            </h2>
            <p className="text-xs text-ink-500">
              Powered by TanStack Virtual — 240 mindful wins rendered with minimal DOM nodes.
            </p>
          </div>
          <PebbleBadge tone="sage">
            <Sprout className="h-3 w-3" /> 240 Moments
          </PebbleBadge>
        </div>

        <div
          ref={scrollParentRef}
          className="h-56 w-full overflow-y-auto rounded-organic-md border border-border-subtle bg-canvas-subtle/40 p-2"
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const entry = VIRTUAL_MINDFUL_ARCHIVE[virtualRow.index];
              return (
                <div
                  key={entry.id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                  className="px-1 py-1"
                >
                  <div className="flex h-full items-center justify-between rounded-organic-sm bg-canvas-card px-3.5 border border-border-subtle/70 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-[11px] text-ink-400 shrink-0">
                        {entry.day}
                      </span>
                      <span className="truncate text-ink-800 font-medium">{entry.note}</span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-sage-600 shrink-0 ml-2">
                      {entry.xp}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </OrganicCard>
    </motion.div>
  );
};
