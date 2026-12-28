import * as React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Bell,
  BellRing,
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
  UserRound,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import { useBloomStore, type BloomRoute } from '@/store/useBloomStore';
import { THEME_REGISTRY } from '@/lib/themes';
import { KawaiiAvocadoLogo } from './AvocadoStationeryArt';
import { KawaiiCapybaraLogo } from './CapybaraStationeryArt';
import { cn } from '@/lib/utils';
import { SPRING_TACTILE } from '@/lib/motion';
import { requestAndSubscribePush, triggerBackgroundPushTest } from '@/lib/notifications';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { PebbleBadge, Switch } from '@/components/ui/Inputs';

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
  const notificationsGranted = useBloomStore((s) => s.notificationsGranted);
  const backgroundPushConnected = useBloomStore((s) => s.backgroundPushConnected);
  const morningReminderEnabled = useBloomStore((s) => s.morningReminderEnabled);
  const morningReminderTime = useBloomStore((s) => s.morningReminderTime);
  const updateMorningReminder = useBloomStore((s) => s.updateMorningReminder);
  const setNotificationStatus = useBloomStore((s) => s.setNotificationStatus);
  const pushToast = useBloomStore((s) => s.pushToast);
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [notificationSettingsOpen, setNotificationSettingsOpen] = React.useState(false);
  const [enablingNotifications, setEnablingNotifications] = React.useState(false);

  const isFocusImmersion = activeRoute === 'focus';
  const secondaryNavItems = NAV_ITEMS.filter((item) => !MOBILE_PRIMARY_ROUTES.includes(item.id));

  const enableNotifications = async () => {
    setEnablingNotifications(true);
    try {
      const result = await requestAndSubscribePush();
      setNotificationStatus(result.granted, result.backgroundPushConnected);
      pushToast({
        title: result.granted
          ? result.backgroundPushConnected
            ? 'Background notifications enabled'
            : 'Browser notifications enabled'
          : 'Notifications were not enabled',
        subtitle: result.granted
          ? 'Reminder alerts are ready for this device.'
          : 'Allow notifications in your browser’s site settings, then try again.',
        tone: result.granted ? 'sage' : 'peach',
      });
    } catch (error) {
      console.error('Could not enable Bloomday notifications.', error);
      pushToast({
        title: 'Could not enable notifications',
        subtitle: 'Please check your browser permission and try again.',
        tone: 'peach',
      });
    } finally {
      setEnablingNotifications(false);
    }
  };

  const sendTestNotification = async () => {
    const sent = await triggerBackgroundPushTest(5);
    pushToast({
      title: 'Test reminder queued',
      subtitle: sent
        ? 'It should arrive in about five seconds.'
        : 'A local alert is scheduled; background delivery may not be configured.',
      tone: 'sage',
    });
  };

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
          {/* Left: Brand Signature */}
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
              <span className="hidden font-serif text-lg sm:inline sm:text-xl font-semibold tracking-tight text-ink-900">
                Bloomday
              </span>
            </button>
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
              onClick={() => setNotificationSettingsOpen(true)}
              aria-label="Open notification settings"
              aria-haspopup="dialog"
              title={notificationsGranted ? 'Notification settings' : 'Enable notifications'}
              className={cn(
                'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer bloom-focus',
                notificationsGranted
                  ? 'text-sage-700 hover:bg-sage-50'
                  : 'text-ink-500 hover:bg-canvas-subtle hover:text-ink-900'
              )}
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span
                aria-hidden="true"
                className={cn(
                  'absolute right-1.5 top-1.5 h-2 w-2 rounded-full ring-2 ring-canvas-card',
                  notificationsGranted ? 'bg-sage-500' : 'bg-amber-400'
                )}
              />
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
              onClick={() => setRoute('profile')}
              aria-label="Open profile and password settings"
              aria-current={activeRoute === 'profile' ? 'page' : undefined}
              title="Profile & security"
              className={cn(
                'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer bloom-focus',
                activeRoute === 'profile'
                  ? 'bg-sage-100 text-sage-700'
                  : 'text-ink-500 hover:bg-canvas-subtle hover:text-ink-900'
              )}
            >
              <UserRound className="h-4 w-4" aria-hidden="true" />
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

      <Dialog open={notificationSettingsOpen} onOpenChange={setNotificationSettingsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <BellRing className="h-5 w-5 text-sage-600" aria-hidden="true" />
              <DialogTitle>Reminder notifications</DialogTitle>
            </div>
            <DialogDescription>
              Manage reminders from anywhere in Bloomday. Alerts while the app is open can play a
              chime; background sound follows your browser and device notification settings.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-organic-md border border-border-subtle bg-canvas-subtle/50 p-3">
              <div>
                <p className="text-sm font-medium text-ink-900">Notification access</p>
                <p className="mt-0.5 text-xs text-ink-500">
                  {backgroundPushConnected
                    ? 'Background delivery is connected.'
                    : notificationsGranted
                      ? 'Browser alerts are allowed on this device.'
                      : 'Permission is needed for reminders.'}
                </p>
              </div>
              <PebbleBadge tone={notificationsGranted ? 'sage' : 'amber'}>
                {backgroundPushConnected ? 'Connected' : notificationsGranted ? 'Allowed' : 'Off'}
              </PebbleBadge>
            </div>

            {!notificationsGranted ? (
              <Button
                type="button"
                onClick={enableNotifications}
                disabled={enablingNotifications}
                className="w-full"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {enablingNotifications ? 'Enabling…' : 'Enable notifications'}
              </Button>
            ) : (
              <Button type="button" variant="soft" onClick={sendTestNotification} className="w-full">
                <BellRing className="h-4 w-4" aria-hidden="true" />
                Send a test reminder
              </Button>
            )}

            <div className="flex items-center justify-between gap-3 rounded-organic-md border border-border-subtle bg-canvas-card p-3">
              <div>
                <p className="text-sm font-medium text-ink-900">Morning check-in</p>
                <p className="mt-0.5 text-xs text-ink-500">A daily nudge to plan and log sleep.</p>
              </div>
              <div className="flex items-center gap-2">
                <label className="sr-only" htmlFor="global-morning-reminder-time">
                  Morning reminder time
                </label>
                <input
                  id="global-morning-reminder-time"
                  type="time"
                  value={morningReminderTime}
                  onChange={(event) => updateMorningReminder({ time: event.target.value })}
                  className="h-9 rounded-organic-sm border border-border-subtle bg-canvas-subtle px-2 font-mono text-xs text-ink-900"
                />
                <Switch
                  checked={morningReminderEnabled}
                  onCheckedChange={(enabled) => updateMorningReminder({ enabled })}
                  aria-label="Toggle morning check-in reminder"
                />
              </div>
            </div>

            {!notificationsGranted && typeof Notification !== 'undefined' && Notification.permission === 'denied' ? (
              <p className="text-xs text-peach-700">
                Notifications are blocked by your browser. Change this site’s permission in browser settings.
              </p>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Mobile & Tablet Floating Bottom Dock */}
      <nav
        aria-label="Mobile navigation dock"
        className={cn(
          'fixed inset-x-0 bottom-0 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] xl:hidden',
          moreOpen ? 'z-[80]' : 'z-40'
        )}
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
                className="absolute bottom-[calc(100%+0.75rem)] right-0 z-[80] grid w-52 grid-cols-2 gap-1 rounded-2xl border border-border-subtle bg-canvas-card p-2 shadow-bloom-lg"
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
