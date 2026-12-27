import * as React from 'react';
import {
  BellRing,
  CheckCircle2,
  CloudUpload,
  DownloadCloud,
  Image as ImageIcon,
  Loader2,
  LogOut,
  ShieldCheck,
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
import { PebbleBadge } from '@/components/ui/Inputs';

export const CloudSyncModal: React.FC = () => {
  const open = useBloomStore((s) => s.cloudModalOpen);
  const setOpen = useBloomStore((s) => s.setCloudModalOpen);
  const cloudUserId = useBloomStore((s) => s.cloudUserId);
  const cloudUserEmail = useBloomStore((s) => s.cloudUserEmail);
  const cloudSyncStatus = useBloomStore((s) => s.cloudSyncStatus);
  const cloudLastSyncedAt = useBloomStore((s) => s.cloudLastSyncedAt);
  const setCloudAuthState = useBloomStore((s) => s.setCloudAuthState);
  const pushToast = useBloomStore((s) => s.pushToast);

  const [busy, setBusy] = React.useState(false);

  const isHydratingRef = React.useRef(false);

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
        if (useBloomStore.getState().cloudUserId !== cloudUserId) return;
        setCloudAuthState({ cloudSyncStatus: 'syncing' });
        const ok = await pushBloomStateToCloud(cloudUserId);
        if (useBloomStore.getState().cloudUserId !== cloudUserId) return;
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
    try {
      if (cloudUserId) {
        setCloudAuthState({ cloudSyncStatus: 'syncing' });
        const saved = await pushBloomStateToCloud(cloudUserId);
        if (!saved) {
          setCloudAuthState({ cloudSyncStatus: 'error' });
          pushToast({
            title: 'Could not back up before signing out',
            subtitle: 'Reconnect and try again so your latest planner changes are not lost.',
            tone: 'peach',
          });
          return;
        }
        setCloudAuthState({
          cloudSyncStatus: 'synced',
          cloudLastSyncedAt: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
      }
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      pushToast({
        title: 'Signed out',
        subtitle: 'Your private planner is closed on this device.',
        tone: 'amber',
      });
    } catch (error: unknown) {
      pushToast({
        title: 'Could not sign out',
        subtitle: error instanceof Error ? error.message : 'Please try again.',
        tone: 'peach',
      });
    } finally {
      setBusy(false);
    }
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
          <div className="mt-3 space-y-3">
            <p className="text-sm leading-relaxed text-ink-600">
              Your account session is unavailable. Sign in again to reopen your private planner.
            </p>
            <Button type="button" variant="soft" disabled={busy} onClick={handleSignOut}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
              Sign out
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
