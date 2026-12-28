import * as React from 'react';
import { differenceInYears, format, isValid, parseISO } from 'date-fns';
import { KeyRound, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { OrganicCard } from '@/components/ui/Card';
import { Input } from '@/components/ui/Inputs';
import { supabase } from '@/lib/supabase';
import { pageTransitionVariants } from '@/lib/motion';
import { useBloomStore } from '@/store/useBloomStore';
import { motion } from 'framer-motion';

const ageFromDob = (dateOfBirth: string) => {
  const dob = parseISO(dateOfBirth);
  if (!isValid(dob) || dob > new Date()) return null;
  return differenceInYears(new Date(), dob);
};

export const ProfilePage: React.FC = () => {
  const setUserName = useBloomStore((state) => state.setUserName);
  const storedName = useBloomStore((state) => state.userName);
  const [name, setName] = React.useState(storedName);
  const [gender, setGender] = React.useState('');
  const [dateOfBirth, setDateOfBirth] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [profileFeedback, setProfileFeedback] = React.useState('');
  const [passwordFeedback, setPasswordFeedback] = React.useState('');

  React.useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (error) {
        console.error('Could not load profile details:', error.message);
        return;
      }
      if (!active) return;
      const metadata = data.user.user_metadata ?? {};
      if (typeof metadata.full_name === 'string') setName(metadata.full_name);
      if (typeof metadata.gender === 'string') setGender(metadata.gender);
      if (typeof metadata.date_of_birth === 'string') {
        setDateOfBirth(metadata.date_of_birth);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileFeedback('');
    const age = ageFromDob(dateOfBirth);
    if (age === null || age < 13 || age > 120) {
      setProfileFeedback('Enter a valid date of birth for an age between 13 and 120.');
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: name.trim(), gender: gender.trim(), date_of_birth: dateOfBirth, age },
      });
      if (error) throw error;
      setUserName(name.trim());
      setProfileFeedback('Your profile has been saved.');
    } catch (error) {
      setProfileFeedback(error instanceof Error ? error.message : 'Could not save your profile.');
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordFeedback('');
    if (newPassword.length < 8) {
      setPasswordFeedback('Choose a password with at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback('The passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback('Your password has been changed.');
    } catch (error) {
      setPasswordFeedback(error instanceof Error ? error.message : 'Could not change your password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="mx-auto max-w-3xl space-y-6"
    >
      <header>
        <p className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sage-600">
          <UserRound className="h-3.5 w-3.5" /> Your account
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-ink-900">Profile & security</h1>
        <p className="mt-1 text-sm text-ink-500">Keep your personal details and sign-in secure.</p>
      </header>

      <OrganicCard>
        <form onSubmit={saveProfile} className="space-y-4">
          <div>
            <h2 className="font-serif text-xl text-ink-900">Personal details</h2>
            <p className="mt-1 text-xs text-ink-500">
              Your age is calculated from your date of birth and updates automatically.
            </p>
          </div>
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium text-ink-700">
              Name
            </label>
            <Input id="profile-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-gender" className="mb-1.5 block text-sm font-medium text-ink-700">
                Gender
              </label>
              <Input
                id="profile-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                placeholder="How would you describe your gender?"
              />
            </div>
            <div>
              <label htmlFor="profile-dob" className="mb-1.5 block text-sm font-medium text-ink-700">
                Date of birth
              </label>
              <Input
                id="profile-dob"
                type="date"
                required
                max={format(new Date(), 'yyyy-MM-dd')}
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
              {ageFromDob(dateOfBirth) !== null ? (
                <p className="mt-1 text-xs text-ink-500">Age: {ageFromDob(dateOfBirth)}</p>
              ) : null}
            </div>
          </div>
          {profileFeedback ? <p role="status" className="text-sm text-ink-600">{profileFeedback}</p> : null}
          <Button type="submit" disabled={busy}>Save profile</Button>
        </form>
      </OrganicCard>

      <OrganicCard>
        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-xl text-ink-900">
              <KeyRound className="h-5 w-5 text-sage-600" /> Change password
            </h2>
            <p className="mt-1 text-xs text-ink-500">Use at least 8 characters.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-password" className="mb-1.5 block text-sm font-medium text-ink-700">
                New password
              </label>
              <Input
                id="profile-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="profile-password-confirm" className="mb-1.5 block text-sm font-medium text-ink-700">
                Confirm new password
              </label>
              <Input
                id="profile-password-confirm"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
          {passwordFeedback ? <p role="status" className="text-sm text-ink-600">{passwordFeedback}</p> : null}
          <Button type="submit" variant="soft" disabled={busy}>Update password</Button>
        </form>
      </OrganicCard>
    </motion.div>
  );
};
