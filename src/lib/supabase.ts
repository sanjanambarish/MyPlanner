import { createClient } from '@supabase/supabase-js';
import { normalizeTaskDates, useBloomStore } from '@/store/useBloomStore';
import type { UnifiedReminderSchedule } from '@/lib/notifications';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://jjmyxvylaypgpvcixrii.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_-rbJou1EcGwBvb5xv8DaTA_vrQ01Ji3';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

const PERSISTED_KEYS = [
  'userName',
  'xp',
  'theme',
  'wallpaperId',
  'wallpaperOpacity',
  'cornerStickersEnabled',
  'highContrast',
  'soundEnabled',
  'todayIntention',
  'tasks',
  'habits',
  'events',
  'waterMl',
  'waterGoalMl',
  'mood',
  'energyLevel',
  'stepsToday',
  'sleepHours',
  'sleepGoalHours',
  'sleepBedtime',
  'sleepWakeTime',
  'sleepQuality',
  'sleepWeekHistory',
  'exercises',
  'exerciseGoalMin',
  'routines',
  'supplements',
  'morningReminderEnabled',
  'morningReminderTime',
  'goals',
  'visionPins',
  'books',
  'journalReflection',
  'budgetPulse',
  'monthlyIncome',
  'monthlySavingsGoal',
  'weeklySavingsGoal',
  'noSpendTarget',
  'noSpendDays',
  'investments',
  'moneyTransactions',
  'focusSessionsCompleted',
] as const;

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export async function uploadPolaroidBlob(
  blob: Blob,
  userId: string,
  baseName = 'polaroid'
): Promise<string | null> {
  const safeSlug =
    baseName
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'polaroid';

  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
  const objectPath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeSlug}.${ext}`;

  const { error } = await supabase.storage.from('polaroids').upload(objectPath, blob, {
    contentType: blob.type || 'image/jpeg',
    upsert: true,
  });

  if (error) {
    console.warn('Polaroid Storage upload failed:', error.message);
    return null;
  }

  const { data } = supabase.storage.from('polaroids').getPublicUrl(objectPath);
  return data.publicUrl || null;
}

/**
 * Automatically promotes any offline base64 data:image/ Polaroids to Supabase Storage CDN URLs
 */
export async function migrateInlinePolaroidsToStorage(userId: string): Promise<void> {
  const state = useBloomStore.getState();
  let changed = false;

  const updatedPins = await Promise.all(
    state.visionPins.map(async (pin) => {
      if (pin.imageUrl && pin.imageUrl.startsWith('data:image/')) {
        try {
          const blob = dataUrlToBlob(pin.imageUrl);
          const cdnUrl = await uploadPolaroidBlob(blob, userId, pin.title);
          if (cdnUrl) {
            changed = true;
            return { ...pin, imageUrl: cdnUrl };
          }
        } catch {
          // Keep inline data URL on transient failure
        }
      }
      return pin;
    })
  );

  if (changed) {
    useBloomStore.setState({ visionPins: updatedPins });
  }
}

export function extractPersistedSnapshot(): Record<string, unknown> {
  const state = useBloomStore.getState() as unknown as Record<string, unknown>;
  const snap: Record<string, unknown> = {};
  for (const key of PERSISTED_KEYS) {
    if (state[key] !== undefined) {
      snap[key] = state[key];
    }
  }
  return snap;
}

async function pruneDeletedClientRows(
  table: 'bloom_tasks' | 'money_transactions' | 'library_books' | 'vision_pins',
  userId: string,
  activeClientIds: string[]
) {
  const { data: existing } = await supabase
    .from(table)
    .select('client_id')
    .eq('user_id', userId);

  if (!existing || existing.length === 0) return;
  const activeSet = new Set(activeClientIds);
  const staleIds = existing
    .map((r: { client_id: string }) => r.client_id)
    .filter((id) => !activeSet.has(id));

  if (staleIds.length > 0) {
    await supabase.from(table).delete().eq('user_id', userId).in('client_id', staleIds);
  }
}

export async function pushBloomStateToCloud(userId: string): Promise<boolean> {
  await migrateInlinePolaroidsToStorage(userId);

  const state = useBloomStore.getState();
  const snapshot = extractPersistedSnapshot();
  const nowIso = new Date().toISOString();
  const todayDate = nowIso.slice(0, 10);

  // 1. Upsert complete workspace snapshot
  const { error: wsErr } = await supabase.from('bloom_workspaces').upsert(
    {
      user_id: userId,
      display_name: state.userName,
      xp: state.xp,
      theme: state.theme,
      state_snapshot: snapshot,
      updated_at: nowIso,
    },
    { onConflict: 'user_id' }
  );

  if (wsErr) {
    console.warn('Workspace sync error:', wsErr.message);
    return false;
  }

  // 2. Sync normalized relational tables in parallel for SQL analytics & reporting
  const taskRows = state.tasks.map((t) => ({
    user_id: userId,
    client_id: t.id,
    title: t.title,
    purpose: t.purpose ?? null,
    unfinished_reason: t.unfinishedReason ?? null,
    category: t.category,
    essential: t.essential,
    completed: t.completed,
    duration_min: t.durationMin,
    created_date: t.createdAt && /^\d{4}-\d{2}-\d{2}$/.test(t.createdAt) ? t.createdAt : todayDate,
    reminder_enabled: Boolean(t.reminderEnabled),
    reminder_time: t.reminderTime ?? null,
    updated_at: nowIso,
  }));

  const moneyRows = state.moneyTransactions.map((m) => ({
    user_id: userId,
    client_id: m.id,
    title: m.title,
    amount: m.amount,
    entry_type: m.type,
    category: m.category,
    date_label: m.dateLabel,
    week_index: m.weekIndex,
    note: m.note ?? null,
    updated_at: nowIso,
  }));

  const bookRows = state.books.map((b) => ({
    user_id: userId,
    client_id: b.id,
    title: b.title,
    author: b.author,
    total_pages: b.totalPages,
    current_page: b.currentPage,
    finished: b.finished,
    spine_color: b.spineColor,
    quotes: b.quotes,
    updated_at: nowIso,
  }));

  const pinRows = state.visionPins.map((p) => ({
    user_id: userId,
    client_id: p.id,
    pin_type: p.type,
    title: p.title,
    caption: p.caption,
    tag: p.tag,
    x: Math.round(p.x * 100) / 100,
    y: Math.round(p.y * 100) / 100,
    rotation: Math.round(p.rotation * 100) / 100,
    tone: p.tone,
    artwork: p.artwork,
    image_url: p.imageUrl ?? null,
    updated_at: nowIso,
  }));

  await Promise.all([
    taskRows.length > 0
      ? supabase.from('bloom_tasks').upsert(taskRows, { onConflict: 'user_id,client_id' })
      : Promise.resolve(),
    pruneDeletedClientRows(
      'bloom_tasks',
      userId,
      state.tasks.map((t) => t.id)
    ),
    moneyRows.length > 0
      ? supabase
          .from('money_transactions')
          .upsert(moneyRows, { onConflict: 'user_id,client_id' })
      : Promise.resolve(),
    pruneDeletedClientRows(
      'money_transactions',
      userId,
      state.moneyTransactions.map((m) => m.id)
    ),
    bookRows.length > 0
      ? supabase.from('library_books').upsert(bookRows, { onConflict: 'user_id,client_id' })
      : Promise.resolve(),
    pruneDeletedClientRows(
      'library_books',
      userId,
      state.books.map((b) => b.id)
    ),
    pinRows.length > 0
      ? supabase.from('vision_pins').upsert(pinRows, { onConflict: 'user_id,client_id' })
      : Promise.resolve(),
    pruneDeletedClientRows(
      'vision_pins',
      userId,
      state.visionPins.map((p) => p.id)
    ),
  ]);

  return true;
}

export async function pullBloomStateFromCloud(
  userId: string
): Promise<'pulled' | 'initialized' | 'error'> {
  const { data, error } = await supabase
    .from('bloom_workspaces')
    .select('state_snapshot, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.warn('Cloud pull error:', error.message);
    return 'error';
  }

  if (
    data &&
    data.state_snapshot &&
    typeof data.state_snapshot === 'object' &&
    Object.keys(data.state_snapshot as Record<string, unknown>).length > 0
  ) {
    const snapshot = data.state_snapshot as Partial<ReturnType<typeof useBloomStore.getState>>;
    useBloomStore.setState({
      ...snapshot,
      ...(Array.isArray(snapshot.tasks) ? { tasks: normalizeTaskDates(snapshot.tasks) } : {}),
    });
    return 'pulled';
  }

  const ok = await pushBloomStateToCloud(userId);
  return ok ? 'initialized' : 'error';
}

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

function arrayBufferToUrlBase64(buf: ArrayBuffer | null): string {
  if (!buf) return '';
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Registers browser PushSubscription directly against Supabase's 24/7 Cloud Edge Function VAPID key
 */
export async function subscribeCloudWebPush(userId: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') return false;

  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    if (!('pushManager' in reg)) return false;

    const keyRes = await fetch(
      `${SUPABASE_URL}/functions/v1/dispatch-reminders?action=vapid-public-key`,
      {
        headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
      }
    );
    if (!keyRes.ok) return false;
    const { publicKey } = (await keyRes.json()) as { publicKey?: string };
    if (!publicKey) return false;

    let sub = await reg.pushManager.getSubscription();
    if (sub) {
      const existingKey = arrayBufferToUrlBase64(sub.options.applicationServerKey);
      if (existingKey && existingKey !== publicKey.replace(/=+$/, '')) {
        await sub.unsubscribe().catch(() => {});
        sub = null;
      }
    }

    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
      });
    }

    const subJson = sub.toJSON();
    const p256dh = subJson.keys?.p256dh;
    const authSecret = subJson.keys?.auth;
    if (!sub.endpoint || !p256dh || !authSecret) return false;

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';

    const { error } = await supabase.from('push_subscriptions').upsert(
      {
        user_id: userId,
        endpoint: sub.endpoint,
        p256dh,
        auth_secret: authSecret,
        timezone,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,endpoint' }
    );

    return !error;
  } catch (err) {
    console.warn('Cloud push subscription error:', err);
    return false;
  }
}

export async function syncCloudReminderSchedules(
  userId: string,
  schedules: UnifiedReminderSchedule[]
): Promise<boolean> {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  const nowIso = new Date().toISOString();

  const rows = schedules.map((s) => ({
    user_id: userId,
    schedule_key: s.id,
    enabled: s.enabled,
    title: s.title,
    body: s.body,
    fire_time: s.time,
    second_time: s.secondTime ?? null,
    frequency: s.frequency,
    week_days: s.weekDays ?? null,
    day_of_month: s.dayOfMonth ?? null,
    interval_days: s.intervalDays ?? null,
    anchor_date: s.anchorDate && /^\d{4}-\d{2}-\d{2}$/.test(s.anchorDate) ? s.anchorDate : null,
    target_date: s.targetDate && /^\d{4}-\d{2}-\d{2}$/.test(s.targetDate) ? s.targetDate : null,
    route: s.route || 'today',
    timezone,
    updated_at: nowIso,
  }));

  if (rows.length > 0) {
    const { error } = await supabase
      .from('reminder_schedules')
      .upsert(rows, { onConflict: 'user_id,schedule_key' });
    if (error) return false;
  }

  const { data: existing } = await supabase
    .from('reminder_schedules')
    .select('schedule_key')
    .eq('user_id', userId);

  if (existing && existing.length > 0) {
    const activeKeys = new Set(schedules.map((s) => s.id));
    const staleKeys = existing
      .map((r: { schedule_key: string }) => r.schedule_key)
      .filter((k) => !activeKeys.has(k));
    if (staleKeys.length > 0) {
      await supabase
        .from('reminder_schedules')
        .delete()
        .eq('user_id', userId)
        .in('schedule_key', staleKeys);
    }
  }

  return true;
}

export async function triggerCloudWebPushTest(): Promise<boolean> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return false;

  const res = await fetch(`${SUPABASE_URL}/functions/v1/dispatch-reminders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      action: 'test',
      title: 'Pip · 24/7 Supabase Cloud Push Works!',
      body: 'Delivered from Mumbai (ap-south-1) Edge Function — fires even when your PC is off!',
    }),
  });

  if (!res.ok) return false;
  const json = (await res.json().catch(() => null)) as { ok?: boolean; sent?: number } | null;
  return Boolean(json?.ok && (json?.sent ?? 0) > 0);
}
