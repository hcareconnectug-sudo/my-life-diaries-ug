import React, {useMemo, useState} from 'react';
import {
  EyeOff,
  KeyRound,
  Lock,
  Package,
  Shield,
  ShieldCheck,
  Stethoscope,
  Truck,
  User,
} from 'lucide-react';
import {SUPPORTED_LANGUAGES, TranslationBundle} from '../i18n/translations';
import {LanguageCode, PrototypeUser, UserRole} from '../types';
import {hashPortalPin} from '../utils/storage';
import {supabase} from '../lib/supabase';

interface PortalSignInScreenProps {
  users: PrototypeUser[];
  language: LanguageCode;
  discreetMode: boolean;
  t: TranslationBundle;
  onLanguageChange: (lang: LanguageCode) => void;
  onToggleDiscreetMode: () => void;
  onSignInSuccess: (user: PrototypeUser, newlyClaimedPinHash?: string) => void;
  onFailedAttempt: (actorCode: string, role: UserRole, reason: string) => void;
}

const PORTAL_CARDS: {
  role: UserRole;
  title: string;
  subtitle: string;
  hintCode: string;
  icon: React.ReactNode;
}[] = [
  {
    role: 'patient',
    title: 'Patient Portal',
    subtitle: 'Treatment check-in, private reminders, clinic locator, appointments & refill PIN.',
    hintCode: 'PAT-1042',
    icon: <User className="w-5 h-5" />,
  },
  {
    role: 'health_worker',
    title: 'Health Worker Portal',
    subtitle: 'Approve facility bookings, flag same-day missed visits, clear refill eligibility.',
    hintCode: 'HW-201',
    icon: <Stethoscope className="w-5 h-5" />,
  },
  {
    role: 'pharmacy',
    title: 'Pharmacy Portal',
    subtitle: 'Dispense clinician-approved refills into unmarked sealed parcels.',
    hintCode: 'PHM-304',
    icon: <Package className="w-5 h-5" />,
  },
  {
    role: 'delivery_agent',
    title: 'Delivery Agent Portal',
    subtitle: 'Accept parcel dispatches and confirm hand-over via 4-digit recipient PIN.',
    hintCode: 'RID-408',
    icon: <Truck className="w-5 h-5" />,
  },
  {
    role: 'administrator',
    title: 'Administrator Portal',
    subtitle: 'Manage role accounts, reset portal PINs, configure slot capacity & audit logs.',
    hintCode: 'ADM-001',
    icon: <Shield className="w-5 h-5" />,
  },
];

function getInitialPortalRole(): UserRole {
  if (typeof window === 'undefined') return 'patient';
  const params = new URLSearchParams(window.location.search);
  const queryPortal = params.get('portal')?.toLowerCase();
  const hashPortal = window.location.hash.replace('#', '').toLowerCase();
  const raw = queryPortal || hashPortal;
  if (raw === 'admin' || raw === 'administrator') return 'administrator';
  if (raw === 'health-worker' || raw === 'health_worker' || raw === 'clinician') return 'health_worker';
  if (raw === 'pharmacy') return 'pharmacy';
  if (raw === 'delivery' || raw === 'delivery_agent' || raw === 'courier') return 'delivery_agent';
  return 'patient';
}

