import * as React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  CalendarDays,
  Cloud,
  Compass,
  Eye,
  Feather,
  Frame,
  HeartHandshake,
  MoreHorizontal,
  Palette,
  Search,
  Sprout,
  Sun,
  Timer,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import { useBloomStore, type BloomRoute } from '@/store/useBloomStore';
import { THEME_REGISTRY } from '@/lib/themes';
import { KawaiiAvocadoLogo } from './AvocadoStationeryArt';
import { KawaiiCapybaraLogo } from './CapybaraStationeryArt';
import { cn, getLevelInfo } from '@/lib/utils';
import { NumberTicker } from '@/components/ui/NumberTicker';
import { SPRING_TACTILE } from '@/lib/motion';

interface NavItem {
  id: BloomRoute;
  label: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'today', label: 'Today', shortcut: '1', icon: Sun },
  { id: 'journal', label: 'Journal', shortcut: '2', icon: Feather },
  { id: 'calendar', label: 'Calendar', shortcut: '3', icon: CalendarDays },
  { id: 'health', label: 'Health', shortcut: '4', icon: HeartHandshake },
  { id: 'focus', label: 'Focus', shortcut: '5', icon: Timer },
  { id: 'goals', label: 'Goals', shortcut: '6', icon: Sprout },
  { id: 'money', label: 'Money', shortcut: '7', icon: Wallet },
  { id: 'vision', label: 'Vision', shortcut: '8', icon: Frame },
  { id: 'library', label: 'Library', shortcut: '9', icon: BookOpen },
];

const MOBILE_PRIMARY_ROUTES: BloomRoute[] = ['today', 'journal', 'calendar', 'health', 'focus'];

