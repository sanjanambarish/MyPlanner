import * as React from 'react';
import type { User } from '@supabase/supabase-js';
import { differenceInYears, format, isValid, parseISO } from 'date-fns';
import { Loader2, LockKeyhole, Sprout } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Inputs';
import { pullBloomStateFromCloud, subscribeCloudWebPush, supabase } from '@/lib/supabase';
import { useBloomStore } from '@/store/useBloomStore';

const LOCAL_ACCOUNT_KEY = 'bloomday-local-account-id';

type AuthMode = 'signin' | 'signup';

export const AuthGate: React.FC<React.PropsWithChildren> = ({ children }) => {
  const resetAccountData = useBloomStore((state) => state.resetAccountData);
  const setCloudAuthState = useBloomStore((state) => state.setCloudAuthState);
  const setUserName = useBloomStore((state) => state.setUserName);
  const setNotificationStatus = useBloomStore((state) => state.setNotificationStatus);

  const [user, setUser] = React.useState<User | null>(null);
  const [checkingSession, setCheckingSession] = React.useState(true);
  const [loadingWorkspace, setLoadingWorkspace] = React.useState(false);
  const [mode, setMode] = React.useState<AuthMode>('signup');
  const [name, setName] = React.useState('');
  const [dateOfBirth, setDateOfBirth] = React.useState('');
  const [gender, setGender] = React.useState('');
  const [customGender, setCustomGender] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ tone: 'sage' | 'peach'; text: string } | null>(
    null
  );
  const activeUserId = React.useRef<string | null>(null);
  const processingUserId = React.useRef<string | null>(null);
  const hydratedUserId = React.useRef<string | null>(null);

  const hydrateUser = React.useCallback(
    async (nextUser: User | null) => {
      if (!nextUser) {
        processingUserId.current = null;
        hydratedUserId.current = null;
        let hasSavedAccount = false;
        try {
          hasSavedAccount = Boolean(window.localStorage.getItem(LOCAL_ACCOUNT_KEY));
        } catch {
          hasSavedAccount = true;
        }
        if (activeUserId.current || hasSavedAccount) {
          resetAccountData();
        }
        activeUserId.current = null;
        setUser(null);
        setLoadingWorkspace(false);
        setCheckingSession(false);
        setCloudAuthState({
          cloudUserId: null,
          cloudUserEmail: null,
          cloudSyncStatus: 'offline',
          cloudLastSyncedAt: null,
        });
        return;
      }

      if (
        activeUserId.current === nextUser.id &&
        (processingUserId.current === nextUser.id || hydratedUserId.current === nextUser.id)
      ) {
        return;
      }

      processingUserId.current = nextUser.id;
      let ownerId: string | null;
      try {
        ownerId = window.localStorage.getItem(LOCAL_ACCOUNT_KEY);
      } catch {
        resetAccountData();
        activeUserId.current = null;
        setUser(null);
        setCloudAuthState({
          cloudUserId: null,
          cloudUserEmail: null,
          cloudSyncStatus: 'offline',
        });
        setFeedback({
          tone: 'peach',
          text: 'This browser cannot access local storage, which is needed to keep accounts separate.',
        });
        setCheckingSession(false);
        setLoadingWorkspace(false);
        processingUserId.current = null;
        return;
      }
      if (ownerId && ownerId !== nextUser.id) {
        resetAccountData();
      }

      activeUserId.current = nextUser.id;
      setUser(nextUser);
      setCheckingSession(false);
      setLoadingWorkspace(true);
      setCloudAuthState({
        cloudUserId: nextUser.id,
        cloudUserEmail: nextUser.email ?? null,
        cloudSyncStatus: 'syncing',
      });

      const metadataName =
        typeof nextUser.user_metadata?.full_name === 'string'
          ? nextUser.user_metadata.full_name.trim()
          : '';
      if (metadataName && (!ownerId || ownerId !== nextUser.id)) {
        setUserName(metadataName);
      }

      let result: 'pulled' | 'initialized' | 'error';
      try {
        result = await pullBloomStateFromCloud(nextUser.id);
      } catch (error: unknown) {
        console.error('Could not hydrate the signed-in workspace:', error);
        result = 'error';
      }
      if (activeUserId.current !== nextUser.id) return;

      if (metadataName) setUserName(metadataName);
      try {
        window.localStorage.setItem(LOCAL_ACCOUNT_KEY, nextUser.id);
      } catch (error: unknown) {
        console.error('Could not save the local account owner:', error);
        setFeedback({
          tone: 'peach',
          text: 'This browser cannot securely remember which account owns this device. Enable local storage and sign in again.',
        });
        setUser(null);
        setLoadingWorkspace(false);
        setCloudAuthState({
          cloudUserId: null,
          cloudUserEmail: null,
          cloudSyncStatus: 'offline',
        });
        processingUserId.current = null;
        return;
      }
      setCloudAuthState({
        cloudSyncStatus: result === 'error' ? 'error' : 'synced',
        cloudLastSyncedAt:
          result === 'error'
            ? null
            : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        const pushOk = await subscribeCloudWebPush(nextUser.id);
        if (pushOk) setNotificationStatus(true, true);
      }
      hydratedUserId.current = nextUser.id;
      processingUserId.current = null;
      setLoadingWorkspace(false);
    },
    [resetAccountData, setCloudAuthState, setNotificationStatus, setUserName]
  );

  React.useEffect(() => {
    let mounted = true;
    const processSession = (nextUser: User | null) => {
      if (mounted) void hydrateUser(nextUser);
    };

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        processSession(data.session?.user ?? null);
      })
      .catch((error: unknown) => {
        if (!mounted) return;
        setFeedback({
          tone: 'peach',
          text: error instanceof Error ? error.message : 'Could not check your sign-in session.',
        });
        setCheckingSession(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => processSession(session?.user ?? null), 0);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateUser]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);

    try {
      if (mode === 'signup') {
        if (!name.trim()) throw new Error('Enter your name to create an account.');
        const parsedDob = parseISO(dateOfBirth);
        const parsedAge = isValid(parsedDob) ? differenceInYears(new Date(), parsedDob) : NaN;
        if (!Number.isInteger(parsedAge) || parsedAge < 13 || parsedAge > 120 || parsedDob > new Date()) {
          throw new Error('Enter a valid date of birth for an age between 13 and 120.');
        }
        if (gender === 'self_describe' && !customGender.trim()) {
          throw new Error('Please describe your gender, or choose another option.');
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo:
              import.meta.env.VITE_APP_URL ||
              window.location.origin,
            data: {
              full_name: name.trim(),
              age: parsedAge,
              date_of_birth: dateOfBirth,
              gender: gender === 'self_describe' ? customGender.trim() : gender,
            },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setFeedback({
            tone: 'sage',
            text: 'Account created. Check your email and confirm your address, then sign in.',
          });
          setMode('signin');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      }
    } catch (error: unknown) {
      setFeedback({
        tone: 'peach',
        text: error instanceof Error ? error.message : 'Could not complete authentication.',
      });
    } finally {
      setBusy(false);
    }
  };

  if (checkingSession || loadingWorkspace) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="flex items-center gap-3 rounded-organic-lg border border-border-subtle bg-canvas-card px-5 py-4 text-sm text-ink-600 shadow-bloom-sm">
          <Loader2 className="h-4 w-4 animate-spin text-sage-600" />
          {checkingSession ? 'Checking your account…' : 'Opening your private Bloomday…'}
        </div>
      </main>
    );
  }

  if (user) return <>{children}</>;

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-8">
      <section className="w-full max-w-md rounded-organic-xl border border-border-subtle bg-canvas-card p-6 shadow-bloom-lg sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sage-100 text-sage-700">
            {mode === 'signup' ? (
              <Sprout aria-hidden="true" className="h-6 w-6" />
            ) : (
              <LockKeyhole aria-hidden="true" className="h-5 w-5" />
            )}
          </div>
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-sage-700">
            Your private sanctuary
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-ink-900">
            {mode === 'signup' ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            Sign in to open your planner and keep your personal pages private.
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-1 rounded-full border border-border-subtle bg-canvas-subtle p-1">
          {(['signup', 'signin'] as const).map((authMode) => (
            <button
              key={authMode}
              type="button"
              onClick={() => {
                setMode(authMode);
                setFeedback(null);
              }}
              className={`min-h-11 rounded-full text-sm font-medium transition-colors bloom-focus ${
                mode === authMode ? 'bg-canvas-card text-ink-900 shadow-bloom-xs' : 'text-ink-500'
              }`}
            >
              {authMode === 'signup' ? 'Create account' : 'Sign in'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' ? (
            <>
              <div>
                <label htmlFor="signup-name" className="mb-1.5 block text-sm font-medium text-ink-700">
                  Your name
                </label>
                <Input
                  id="signup-name"
                  name="full_name"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="text-base"
                  placeholder="Name to use in your greetings"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="signup-dob" className="mb-1.5 block text-sm font-medium text-ink-700">
                    Date of birth
                  </label>
                  <Input
                    id="signup-dob"
                    name="date_of_birth"
                    type="date"
                    max={format(new Date(), 'yyyy-MM-dd')}
                    required
                    value={dateOfBirth}
                    onChange={(event) => setDateOfBirth(event.target.value)}
                    className="text-base"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-gender"
                    className="mb-1.5 block text-sm font-medium text-ink-700"
                  >
                    Gender
                  </label>
                  <select
                    id="signup-gender"
                    name="gender"
                    required
                    value={gender}
                    onChange={(event) => setGender(event.target.value)}
                    className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-card px-3 text-base text-ink-900 focus:border-sage-500 focus:outline-none"
                  >
                    <option value="" disabled>
                      Select
                    </option>
                    <option value="woman">Woman</option>
                    <option value="man">Man</option>
                    <option value="non_binary">Non-binary</option>
                    <option value="self_describe">Self-describe</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>
              </div>
              {gender === 'self_describe' ? (
                <div>
                  <label
                    htmlFor="signup-custom-gender"
                    className="mb-1.5 block text-sm font-medium text-ink-700"
                  >
                    Describe your gender
                  </label>
                  <Input
                    id="signup-custom-gender"
                    name="custom_gender"
                    required
                    value={customGender}
                    onChange={(event) => setCustomGender(event.target.value)}
                    className="text-base"
                  />
                </div>
              ) : null}
            </>
          ) : null}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-sm font-medium text-ink-700">
              Email address
            </label>
            <Input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="text-base"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-sm font-medium text-ink-700">
              Password
            </label>
            <Input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              minLength={6}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="text-base"
              placeholder="At least 6 characters"
            />
          </div>

          {feedback ? (
            <p
              role="alert"
              className={`rounded-organic-sm border px-3 py-2.5 text-sm ${
                feedback.tone === 'sage'
                  ? 'border-sage-300 bg-sage-50 text-sage-700'
                  : 'border-peach-300 bg-peach-50 text-peach-700'
              }`}
            >
              {feedback.text}
            </p>
          ) : null}

          <Button type="submit" disabled={busy} className="w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy
              ? 'Please wait…'
              : mode === 'signup'
              ? 'Create account & continue'
              : 'Sign in & continue'}
          </Button>
        </form>
      </section>
    </main>
  );
};