export const PortalSignInScreen: React.FC<PortalSignInScreenProps> = ({
  users,
  language,
  discreetMode,
  t,
  onLanguageChange,
  onToggleDiscreetMode,
  onSignInSuccess,
  onFailedAttempt,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(getInitialPortalRole);
  const roleUsers = useMemo(
    () => users.filter((u) => u.role === selectedRole),
    [users, selectedRole]
  );

  const [userCodeInput, setUserCodeInput] = useState<string>(() => {
    const initialRole = getInitialPortalRole();
    const first = users.find((u) => u.role === initialRole);
    return first?.code ?? 'PAT-1042';
  });
  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const matchedUser = users.find(
    (u) => u.code.toUpperCase() === userCodeInput.trim().toUpperCase() && u.role === selectedRole
  );
  const needsPinSetup = Boolean(matchedUser && !matchedUser.pinHash);

  const handleSelectPortal = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg(null);
    setPinInput('');
    setConfirmPinInput('');
    const first = users.find((u) => u.role === role);
    setUserCodeInput(first?.code ?? '');
  };

  const handleSelectUserChip = (code: string) => {
    setUserCodeInput(code);
    setPinInput('');
    setConfirmPinInput('');
    setErrorMsg(null);
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const code = userCodeInput.trim().toUpperCase();

    if (!code) {
      setErrorMsg('Enter your assigned user ID to continue.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Check the account ID against Supabase
      const {data, error} = await supabase.rpc(
        'verify_portal_account',
        {p_account_id: code}
      );

      if (error) {
        console.error('Supabase account verification failed:', error);
        setErrorMsg('Unable to verify your account. Please try again.');
        return;
      }

      // Match Supabase roles to My Life Diaries roles
      const roleMap: Record<string, UserRole> = {
        'Patient': 'patient',
        'Healthcare Worker': 'health_worker',
        'Pharmacist': 'pharmacy',
        'RID': 'delivery_agent',
        'Admin': 'administrator',
      };

      const registeredRole =
        typeof data === 'string' ? roleMap[data] : undefined;

      if (!registeredRole || registeredRole !== selectedRole) {
        onFailedAttempt(code, selectedRole, 'Account not registered for this portal');
        setErrorMsg('This account is not registered for the selected portal.');
        return;
      }

      // Find the matching existing local account
      const user = users.find(
        (u) => u.code.toUpperCase() === code && u.role === selectedRole
      );

      if (!user) {
        setErrorMsg('Account details are unavailable. Please contact the Administrator.');
        return;
      }

      if (!user.active) {
        onFailedAttempt(user.code, selectedRole, 'Suspended account sign-in blocked');
        setErrorMsg('This account is suspended by an Administrator.');
        return;
      }

      // Preserve the existing patient quick-entry option
      if (selectedRole === 'patient' && !user.pinHash && !pinInput.trim()) {
        onSignInSuccess(user);
        return;
      }

      const cleanPin = pinInput.replace(/\D/g, '');

      if (cleanPin.length !== 4) {
        setErrorMsg('Enter a 4-digit portal PIN.');
        return;
      }

      if (!user.pinHash) {
        if (confirmPinInput.replace(/\D/g, '') !== cleanPin) {
          setErrorMsg('Both 4-digit PIN entries must match to claim this account.');
          return;
        }

        const newHash = await hashPortalPin(user.code, cleanPin);
        onSignInSuccess(user, newHash);
      } else {
        const attemptHash = await hashPortalPin(user.code, cleanPin);

        if (attemptHash !== user.pinHash) {
          onFailedAttempt(user.code, selectedRole, 'Incorrect portal PIN');
          setErrorMsg('Incorrect 4-digit portal PIN. Try again or ask an Admin to reset it.');
          return;
        }

        onSignInSuccess(user);
      }
    } catch (err) {
      console.error('Sign-in error:', err);
      setErrorMsg('A sign-in error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };


  const activePortalMeta = PORTAL_CARDS.find((c) => c.role === selectedRole)!;

  return (
    <div className="min-h-screen bg-[#F3F6F4] text-[#13201B]">
      <header className="h-14 bg-white/95 backdrop-blur-md border-b border-[#DCE3DE]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="text-base sm:text-lg font-display font-bold tracking-tight text-[#13201B]">
            {discreetMode ? t.brandDiscreet : t.brandPublic}
          </div>

          <div className="flex items-center gap-2.5">
            <div
              role="group"
              aria-label="Language selection"
              className="hidden sm:inline-flex items-center gap-1 p-1 bg-[#F3F6F4] rounded-xl border border-[#DCE3DE]"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === lang.code
                      ? 'bg-[#145C48] text-white'
                      : 'text-[#46564F] hover:text-[#13201B]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleDiscreetMode}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                discreetMode
                  ? 'bg-[#145C48] text-white hover:bg-[#0F4637]'
                  : 'bg-[#13201B] text-white hover:bg-stone-800'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
              <span>{discreetMode ? t.showCare : t.quickHide}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#145C48]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Role-Isolated Access · Offline-Ready Uganda Health Companion</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#13201B] text-balance">
            {discreetMode ? 'Sign in to Your Private Workspace' : 'Select Your Role Portal to Sign In'}
          </h1>
          <p className="text-sm text-[#46564F] max-w-2xl leading-relaxed">
            Each user role signs into a strictly separated interface. Patients only access personal care, bookings, clinics, and support; clinical, pharmacy, delivery, and administrator dashboards require role sign-in.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Individual Portal Selector */}
          <div className="lg:col-span-5 space-y-2.5">
            {PORTAL_CARDS.map((card) => {
              const isSelected = selectedRole === card.role;
              return (
                <button
                  key={card.role}
                  type="button"
                  onClick={() => handleSelectPortal(card.role)}
                  className={`w-full text-left rounded-2xl border p-4 transition-colors flex items-start gap-3.5 cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#145C48] shadow-xs'
                      : 'bg-white/70 border-[#DCE3DE] hover:bg-white'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#145C48] text-white'
                        : 'bg-[#E8EFEA] text-[#145C48]'
                    }`}
                  >
                    {card.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#13201B]">{card.title}</div>
                    <div className="mt-0.5 text-xs text-[#46564F] leading-relaxed">
                      {card.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Dedicated Sign-In Card for Selected Role */}
          <section className="lg:col-span-7 rounded-3xl bg-white border border-[#DCE3DE] p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#145C48]/10 text-[#145C48] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-[#13201B]">{activePortalMeta.title}</h2>
                <p className="mt-1 text-xs text-[#46564F] leading-relaxed">
                  {activePortalMeta.subtitle}
                </p>
              </div>
            </div>

            {roleUsers.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#46564F]">
                  Registered accounts for this portal
                </div>
                <div className="flex flex-wrap gap-2">
                  {roleUsers.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSelectUserChip(u.code)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-mono transition-colors whitespace-nowrap cursor-pointer ${
                        userCodeInput.trim().toUpperCase() === u.code
                          ? 'bg-[#145C48] border-[#145C48] text-white'
                          : 'bg-[#F3F6F4] border-[#DCE3DE] text-[#13201B] hover:border-[#145C48]/40'
                      }`}
                    >
                      {u.code} {!u.active ? '(Suspended)' : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <label className="block">
                <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                  Assigned User ID
                </span>
                <input
                  type="text"
                  required
                  value={userCodeInput}
                  onChange={(e) => {
                    setUserCodeInput(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder={`e.g. ${activePortalMeta.hintCode}`}
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-mono text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                />
              </label>

              {matchedUser && (
                <div className="rounded-2xl bg-[#E8EFEA] border border-[#DCE3DE] px-4 py-3 text-xs text-[#13201B] flex items-center justify-between gap-3">
                  <span>{matchedUser.displayLabel}</span>
                  <span className="font-mono text-[#145C48] shrink-0">
                    {matchedUser.pinHash ? 'PIN protected' : 'First-run PIN setup'}
                  </span>
                </div>
              )}

              <label className="block">
                <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                  {needsPinSetup
                    ? selectedRole === 'patient'
                      ? 'Create 4-digit PIN (Optional — leave blank for direct offline entry)'
                      : 'Create Your 4-digit Portal PIN (First-run setup)'
                    : 'Enter 4-digit Portal PIN'}
                </span>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    required={selectedRole !== 'patient' || Boolean(matchedUser?.pinHash)}
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setErrorMsg(null);
                    }}
                    placeholder="4 digits"
                    className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white pl-10 pr-4 text-sm font-mono tracking-widest text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                  />
                </div>
              </label>

              {needsPinSetup && (selectedRole !== 'patient' || pinInput.length > 0) && (
                <label className="block">
                  <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                    Confirm 4-digit Portal PIN
                  </span>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={confirmPinInput}
                    onChange={(e) => {
                      setConfirmPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setErrorMsg(null);
                    }}
                    placeholder="Re-enter 4 digits"
                    className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-mono tracking-widest text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                  />
                </label>
              )}

              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                >
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[46px] rounded-xl bg-[#145C48] text-white text-sm font-medium hover:bg-[#0F4637] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Verifying...' : `Enter ${activePortalMeta.title}`}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
};
