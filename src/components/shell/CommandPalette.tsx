import * as React from 'react';
import { Command } from 'cmdk';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  BookOpen,
  CalendarDays,
  CircleDot,
  Cloud,
  Droplets,
  Feather,
  Frame,
  HeartHandshake,
  Palette,
  Plus,
  Search,
  Sparkles,
  Sprout,
  Sun,
  Timer,
  Wallet,
} from 'lucide-react';
import { useBloomStore } from '@/store/useBloomStore';

export const CommandPalette: React.FC = () => {
  const open = useBloomStore((s) => s.commandOpen);
  const setOpen = useBloomStore((s) => s.setCommandOpen);
  const setRoute = useBloomStore((s) => s.setRoute);
  const setGoalsSubTab = useBloomStore((s) => s.setGoalsSubTab);
  const setTheme = useBloomStore((s) => s.setTheme);
  const setThemeStudioOpen = useBloomStore((s) => s.setThemeStudioOpen);
  const addWater = useBloomStore((s) => s.addWater);
  const addTask = useBloomStore((s) => s.addTask);
  const setCompanionOpen = useBloomStore((s) => s.setCompanionOpen);
  const setCloudModalOpen = useBloomStore((s) => s.setCloudModalOpen);

  const [search, setSearch] = React.useState('');

  const runAndClose = (fn: () => void) => {
    fn();
    setSearch('');
    setOpen(false);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink-900/35 backdrop-blur-sm animate-in fade-in-0" />
        <DialogPrimitive.Content
          aria-label="Bloomday Command Palette"
          className="fixed left-[50%] top-[18%] z-50 w-[calc(100%-2rem)] max-w-xl translate-x-[-50%] overflow-hidden rounded-organic-xl border border-border-subtle bg-canvas-card shadow-bloom-lg animate-in fade-in-0 zoom-in-95"
        >
          <DialogPrimitive.Title className="sr-only">
            Bloomday Command Palette
          </DialogPrimitive.Title>
          <Command className="w-full bg-transparent" loop>
            <div className="flex items-center gap-3 border-b border-border-subtle px-5 py-3.5">
              <Search className="h-4 w-4 text-sage-500 shrink-0" />
              <Command.Input
                value={search}
                onValueChange={setSearch}
                placeholder="Jump anywhere, plant a task, log water, or ask Bloomday..."
                className="flex-1 bg-transparent text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
              />
              <kbd className="rounded-md bg-canvas-subtle px-2 py-0.5 font-mono text-[10px] text-ink-500">
                ESC
              </kbd>
            </div>

            <Command.List className="max-h-[360px] overflow-y-auto p-2.5">
              <Command.Empty className="py-8 text-center text-sm text-ink-500">
                {search.trim() ? (
                  <button
                    type="button"
                    onClick={() =>
                      runAndClose(() =>
                        addTask({
                          title: search.trim(),
                          category: 'work',
                          essential: true,
                          durationMin: 25,
                          timeHint: 'Today',
                        })
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-full bg-sage-500 px-4 py-2 text-xs font-medium text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Plant “{search.trim()}” into Today
                  </button>
                ) : (
                  'Type to search sanctuaries or quick actions...'
                )}
              </Command.Empty>

              <Command.Group
                heading="Sanctuaries"
                className="px-2 py-1.5 text-[11px] font-mono uppercase tracking-wider text-ink-400"
              >
                {[
                  { label: 'Today — Heart & Completion Ring', icon: Sun, route: 'today' as const, key: '1' },
                  { label: 'Journal — Illustrated Book, Vintage Quotes & Stickers', icon: Feather, route: 'journal' as const, key: '2' },
                  { label: 'Calendar — Magnetic Rhythm & Timeline', icon: CalendarDays, route: 'calendar' as const, key: '3' },
                  { label: 'Health — Hydration, Mood & Rituals', icon: HeartHandshake, route: 'health' as const, key: '4' },
                  { label: 'Focus Mode — Ambient Soundscape Sanctuary', icon: Timer, route: 'focus' as const, key: '5' },
                  { label: 'Living Goals — Botanical Growth', icon: Sprout, route: 'goals' as const, key: '6' },
                  { label: 'Money — Savings, No-Spend Days & Investments', icon: Wallet, route: 'money' as const, key: '7' },
                  { label: 'Vision Board — Tactile Inspiration Wall', icon: Frame, route: 'vision' as const, key: '8' },
                  { label: 'Library — Wooden Bookshelves & Cherished Quotes', icon: BookOpen, route: 'library' as const, key: '9' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Command.Item
                      key={item.route}
                      value={item.label}
                      onSelect={() => runAndClose(() => setRoute(item.route))}
                      className="flex items-center justify-between rounded-organic-sm px-3 py-2.5 text-sm text-ink-700 aria-selected:bg-sage-50 aria-selected:text-ink-900 cursor-pointer transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-sage-500" />
                        {item.label}
                      </span>
                      <kbd className="font-mono text-[11px] text-ink-400">{item.key}</kbd>
                    </Command.Item>
                  );
                })}
              </Command.Group>

              <Command.Group
                heading="Gentle Actions"
                className="mt-2 px-2 py-1.5 text-[11px] font-mono uppercase tracking-wider text-ink-400"
              >
                <Command.Item
                  value="My Account Sync Backup Devices Sign In"
                  onSelect={() => runAndClose(() => setCloudModalOpen(true))}
                  className="flex items-center justify-between rounded-organic-sm px-3 py-2.5 text-sm text-ink-700 aria-selected:bg-sage-50 aria-selected:text-ink-900 cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Cloud className="h-4 w-4 text-sage-600" />
                    My Bloomday Account & Device Sync
                  </span>
                </Command.Item>

                <Command.Item
                  value="Daily Roots 30 31 days circle tracker monthly habits"
                  onSelect={() =>
                    runAndClose(() => {
                      setGoalsSubTab('roots');
                      setRoute('goals');
                    })
                  }
                  className="flex items-center gap-2.5 rounded-organic-sm px-3 py-2.5 text-sm text-ink-700 aria-selected:bg-sage-50 aria-selected:text-ink-900 cursor-pointer"
                >
                  <CircleDot className="h-4 w-4 text-sage-600" />
                  Open 31-Day Daily Roots Circle Tracker
                </Command.Item>

                <Command.Item
                  value="Drink a glass of water +250ml hydrate"
                  onSelect={() => runAndClose(() => addWater(250))}
                  className="flex items-center gap-2.5 rounded-organic-sm px-3 py-2.5 text-sm text-ink-700 aria-selected:bg-sky-50 aria-selected:text-ink-900 cursor-pointer"
                >
                  <Droplets className="h-4 w-4 text-sky-500" />
                  Log a refreshing glass of water (+250 ml)
                </Command.Item>

                <Command.Item
                  value="Open Bloomday AI Companion whisper reflection"
                  onSelect={() => runAndClose(() => setCompanionOpen(true))}
                  className="flex items-center gap-2.5 rounded-organic-sm px-3 py-2.5 text-sm text-ink-700 aria-selected:bg-sage-50 aria-selected:text-ink-900 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-peach-500" />
                  Open Bloomday AI Companion (⌘J)
                </Command.Item>

                <Command.Item
                  value="Open Theme Wardrobe switch themes wallpapers avocado linen dusk"
                  onSelect={() => runAndClose(() => setThemeStudioOpen(true))}
                  className="flex items-center gap-2.5 rounded-organic-sm px-3 py-2.5 text-sm text-ink-700 aria-selected:bg-sage-50 aria-selected:text-ink-900 cursor-pointer"
                >
                  <Palette className="h-4 w-4 text-sage-600" />
                  Open Theme Wardrobe & Wallpaper Studio
                </Command.Item>

                <Command.Item
                  value="Switch to Capybara Latte theme mocha yuzu brown plaid"
                  onSelect={() => runAndClose(() => setTheme('capybara'))}
                  className="flex items-center gap-2.5 rounded-organic-sm px-3 py-2.5 text-sm text-ink-700 aria-selected:bg-sage-50 aria-selected:text-ink-900 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-peach-500" />
                  Apply Capybara Latte Theme
                </Command.Item>

                <Command.Item
                  value="Switch to Avocado Picnic theme kawaii green gingham"
                  onSelect={() => runAndClose(() => setTheme('avocado'))}
                  className="flex items-center gap-2.5 rounded-organic-sm px-3 py-2.5 text-sm text-ink-700 aria-selected:bg-sage-50 aria-selected:text-ink-900 cursor-pointer"
                >
                  <Sprout className="h-4 w-4 text-sage-500" />
                  Apply Avocado Picnic Theme
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
