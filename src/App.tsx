import * as React from 'react';
import { AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import { useBloomStore } from '@/store/useBloomStore';
import { THEME_REGISTRY } from '@/lib/themes';
import { NavigationShell } from '@/components/shell/NavigationShell';
import { CommandPalette } from '@/components/shell/CommandPalette';
import { ThemeBackdropCanvas, ThemeWardrobeModal } from '@/components/shell/ThemeWardrobeModal';
import { NotificationSyncBridge } from '@/components/shell/NotificationSyncBridge';
import { AuthGate } from '@/components/shell/AuthGate';
import { CloudSyncModal } from '@/components/shell/CloudSyncModal';
import { ToastAndParticles } from '@/components/ui/ToastAndParticles';
import { BloomCompanion } from '@/components/companion/BloomCompanion';
import { SkeletonBlock } from '@/components/ui/Inputs';
import { TodayPage } from '@/pages/TodayPage';

// Lazy-loaded sanctuaries for fast initial load & minimal main bundle
const CalendarPage = React.lazy(() =>
  import('@/pages/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const HealthPage = React.lazy(() =>
  import('@/pages/HealthPage').then((m) => ({ default: m.HealthPage }))
);
const FocusPage = React.lazy(() =>
  import('@/pages/FocusPage').then((m) => ({ default: m.FocusPage }))
);
const GoalsPage = React.lazy(() =>
  import('@/pages/GoalsPage').then((m) => ({ default: m.GoalsPage }))
);
const MoneyPage = React.lazy(() =>
  import('@/pages/MoneyPage').then((m) => ({ default: m.MoneyPage }))
);
const VisionBoardPage = React.lazy(() =>
  import('@/pages/VisionBoardPage').then((m) => ({ default: m.VisionBoardPage }))
);
const LibraryPage = React.lazy(() =>
  import('@/pages/LibraryPage').then((m) => ({ default: m.LibraryPage }))
);
const JournalPage = React.lazy(() =>
  import('@/pages/JournalPage').then((m) => ({ default: m.JournalPage }))
);
const ProfilePage = React.lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const LivingPenguinCompanion = React.lazy(() =>
  import('@/components/companion/LivingPenguinCompanion').then((m) => ({
    default: m.LivingPenguinCompanion,
  }))
);

const SanctuaryFallback: React.FC = () => (
  <div className="space-y-6 py-2" aria-label="Loading sanctuary">
    <SkeletonBlock className="h-12 w-72" />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <SkeletonBlock className="h-72 w-full" />
      <SkeletonBlock className="h-72 w-full" />
      <SkeletonBlock className="h-72 w-full" />
    </div>
  </div>
);

const AppContent: React.FC = () => {
  const activeRoute = useBloomStore((s) => s.activeRoute);
  const theme = useBloomStore((s) => s.theme);
  const highContrast = useBloomStore((s) => s.highContrast);
  const rolloverDailyLogs = useBloomStore((s) => s.rolloverDailyLogs);

  React.useEffect(() => {
    const refreshDailyLogs = () => rolloverDailyLogs();
    refreshDailyLogs();
    const timer = window.setInterval(refreshDailyLogs, 60_000);
    window.addEventListener('focus', refreshDailyLogs);
    document.addEventListener('visibilitychange', refreshDailyLogs);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshDailyLogs);
      document.removeEventListener('visibilitychange', refreshDailyLogs);
    };
  }, [rolloverDailyLogs]);

  // Sync active Multi-Theme tokens (avocado / linen / dusk / future themes) & High-Contrast on <html>
  React.useEffect(() => {
    const root = document.documentElement;
    const def = THEME_REGISTRY[theme] ?? THEME_REGISTRY.avocado;
    root.setAttribute('data-theme', theme);
    if (def.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-contrast', highContrast ? 'high' : 'normal');
  }, [theme, highContrast]);

  // Lenis Smooth Scroll (respects prefers-reduced-motion)
  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <NotificationSyncBridge />
      <ThemeBackdropCanvas />
      <NavigationShell>
        <React.Suspense fallback={<SanctuaryFallback />}>
          <AnimatePresence mode="wait">
            {activeRoute === 'today' ? <TodayPage key="today" /> : null}
            {activeRoute === 'journal' ? <JournalPage key="journal" /> : null}
            {activeRoute === 'calendar' ? <CalendarPage key="calendar" /> : null}
            {activeRoute === 'health' ? <HealthPage key="health" /> : null}
            {activeRoute === 'focus' ? <FocusPage key="focus" /> : null}
            {activeRoute === 'goals' ? <GoalsPage key="goals" /> : null}
            {activeRoute === 'money' ? <MoneyPage key="money" /> : null}
            {activeRoute === 'vision' ? <VisionBoardPage key="vision" /> : null}
            {activeRoute === 'library' ? <LibraryPage key="library" /> : null}
            {activeRoute === 'profile' ? <ProfilePage key="profile" /> : null}
          </AnimatePresence>
        </React.Suspense>
      </NavigationShell>

      <React.Suspense fallback={null}>
        <LivingPenguinCompanion />
      </React.Suspense>
      <ThemeWardrobeModal />
      <CloudSyncModal />
      <BloomCompanion />
      <CommandPalette />
      <ToastAndParticles />
    </>
  );
};

export const App: React.FC = () => (
  <AuthGate>
    <AppContent />
  </AuthGate>
);

export default App;
