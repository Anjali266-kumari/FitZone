import { useEffect, useState } from 'react';
import {
  Mail,
  Phone,
  Save,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { MEMBER_NAV_ITEMS } from '../data/memberNav';
import { useAuth } from '../hooks/useAuth';
import { changeUserPassword, updateUserProfile } from '../services/userService';
import { getCurrentMembership } from '../services/membershipService';
import { formatDate } from '../utils/formatters';

export default function MyProfilePage() {
  const { user, setUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [activePlanName, setActivePlanName] = useState('');
  const [profileStatus, setProfileStatus] = useState({ type: 'idle', message: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwStatus, setPwStatus] = useState({ type: 'idle', message: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentMembership()
      .then((res) => {
        if (!active) return;
        const curr = res?.data?.currentMembership;
        if (curr?.planSnapshot?.name) {
          setActivePlanName(`${curr.planSnapshot.name} Active`);
        }
      })
      .catch(() => {
        // ignore badge fetch failure
      });
    return () => {
      active = false;
    };
  }, []);

  const initials = (user?.name || 'FZ')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (savingProfile) return;

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const digits = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2 || cleanName.length > 80) {
      setProfileStatus({
        type: 'error',
        message: 'Full name must be between 2 and 80 characters.',
      });
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      setProfileStatus({
        type: 'error',
        message: 'Phone number must contain 10 to 15 digits.',
      });
      return;
    }

    setSavingProfile(true);
    setProfileStatus({ type: 'idle', message: '' });

    try {
      const res = await updateUserProfile({ name: cleanName, phone: cleanPhone });
      if (res?.data?.user) setUser(res.data.user);
      setProfileStatus({
        type: 'success',
        message: res?.message || 'Profile changes saved successfully.',
      });
    } catch (err) {
      setProfileStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Unable to update profile.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (savingPw) return;

    if (!pwForm.currentPassword || pwForm.newPassword.length < 8) {
      setPwStatus({
        type: 'error',
        message: 'Current password and a new password (min 8 characters) are required.',
      });
      return;
    }

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwStatus({
        type: 'error',
        message: 'New passwords do not match.',
      });
      return;
    }

    setSavingPw(true);
    setPwStatus({ type: 'idle', message: '' });

    try {
      const res = await changeUserPassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwStatus({
        type: 'success',
        message: res?.message || 'Password updated successfully.',
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Unable to update password.',
      });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <DashboardLayout navItems={MEMBER_NAV_ITEMS} roleLabel="MEMBER">
      <div>
        <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
          ACCOUNT SETTINGS
        </span>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase mt-1">
          MY PROFILE
        </h1>
      </div>

      {/* Profile Summary Card */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-primary-container border-2 border-primary flex items-center justify-center text-primary font-headline text-headline-md shrink-0">
            {initials}
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              {user?.name}
            </h2>
            <div className="font-mono text-body-sm text-on-surface-variant tabular-nums">
              Joined {formatDate(user?.createdAt)}
            </div>
          </div>
        </div>
        {activePlanName && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container text-on-primary-container border border-primary/40 px-3.5 py-1.5 text-label-sm uppercase tracking-wider">
            {activePlanName}
          </span>
        )}
      </section>

      {/* Edit Profile Form */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 sm:p-8">
        <form onSubmit={handleProfileSubmit} noValidate className="flex flex-col gap-6">
          {profileStatus.type === 'success' && (
            <div
              role="status"
              className="rounded-lg bg-primary-container border border-primary/40 text-on-primary-container p-4 flex items-center gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <span className="text-body-md">{profileStatus.message}</span>
            </div>
          )}

          {profileStatus.type === 'error' && (
            <div
              role="alert"
              className="rounded-lg bg-error-container border border-error/40 text-on-error-container p-4 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-error shrink-0" aria-hidden="true" />
              <span className="text-body-md">{profileStatus.message}</span>
            </div>
          )}

          <label className="flex flex-col gap-2">
            <span className="text-label-md text-on-surface">Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={savingProfile}
              className="w-full rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-3 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-label-md text-on-surface">
              Email Address{' '}
              <span className="text-on-surface-variant font-normal">(Account ID)</span>
            </span>
            <div className="relative flex items-center">
              <Mail
                className="w-5 h-5 absolute left-4 text-on-surface-variant pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="email"
                value={user?.email || ''}
                readOnly
                disabled
                className="w-full rounded-md bg-surface-container-low/60 border border-outline-variant text-on-surface-variant pl-11 pr-4 py-3 text-body-md cursor-not-allowed"
              />
            </div>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-label-md text-on-surface">Phone Number</span>
            <div className="relative flex items-center">
              <Phone
                className="w-5 h-5 absolute left-4 text-on-surface-variant pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                disabled={savingProfile}
                className="w-full rounded-md bg-surface-container-low border border-outline-variant text-on-surface pl-11 pr-4 py-3 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </label>

          <div className="pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-8 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container disabled:opacity-60 transition-colors duration-150 ease-out cursor-pointer"
            >
              {savingProfile ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{savingProfile ? 'SAVING...' : 'SAVE CHANGES'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Change Password Card */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 sm:p-8">
        <h2 className="font-headline text-headline-sm text-on-surface uppercase mb-5">
          CHANGE PASSWORD
        </h2>

        <form onSubmit={handlePasswordSubmit} noValidate className="flex flex-col gap-5">
          {pwStatus.type === 'success' && (
            <div
              role="status"
              className="rounded-lg bg-primary-container border border-primary/40 text-on-primary-container p-4 flex items-center gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <span className="text-body-md">{pwStatus.message}</span>
            </div>
          )}

          {pwStatus.type === 'error' && (
            <div
              role="alert"
              className="rounded-lg bg-error-container border border-error/40 text-on-error-container p-4 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-error shrink-0" aria-hidden="true" />
              <span className="text-body-md">{pwStatus.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <label className="flex flex-col gap-2">
              <span className="text-label-md text-on-surface">Current Password</span>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                disabled={savingPw}
                className="w-full rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-3 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-label-md text-on-surface">New Password</span>
              <input
                type="password"
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                placeholder="Min 8 characters"
                disabled={savingPw}
                className="w-full rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-3 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-label-md text-on-surface">Confirm New Password</span>
              <input
                type="password"
                value={pwForm.confirmPassword}
                onChange={(e) =>
                  setPwForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                disabled={savingPw}
                className="w-full rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-3 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={savingPw}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-surface border border-outline-variant text-on-surface px-7 py-3 font-body text-label-md font-semibold uppercase tracking-wide hover:border-primary hover:text-primary disabled:opacity-60 transition-colors duration-150 ease-out cursor-pointer"
            >
              {savingPw ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{savingPw ? 'UPDATING...' : 'UPDATE PASSWORD'}</span>
            </button>
          </div>
        </form>
      </section>
    </DashboardLayout>
  );
}
