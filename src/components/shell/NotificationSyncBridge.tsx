import * as React from 'react';
import { useBloomStore, type BloomRoute } from '@/store/useBloomStore';
import {
  checkShouldScheduleFireLocally,
  ensureServiceWorkerRegistered,
  requestAndSubscribePush,
  showLocalOsNotification,
  syncSchedulesToBackgroundServer,
  type UnifiedReminderSchedule,
} from '@/lib/notifications';
import { soundscape } from '@/lib/soundscape';

/**
 * Automatically syncs all active Bloomday alarms (Daily 7:30 AM morning check-in,
 * Medications with custom frequencies, and Task reminders) to:
 * 1) Background Web Push server (/api/push/sync-schedules) so OS notifications arrive EVEN WHEN CLOSED!
 * 2) Local client-side fallback ticker + toast while open!
 */
export const NotificationSyncBridge: React.FC = () => {
  const userName = useBloomStore((s) => s.userName);
  const morningReminderEnabled = useBloomStore((s) => s.morningReminderEnabled);
  const morningReminderTime = useBloomStore((s) => s.morningReminderTime);
  const supplements = useBloomStore((s) => s.supplements);
  const tasks = useBloomStore((s) => s.tasks);
  const cloudUserId = useBloomStore((s) => s.cloudUserId);
  const soundEnabled = useBloomStore((s) => s.soundEnabled);
  const setNotificationStatus = useBloomStore((s) => s.setNotificationStatus);
  const pushToast = useBloomStore((s) => s.pushToast);
  const setRoute = useBloomStore((s) => s.setRoute);

  const schedules = React.useMemo<UnifiedReminderSchedule[]>(() => {
    const list: UnifiedReminderSchedule[] = [];

    // 1. Daily 7:30 AM Morning Check-In (Add tasks & update sleep!)
    list.push({
      id: 'daily-morning-checkin',
      enabled: morningReminderEnabled,
      title: `Good Morning, ${userName}!`,
      body: 'Time to plant today’s tasks & purposes and update last night’s sleep in Health.',
      time: morningReminderTime || '07:30',
      frequency: 'daily',
      route: 'today',
    });

    // 2. Medication & Supplement Schedules
    for (const sup of supplements) {
      if (sup.reminderEnabled && sup.reminderTime && sup.frequency !== 'as-needed') {
        list.push({
          id: `med-${sup.id}`,
          enabled: true,
          title: `Medication Reminder · ${sup.name}`,
          body: `Take ${sup.name} (${sup.dosage}) — ${sup.timing}`,
          time: sup.reminderTime,
          secondTime: sup.secondReminderTime,
          frequency: sup.frequency || 'daily',
          weekDays: sup.weekDays,
          dayOfMonth: sup.dayOfMonth,
          intervalDays: sup.intervalDays,
          route: 'health',
        });
      }
    }

    // 3. Task Reminders
    for (const task of tasks) {
      if (!task.completed && task.reminderEnabled && task.reminderTime) {
        list.push({
          id: `task-${task.id}`,
          enabled: true,
          title: `Task Reminder · ${task.title}`,
          body: task.purpose
            ? `Purpose: ${task.purpose}`
            : `Gentle reminder for your ${task.durationMin}m task.`,
          time: task.reminderTime,
          frequency: 'once',
          targetDate: task.dueDate ?? task.createdAt,
          route: 'today',
        });
      }
    }

    return list;
  }, [userName, morningReminderEnabled, morningReminderTime, supplements, tasks]);

  // Register SW & re-subscribe silently if permission was already granted
  React.useEffect(() => {
    ensureServiceWorkerRegistered();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        requestAndSubscribePush().then(({ granted, backgroundPushConnected }) => {
          setNotificationStatus(granted, backgroundPushConnected);
        });
      }
    }

    const onSwMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'NOTIFICATION_CLICKED' && e.data.route) {
        setRoute(e.data.route as BloomRoute);
      }
    };
    navigator.serviceWorker?.addEventListener('message', onSwMessage);
    return () => {
      navigator.serviceWorker?.removeEventListener('message', onSwMessage);
    };
  }, [setNotificationStatus, setRoute]);

  // Sync schedules to background push daemon & Supabase 24/7 Cloud whenever schedules or auth update
  React.useEffect(() => {
    syncSchedulesToBackgroundServer(schedules).then((ok) => {
      if (ok && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        setNotificationStatus(true, true);
      }
    });
  }, [schedules, cloudUserId, setNotificationStatus]);

  // Client-side fallback checker while app is open (deduplicated via localStorage)
  React.useEffect(() => {
    const checkNow = () => {
      const now = new Date();
      for (const sched of schedules) {
        const fireKey = checkShouldScheduleFireLocally(sched, now);
        if (!fireKey) continue;
        const storageKey = `bloom-fired-${fireKey}`;
        if (localStorage.getItem(storageKey)) continue;
        localStorage.setItem(storageKey, '1');

        soundscape.playPenguinPeep('remind', soundEnabled);
        pushToast({
          title: sched.title,
          subtitle: sched.body,
          tone: 'peach',
        });

        // If background server isn't connected, also trigger OS notification directly via SW
        if (!useBloomStore.getState().backgroundPushConnected) {
          showLocalOsNotification(sched.title, sched.body, sched.route);
        }
      }
    };

    checkNow();
    const timer = window.setInterval(checkNow, 15000);
    return () => window.clearInterval(timer);
  }, [schedules, soundEnabled, pushToast]);

  return null;
};
