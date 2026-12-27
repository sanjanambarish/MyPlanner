import * as React from 'react';
import {
  BellRing,
  CheckCircle2,
  Cloud,
  CloudUpload,
  DownloadCloud,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useBloomStore } from '@/store/useBloomStore';
import {
  pullBloomStateFromCloud,
  pushBloomStateToCloud,
  subscribeCloudWebPush,
  supabase,
  triggerCloudWebPushTest,
} from '@/lib/supabase';
import { requestAndSubscribePush } from '@/lib/notifications';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input, PebbleBadge } from '@/components/ui/Inputs';
import { cn } from '@/lib/utils';

export const CloudSyncModal: React.FC = () => {
  const open = useBloomStore((s) => s.cloudModalOpen);
  const setOpen = useBloomStore((s) => s.setCloudModalOpen);
  const cloudUserId = useBloomStore((s) => s.cloudUserId);
  const cloudUserEmail = useBloomStore((s) => s.cloudUserEmail);
  const cloudSyncStatus = useBloomStore((s) => s.cloudSyncStatus);
  const cloudLastSyncedAt = useBloomStore((s) => s.cloudLastSyncedAt);
  const setCloudAuthState = useBloomStore((s) => s.setCloudAuthState);
  const setNotificationStatus = useBloomStore((s) => s.setNotificationStatus);
  const pushToast = useBloomStore((s) => s.pushToast);

  const [mode, setMode] = React.useState<'signin' | 'signup' | 'magic'>('signup');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    tone: 'sage' | 'peach';
    text: string;
  } | null>(null);

  const isHydratingRef = React.useRef(false);
  const hydratedUserRef = React.useRef<string | null>(null);

  // Listen to Supabase Auth session & automatically hydrate once on sign-in
  React.useEffect(() => {
    let mounted = true;

    const handleUserSession = async (userId: string | null, userEmail: string | null) => {
      if (!mounted) return;
      if (!userId) {
        hydratedUserRef.current = null;
        setCloudAuthState({
          cloudUserId: null,
          cloudUserEmail: null,
          cloudSyncStatus: 'offline',
        });
        return;
      }

      setCloudAuthState({
        cloudUserId: userId,
        cloudUserEmail: userEmail,
      });

      if (hydratedUserRef.current === userId) return;
      hydratedUserRef.current = userId;

      isHydratingRef.current = true;
      setCloudAuthState({ cloudSyncStatus: 'syncing' });
      try {
        const result = await pullBloomStateFromCloud(userId);
        if (!mounted) return;
        if (result === 'error') {
          setCloudAuthState({ cloudSyncStatus: 'error' });
        } else {
          setCloudAuthState({
            cloudSyncStatus: 'synced',
            cloudLastSyncedAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          });
        }

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          const pushOk = await subscribeCloudWebPush(userId);
          if (pushOk) setNotificationStatus(true, true);
        }
      } finally {
        setTimeout(() => {
          isHydratingRef.current = false;
        }, 350);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      handleUserSession(session?.user?.id ?? null, session?.user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      handleUserSession(session?.user?.id ?? null, session?.user?.email ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [setCloudAuthState, setNotificationStatus]);

  // Debounced background sync to Supabase Postgres whenever persisted store data changes
  React.useEffect(() => {
    if (!cloudUserId) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let prevJson = '';

    const unsubscribe = useBloomStore.subscribe((state) => {
      if (isHydratingRef.current || !state.cloudUserId) return;

      const lightFingerprint = JSON.stringify({
        n: state.userName,
        xp: state.xp,
        th: state.theme,
        wp: state.wallpaperId,
        t: state.tasks,
        h: state.habits,
        ev: state.events,
        w: state.waterMl,
        m: state.mood,
        e: state.energyLevel,
        sl: [state.sleepHours, state.sleepBedtime, state.sleepWakeTime, state.sleepQuality],
        ex: state.exercises,
        rt: state.routines,
        sp: state.supplements,
        mr: [state.morningReminderEnabled, state.morningReminderTime],
        g: state.goals,
        vp: state.visionPins,
        bk: state.books,
        jr: state.journalReflection,
        mn: [
          state.monthlyIncome,
          state.monthlySavingsGoal,
          state.weeklySavingsGoal,
          state.noSpendDays,
          state.investments,
          state.moneyTransactions,
        ],
      });

      if (lightFingerprint === prevJson) return;
      prevJson = lightFingerprint;

      if (timer) clearTimeout(timer);
      timer = setTimeout(async () => {
        setCloudAuthState({ cloudSyncStatus: 'syncing' });
        const ok = await pushBloomStateToCloud(cloudUserId);
        setCloudAuthState({
          cloudSyncStatus: ok ? 'synced' : 'error',
          ...(ok
            ? {
                cloudLastSyncedAt: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              }
            : {}),
        });
      }, 1400);
    });

    return () => {
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }, [cloudUserId, setCloudAuthState]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setFeedback(null);

    try {
      if (mode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setFeedback({
          tone: 'sage',
          text: 'Magic sign-in link sent! Check your email inbox to connect this device.',
        });
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (data.session) {
          pushToast({
            title: 'Account created & synced!',
            subtitle: 'Your planner, journal, and reminders are safely backed up.',
            tone: 'sage',
          });
          setFeedback({
            tone: 'sage',
            text: 'Account created and synced!',
          });
        } else {
          setFeedback({
            tone: 'sage',
            text: 'Almost there! Check your email inbox for the confirmation link, then click Sign In.',
          });
          setMode('signin');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        pushToast({
          title: 'Welcome back to Bloomday Cloud!',
          subtitle: 'Synced your tasks, habits, library, Polaroids, and ₹ ledger.',
          tone: 'sage',
        });
      }
    } catch (err: unknown) {
      setFeedback({
        tone: 'peach',
        text: err instanceof Error ? err.message : 'Could not complete authentication.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleManualPush = async () => {
    if (!cloudUserId) return;
    setBusy(true);
    setCloudAuthState({ cloudSyncStatus: 'syncing' });
    const ok = await pushBloomStateToCloud(cloudUserId);
    setCloudAuthState({
      cloudSyncStatus: ok ? 'synced' : 'error',
      ...(ok
        ? {
            cloudLastSyncedAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          }
        : {}),
    });
    setBusy(false);
    pushToast({
      title: ok ? 'Sanctuary backed up!' : 'Sync encountered an issue',
      subtitle: ok
        ? 'Tasks, journal, library, Polaroids & ₹ ledger saved.'
        : 'Your changes remain safely stored on this device.',
      tone: ok ? 'sage' : 'peach',
    });
  };

  const handleManualPull = async () => {
    if (!cloudUserId) return;
    setBusy(true);
    isHydratingRef.current = true;
    const res = await pullBloomStateFromCloud(cloudUserId);
    setTimeout(() => {
      isHydratingRef.current = false;
    }, 350);
    setBusy(false);
    pushToast({
      title: res !== 'error' ? 'Restored latest cloud sanctuary' : 'Could not pull from cloud',
      tone: res !== 'error' ? 'sage' : 'peach',
    });
  };

  const handleCloudPushTest = async () => {
    setBusy(true);
    await requestAndSubscribePush();
    if (cloudUserId) {
      await subscribeCloudWebPush(cloudUserId);
    }
    const ok = await triggerCloudWebPushTest();
    setBusy(false);
    pushToast({
      title: ok
        ? 'Background Push Test Sent!'
        : 'Enable browser notification permission first',
      subtitle: ok
        ? 'Your 24/7 background reminder channel is active.'
        : 'Allow notifications in your browser address bar, then try again.',
      tone: ok ? 'sage' : 'peach',
    });
  };

  const handleSignOut = async () => {
    setBusy(true);
    await supabase.auth.signOut();
    setBusy(false);
    pushToast({
      title: 'Signed out of Cloud Sync',
      subtitle: 'Bloomday continues working offline on this device.',
      tone: 'amber',
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          {cloudUserId ? (
            <div className="flex items-center gap-2">
              <PebbleBadge tone="sage">
                <CheckCircle2 className="h-3 w-3" />{' '}
                {cloudSyncStatus === 'syncing' ? 'Syncing...' : 'Sync Active'}
              </PebbleBadge>
            </div>
          ) : null}
          <DialogTitle>My Bloomday Account</DialogTitle>
          <DialogDescription>
            Keep your planner, illustrated journal, wooden library, and daily reminders safely
            synced across all your devices.
          </DialogDescription>
        </DialogHeader>

        {cloudUserId ? (
          <div className="mt-3 space-y-4">
            <div className="rounded-organic-md border border-sage-200/90 bg-sage-50/75 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-sage-700">
                    Signed In Account
                  </p>
                  <p className="text-sm font-medium text-ink-900">
                    {cloudUserEmail || 'Authenticated Sanctuary Member'}
                  </p>
                </div>
                {cloudLastSyncedAt ? (
                  <span className="text-xs text-ink-500">Synced {cloudLastSyncedAt}</span>
                ) : null}
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-ink-700">
                <div className="flex items-center gap-1.5 rounded-organic-sm bg-canvas-card/85 px-2.5 py-2 border border-border-subtle">
                  <ShieldCheck className="h-3.5 w-3.5 text-sage-600 shrink-0" />
                  <span>Private Sync</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-organic-sm bg-canvas-card/85 px-2.5 py-2 border border-border-subtle">
                  <ImageIcon className="h-3.5 w-3.5 text-sage-600 shrink-0" />
                  <span>Photo Backup</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-organic-sm bg-canvas-card/85 px-2.5 py-2 border border-border-subtle">
                  <BellRing className="h-3.5 w-3.5 text-sage-600 shrink-0" />
                  <span>24/7 Reminders</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="primary"
                disabled={busy}
                onClick={handleManualPush}
                className="w-full"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CloudUpload className="h-4 w-4" />
                )}
                Sync to Cloud Now
              </Button>

              <Button
                type="button"
                variant="soft"
                disabled={busy}
                onClick={handleManualPull}
                className="w-full"
              >
                <DownloadCloud className="h-4 w-4" /> Pull Latest from Cloud
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3.5 py-2.5">
              <div className="text-xs text-ink-600">
                <span className="font-medium text-ink-900">24/7 Cloud Push:</span> Fires even when
                your laptop is shut down.
              </div>
              <Button
                type="button"
                size="sm"
                variant="surface"
                disabled={busy}
                onClick={handleCloudPushTest}
              >
                <BellRing className="h-3.5 w-3.5 text-sage-600" /> Test Cloud Push
              </Button>
            </div>

            <div className="flex justify-between items-center pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={handleSignOut}
                className="text-ink-500 hover:text-peach-600"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAuthSubmit} className="mt-3 space-y-4">
            <div className="grid grid-cols-3 gap-1.5 rounded-full bg-canvas-subtle p-1 border border-border-subtle">
              {(
                [
                  { id: 'signup', label: 'Create Account' },
                  { id: 'signin', label: 'Sign In' },
                  { id: 'magic', label: 'Magic Link' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setFeedback(null);
                  }}
                  className={cn(
                    'rounded-full py-1.5 text-xs font-medium transition-all cursor-pointer bloom-focus',
                    mode === tab.id
                      ? 'bg-canvas-card text-ink-900 shadow-bloom-xs'
                      : 'text-ink-500 hover:text-ink-800'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="cloud-email"
                  className="block text-xs font-medium text-ink-700 mb-1.5"
                >
                  Email Address
                </label>
                <Input
                  id="cloud-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              {mode !== 'magic' ? (
                <div>
                  <label
                    htmlFor="cloud-password"
                    className="block text-xs font-medium text-ink-700 mb-1.5"
                  >
                    Password (min 6 characters)
                  </label>
                  <Input
                    id="cloud-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
              ) : null}
            </div>

            {feedback ? (
              <div
                className={cn(
                  'rounded-organic-sm border px-3.5 py-2.5 text-xs leading-relaxed',
                  feedback.tone === 'sage'
                    ? 'border-sage-300 bg-sage-50 text-sage-700'
                    : 'border-peach-300 bg-peach-50 text-peach-600'
                )}
              >
                {feedback.text}
              </div>
            ) : null}

            <div className="rounded-organic-sm bg-canvas-subtle/65 border border-border-subtle px-3.5 py-2.5 text-xs text-ink-600 flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-sage-600 shrink-0 mt-0.5" />
              <span>
                Signing in automatically backs up your tasks, daily roots, illustrated journal,
                wooden library, <span className="font-medium text-ink-800">₹</span> ledger, photos,
                and daily reminders.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Keep Offline for Now
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : mode === 'magic' ? (
                  <Mail className="h-4 w-4" />
                ) : (
                  <Cloud className="h-4 w-4" />
                )}
                {mode === 'signup'
                  ? 'Create & Sync Sanctuary'
                  : mode === 'signin'
                  ? 'Sign In & Sync'
                  : 'Send Magic Link'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