export const NavigationShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const activeRoute = useBloomStore((s) => s.activeRoute);
  const setRoute = useBloomStore((s) => s.setRoute);
  const xp = useBloomStore((s) => s.xp);
  const theme = useBloomStore((s) => s.theme);
  const setThemeStudioOpen = useBloomStore((s) => s.setThemeStudioOpen);
  const soundEnabled = useBloomStore((s) => s.soundEnabled);
  const setSoundEnabled = useBloomStore((s) => s.setSoundEnabled);
  const highContrast = useBloomStore((s) => s.highContrast);
  const setHighContrast = useBloomStore((s) => s.setHighContrast);
  const setCompanionOpen = useBloomStore((s) => s.setCompanionOpen);
  const setCommandOpen = useBloomStore((s) => s.setCommandOpen);
  const setCloudModalOpen = useBloomStore((s) => s.setCloudModalOpen);
  const cloudUserId = useBloomStore((s) => s.cloudUserId);
  const cloudSyncStatus = useBloomStore((s) => s.cloudSyncStatus);
  const [moreOpen, setMoreOpen] = React.useState(false);

  const levelInfo = getLevelInfo(xp);
  const isFocusImmersion = activeRoute === 'focus';
  const secondaryNavItems = NAV_ITEMS.filter((item) => !MOBILE_PRIMARY_ROUTES.includes(item.id));

  // Global keyboard shortcuts (Cmd/Ctrl+K, 1..7 navigation, Cmd/Ctrl+J companion)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setCompanionOpen(!useBloomStore.getState().companionOpen);
        return;
      }

      if (!isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < NAV_ITEMS.length) {
          setRoute(NAV_ITEMS[idx].id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setCommandOpen, setCompanionOpen, setRoute]);

  React.useEffect(() => {
    if (!moreOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [moreOpen]);

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Skip to main content for screen readers & keyboard users */}
      <a
        href="#bloom-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-sage-600 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to main sanctuary
      </a>

      {/* Floating Top Bar — Guaranteed single-line, zero-overflow across all DPI scales */}
      <header
        className={cn(
          'sticky top-0 z-40 transition-all duration-500 px-3 pt-3 sm:px-5 sm:pt-4',
          isFocusImmersion && 'opacity-80 hover:opacity-100'
        )}
      >
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 rounded-full border border-border-subtle/85 bg-canvas-card/95 px-3.5 py-2 backdrop-blur-md shadow-bloom-sm sm:px-5">
          {/* Left: Brand Signature + Compact Single-Line Level Sprout */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRoute('today')}
              className="group flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full pr-1 py-0.5 cursor-pointer bloom-focus"
              aria-label="Bloomday Home — Today"
            >
              {theme === 'avocado' ? (
                <KawaiiAvocadoLogo className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105" />
              ) : theme === 'capybara' ? (
                <KawaiiCapybaraLogo className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105" />
              ) : (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sage-500 to-sage-600 text-white shadow-bloom-glow-sage transition-transform duration-300 group-hover:rotate-12">
                  <Compass className="h-4 w-4" />
                </span>
              )}
              <span className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-ink-900">
                Bloomday
              </span>
            </button>

            {/* Level & XP Flight Destination — Compact pill, never collides with nav */}
            <motion.div
              id="bloom-level-badge"
              key={levelInfo.level}
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              transition={SPRING_TACTILE}
              title={`${levelInfo.title} — ${levelInfo.currentLevelXp}/${levelInfo.nextLevelXp} XP to next bloom`}
              className="hidden sm:inline-flex xl:hidden 2xl:inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-sage-200/80 bg-sage-50/90 px-2.5 py-1 text-xs text-sage-700 dark:text-sage-600"
            >
              <Sprout className="h-3.5 w-3.5 shrink-0 text-sage-500" aria-hidden="true" />
              <span className="font-medium">Lv.{levelInfo.level}</span>
              <span className="rounded-full bg-canvas-card px-2 py-0.5 font-mono text-[11px] font-semibold text-sage-600 shadow-bloom-xs whitespace-nowrap">
                <NumberTicker value={xp} suffix=" XP" />
              </span>
            </motion.div>
          </div>

          {/* Center: Desktop Floating Pill Navigation (shrink-0 so Flexbox never overlaps siblings!) */}
          <nav
            aria-label="Primary sections"
            className="hidden xl:flex shrink-0 items-center gap-0.5 2xl:gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setRoute(item.id);
                    setMoreOpen(false);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 2xl:px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                    isActive ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900'
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="bloom-active-nav"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-full bg-canvas-subtle border border-border-subtle shadow-bloom-xs"
                    />
                  ) : null}
                  <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                    <Icon
                      className={cn(
                        'h-3.5 w-3.5 shrink-0 transition-colors',
                        isActive ? 'text-sage-600' : 'text-ink-400'
                      )}
                    />
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right: Utility Actions (No top Companion button — Pip lives at bottom-right!) */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette (Ctrl+K)"
              title="Quick Find & Commands (Ctrl+K)"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border-subtle bg-canvas-subtle/70 px-2.5 text-xs text-ink-500 transition-colors hover:bg-canvas-subtle hover:text-ink-900 cursor-pointer bloom-focus"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <kbd className="hidden sm:inline rounded bg-canvas-card px-1.5 py-0.5 font-mono text-[10px] text-ink-400 border border-border-subtle">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setCloudModalOpen(true)}
              aria-label="Open My Bloomday Account & Sync"
              title={
                cloudUserId
                  ? `Account Sync Active (${cloudSyncStatus})`
                  : 'Sign In or Create Account'
              }
              className={cn(
                'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer bloom-focus',
                cloudUserId
                  ? 'bg-sage-50 text-sage-700 border border-sage-200/80 hover:bg-sage-100'
                  : 'text-ink-500 hover:bg-canvas-subtle hover:text-ink-900'
              )}
            >
              <Cloud className="h-4 w-4" />
              <span
                aria-hidden="true"
                className={cn(
                  'absolute right-1.5 top-1.5 h-2 w-2 rounded-full ring-2 ring-canvas-card',
                  cloudUserId
                    ? cloudSyncStatus === 'error'
                      ? 'bg-peach-500'
                      : 'bg-sage-500'
                    : 'bg-amber-400/80'
                )}
              />
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              aria-label={soundEnabled ? 'Mute gentle chimes' : 'Enable gentle chimes'}
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Organic chimes enabled' : 'Organic chimes muted'}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-canvas-subtle hover:text-ink-900 cursor-pointer bloom-focus sm:inline-flex"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setHighContrast(!highContrast)}
              aria-label={highContrast ? 'Disable high contrast mode' : 'Enable high contrast mode'}
              aria-pressed={highContrast}
              title="Toggle high contrast accessibility"
              className={cn(
                'hidden sm:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer bloom-focus',
                highContrast
                  ? 'bg-ink-900 text-canvas-card'
                  : 'text-ink-500 hover:bg-canvas-subtle hover:text-ink-900'
              )}
            >
              <Eye className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setThemeStudioOpen(true)}
              aria-label="Open Theme Wardrobe"
              title={`Theme: ${THEME_REGISTRY[theme]?.name ?? 'Avocado Picnic'} (Click to switch themes & wallpapers)`}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border-subtle bg-canvas-subtle/85 px-2 text-xs font-medium text-ink-800 transition-colors hover:border-sage-300 hover:bg-sage-50 cursor-pointer bloom-focus sm:px-3"
            >
              <Palette className="h-3.5 w-3.5 shrink-0 text-sage-600" />
              <span className="hidden sm:inline whitespace-nowrap">Themes</span>
              <span className="hidden shrink-0 -space-x-1 sm:flex" aria-hidden="true">
                {(THEME_REGISTRY[theme]?.swatches ?? ['#F6F9EB', '#508641'])
                  .slice(1, 4)
                  .map((hex, i) => (
                    <span
                      key={i}
                      style={{ backgroundColor: hex }}
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-white"
                    />
                  ))}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Sanctuary */}
      <main
        id="bloom-main"
        className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-3.5 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:pb-14"
      >
        {children}
      </main>

      {/* Mobile & Tablet Floating Bottom Dock */}
      <nav
        aria-label="Mobile navigation dock"
        className="fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] xl:hidden"
      >
        <div className="relative mx-auto grid w-full max-w-5xl grid-cols-6 items-center gap-1 rounded-[26px] border border-border-subtle bg-canvas-card/95 px-2 py-1.5 shadow-bloom-lg backdrop-blur-md md:grid-cols-9">
          {NAV_ITEMS.filter((item) => MOBILE_PRIMARY_ROUTES.includes(item.id)).map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRoute(item.id);
                  setMoreOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className={cn(
                  'relative flex min-h-11 min-w-0 flex-col items-center justify-center rounded-full px-1 py-1 text-[10px] font-medium transition-colors cursor-pointer bloom-focus sm:text-[11px] md:min-h-12',
                  isActive ? 'text-sage-600' : 'text-ink-500'
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="bloom-mobile-nav"
                    transition={SPRING_TACTILE}
                    className="absolute inset-0 rounded-full bg-sage-100/80"
                  />
                ) : null}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10 mt-0.5 truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="relative md:hidden">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-label="More sections"
              aria-expanded={moreOpen}
              aria-controls="mobile-more-navigation"
              className={cn(
                'relative flex min-h-11 w-full flex-col items-center justify-center rounded-full px-1 py-1 text-[10px] font-medium transition-colors cursor-pointer bloom-focus sm:text-[11px]',
                moreOpen ? 'text-sage-600' : 'text-ink-500'
              )}
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              <span className="mt-0.5">More</span>
            </button>
            {moreOpen ? (
              <div
                id="mobile-more-navigation"
                aria-label="More app sections"
                className="absolute bottom-[calc(100%+0.75rem)] right-0 grid w-52 grid-cols-2 gap-1 rounded-2xl border border-border-subtle bg-canvas-card/98 p-2 shadow-bloom-lg backdrop-blur-md"
              >
                {secondaryNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeRoute === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setRoute(item.id);
                        setMoreOpen(false);
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'flex min-h-11 items-center gap-2 rounded-xl px-2.5 text-left text-xs font-medium transition-colors cursor-pointer bloom-focus',
                        isActive
                          ? 'bg-sage-100 text-sage-700'
                          : 'text-ink-600 hover:bg-canvas-subtle hover:text-ink-900'
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {NAV_ITEMS.filter((item) => !MOBILE_PRIMARY_ROUTES.includes(item.id)).map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            return (
              <button
                key={`tablet-${item.id}`}
                type="button"
                onClick={() => setRoute(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className={cn(
                  'relative hidden min-h-12 min-w-0 flex-col items-center justify-center rounded-full px-1 py-1 text-[11px] font-medium transition-colors cursor-pointer bloom-focus md:flex',
                  isActive ? 'text-sage-600' : 'text-ink-500'
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="bloom-mobile-nav"
                    transition={SPRING_TACTILE}
                    className="absolute inset-0 rounded-full bg-sage-100/80"
                  />
                ) : null}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10 mt-0.5 truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
