/**
 * Bloomday Unified Notification & Web Push Client
 * Supports:
 * 1. 24/7 Supabase Cloud Web Push (pg_cron + Mumbai Edge Function) when signed in — works EVEN WHEN PC IS OFF!
 * 2. Local VAPID Web Push (/sw.js + background push-server.mjs) -> works EVEN WHEN TAB IS CLOSED!
 * 3. Local Service Worker / Notification API fallback while app is open or offline!
 */
import {
  subscribeCloudWebPush,
  supabase,
  syncCloudReminderSchedules,
  triggerCloudWebPushTest,
} from '@/lib/supabase';

export type ReminderFrequency =
  | 'daily'
  | 'twice-daily'
  | 'weekly'
  | 'twice-weekly'
  | 'monthly'
  | 'custom-interval'
  | 'custom-days'
  | 'once'
  | 'as-needed';

export interface UnifiedReminderSchedule {
  id: string;
  enabled: boolean;
  title: string;
  body: string;
  time: string; // "HH:MM" 24h
  secondTime?: string; // for 'twice-daily'
  frequency: ReminderFrequency;
  weekDays?: number[]; // 0=Sun..6=Sat for weekly / twice-weekly / custom-days
  dayOfMonth?: number; // 1..31 for monthly
  intervalDays?: number; // Every X days for custom-interval
  anchorDate?: string; // YYYY-MM-DD
  targetDate?: string; // YYYY-MM-DD for 'once'
  route?: string;
}

const PUSH_API_BASE = '/api/push';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function ensureServiceWorkerRegistered(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    return reg;
  } catch {
    return null;
  }
}

export async function requestAndSubscribePush(): Promise<{
  granted: boolean;
  backgroundPushConnected: boolean;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { granted: false, backgroundPushConnected: false };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return { granted: false, backgroundPushConnected: false };
  }

  const reg = await ensureServiceWorkerRegistered();
  if (!reg || !('pushManager' in reg)) {
    return { granted: true, backgroundPushConnected: false };
  }

  // Prefer 24/7 Supabase Cloud Web Push whenever signed into Cloud Sanctuary!
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user?.id) {
      const cloudOk = await subscribeCloudWebPush(session.user.id);
      if (cloudOk) {
        return { granted: true, backgroundPushConnected: true };
      }
    }
  } catch {
    // Fall back to local background push server
  }

  try {
    const keyRes = await fetch(`${PUSH_API_BASE}/vapid-public-key`);
    if (!keyRes.ok) return { granted: true, backgroundPushConnected: false };
    const { publicKey } = (await keyRes.json()) as { publicKey: string };

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
      });
    }

    const subRes = await fetch(`${PUSH_API_BASE}/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub }),
    });

    return { granted: true, backgroundPushConnected: subRes.ok };
  } catch {
    return { granted: true, backgroundPushConnected: false };
  }
}

export async function syncSchedulesToBackgroundServer(
  schedules: UnifiedReminderSchedule[]
): Promise<boolean> {
  let cloudSynced = false;
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user?.id) {
      cloudSynced = await syncCloudReminderSchedules(session.user.id, schedules);
    }
  } catch {
    // continue to local daemon sync as well
  }

  try {
    const res = await fetch(`${PUSH_API_BASE}/sync-schedules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ schedules }),
    });
    return cloudSynced || res.ok;
  } catch {
    return cloudSynced;
  }
}

export async function triggerBackgroundPushTest(delaySeconds = 5): Promise<boolean> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user?.id) {
      const cloudSent = await triggerCloudWebPushTest();
      if (cloudSent) return true;
    }
  } catch {
    // Fall back to local push server
  }
  try {
    const res = await fetch(`${PUSH_API_BASE}/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        delaySeconds,
        title: 'Pip · Background Reminder Works!',
        body:
          delaySeconds > 0
            ? `Delivered ${delaySeconds}s later via Service Worker Web Push (works even with tab closed!).`
            : 'Notifications are active for your 7:30 AM routine, medicines, and tasks!',
      }),
    });
    if (res.ok) return true;
  } catch {
    // Fallback to local service worker notification
  }

  setTimeout(() => {
    showLocalOsNotification(
      'Pip · Bloomday Reminder Active!',
      'OS notifications are enabled for your 7:30 AM check-in, medications, and tasks.'
    );
  }, delaySeconds * 1000);
  return false;
}

export async function showLocalOsNotification(
  title: string,
  body: string,
  route = 'today'
) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const reg = await ensureServiceWorkerRegistered();
  if (reg && reg.active) {
    reg.active.postMessage({
      type: 'SHOW_LOCAL_NOTIFICATION',
      title,
      body,
      tag: `bloom-${Date.now()}`,
      route,
    });
    return;
  }

  new Notification(title, {
    body,
    icon: '/penguin-companion.jpg',
    silent: false,
  });
}

export function checkShouldScheduleFireLocally(
  schedule: UnifiedReminderSchedule,
  now: Date
): string | null {
  if (!schedule.enabled) return null;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const currentHHMM = `${hh}:${mm}`;

  const times = [schedule.time];
  if (schedule.frequency === 'twice-daily' && schedule.secondTime) {
    times.push(schedule.secondTime);
  }
  if (!times.includes(currentHHMM)) return null;

  const yyyy = now.getFullYear();
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayISO = `${yyyy}-${mo}-${dd}`;
  const dow = now.getDay();
  const dom = now.getDate();

  switch (schedule.frequency) {
    case 'as-needed':
      return null;
    case 'once':
      if (schedule.targetDate && schedule.targetDate !== todayISO) return null;
      break;
    case 'weekly':
    case 'twice-weekly':
    case 'custom-days': {
      const days = schedule.weekDays ?? [1];
      if (!days.includes(dow)) return null;
      break;
    }
    case 'monthly':
      if (dom !== (schedule.dayOfMonth ?? 1)) return null;
      break;
    case 'custom-interval': {
      const interval = Math.max(1, schedule.intervalDays ?? 2);
      const anchor = schedule.anchorDate
        ? new Date(`${schedule.anchorDate}T00:00:00`)
        : new Date(`${todayISO}T00:00:00`);
      const curr = new Date(`${todayISO}T00:00:00`);
      const diff = Math.round((curr.getTime() - anchor.getTime()) / 86400000);
      if (diff < 0 || diff % interval !== 0) return null;
      break;
    }
    default:
      break;
  }

  return `${schedule.id}@${todayISO}@${currentHHMM}`;
}
