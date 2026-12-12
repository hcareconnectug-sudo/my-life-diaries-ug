import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Bell,
  CalendarCheck2,
  CalendarRange,
  EyeOff,
  HeartHandshake,
  Lock,
  LogOut,
  MapPin,
  MessageSquareText,
  Package,
  Shield,
  Stethoscope,
  Truck,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import {BookingsDeliveryView} from './components/BookingsDeliveryView';
import {ClinicsView} from './components/ClinicsView';
import {NonVerbalCommAid} from './components/NonVerbalCommAid';
import {PinLockScreen} from './components/PinLockScreen';
import {PortalSignInScreen} from './components/PortalSignInScreen';
import {RemindersView} from './components/RemindersView';
import {
  AdminDashboard,
  DeliveryAgentView,
  HealthWorkerDashboard,
  PharmacyView,
} from './components/RoleWorkspaces';
import {SupportView} from './components/SupportView';
import {TodayView} from './components/TodayView';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {SUPPORTED_LANGUAGES, TRANSLATIONS} from './i18n/translations';
import {
  AppStatePayload,
  AppTab,
  AppointmentBooking,
  AuditLogEntry,
  CareSettings,
  CustomQuickPhrase,
  DiscreetNotification,
  JournalEntry,
  LanguageCode,
  PrototypeUser,
  RefillDeliveryRequest,
  ReminderItem,
  SavedClinic,
  UserRole,
} from './types';
import {getTodayISO, loadAppState, saveAppState} from './utils/storage';

const ROLE_OPTIONS: {id: UserRole; label: string; defaultCode: string}[] = [
  {id: 'patient', label: 'Patient', defaultCode: 'PAT-1042'},
  {id: 'health_worker', label: 'Health Worker', defaultCode: 'HW-201'},
  {id: 'pharmacy', label: 'Pharmacy', defaultCode: 'PHM-304'},
  {id: 'delivery_agent', label: 'Delivery Agent', defaultCode: 'RID-408'},
  {id: 'administrator', label: 'Admin', defaultCode: 'ADM-001'},
];

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Ignore audio context restrictions
  }
}

export default function App() {
  const [state, setState] = useState<AppStatePayload>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [staffSection, setStaffSection] = useState<'workspace' | 'clinics' | 'support'>('workspace');
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const initial = loadAppState();
    return initial.settings.pinEnabled;
  });
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [inAppAlert, setInAppAlert] = useState<{title: string; body: string} | null>(null);
  const [showCommAidModal, setShowCommAidModal] = useState(false);
  const [commAidInitialTool, setCommAidInitialTool] = useState<'phrases' | 'chat' | 'safety'>(
    'phrases'
  );
  const [handoverCard, setHandoverCard] = useState<{
    text: string;
    metaLabel?: string;
    pinCode?: string;
  } | null>(null);
  const firedMinutesRef = useRef<Record<string, boolean>>({});
  const isOnline = useOnlineStatus();

  const t = TRANSLATIONS[state.settings.language] ?? TRANSLATIONS.en;
  const discreet = state.settings.discreetMode;
  const activeRole = state.settings.activeRole;

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const onStorageSync = (e: StorageEvent) => {
      if (e.key === 'hiv_care_connect_vault_v2') {
        const refreshed = loadAppState();
        setState((prev) => ({
          ...refreshed,
          settings: {
            ...refreshed.settings,
            isAuthenticated: prev.settings.isAuthenticated,
            activeRole: prev.settings.activeRole,
            activeUserCode: prev.settings.activeUserCode,
          },
        }));
      }
    };
    window.addEventListener('storage', onStorageSync);
    return () => window.removeEventListener('storage', onStorageSync);
  }, []);

  useEffect(() => {
    document.title = discreet ? t.brandDiscreet : t.brandPublic;
  }, [discreet, t.brandDiscreet, t.brandPublic]);

  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const appendAudit = (
    prev: AppStatePayload,
    action: string,
    targetId: string,
    actorOverride?: {code: string; role: UserRole}
  ): AuditLogEntry[] => {
    const entry: AuditLogEntry = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      timestamp: new Date().toISOString(),
      actorCode: actorOverride?.code ?? prev.settings.activeUserCode,
      role: actorOverride?.role ?? prev.settings.activeRole,
      action,
      targetId,
    };
    return [entry, ...prev.auditLogs].slice(0, 60);
  };

  const triggerDiscreetAlert = useCallback((title: string, body: string) => {
    playGentleChime();
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([180, 90, 180]);
      } catch {
        // Ignore unsupported vibration environments
      }
    }
    setInAppAlert({title, body});
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/pwa-192x192.png',
          silent: false,
        });
      } catch {
        // Fallback already shown via in-app toast
      }
    }
  }, []);

  // Check active reminders every 30 seconds while open
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const hhmm = `${hh}:${mm}`;
      const todayISO = getTodayISO();

      for (const item of state.reminders) {
        if (!item.enabled) continue;
        if (item.time !== hhmm) continue;
        if (item.date && item.date !== todayISO) continue;
        const fireKey = `${item.id}:${todayISO}:${hhmm}`;
        if (firedMinutesRef.current[fireKey]) continue;
        firedMinutesRef.current[fireKey] = true;

        const label = discreet || item.discreetEnabled ? item.discreetTitle : item.title;
        triggerDiscreetAlert(
          discreet ? t.brandDiscreet : t.brandPublic,
          `${label} (${item.time})`
        );
      }
    };

    const timer = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(timer);
  }, [state.reminders, discreet, t.brandDiscreet, t.brandPublic, triggerDiscreetAlert]);

  const handleSignInSuccess = (user: PrototypeUser, newlyClaimedPinHash?: string) => {
    setActiveTab('today');
    setStaffSection('workspace');
    setState((prev) => ({
      ...prev,
      users: newlyClaimedPinHash
        ? prev.users.map((u) => (u.id === user.id ? {...u, pinHash: newlyClaimedPinHash} : u))
        : prev.users,
      settings: {
        ...prev.settings,
        activeRole: user.role,
        activeUserCode: user.code,
        isAuthenticated: true,
      },
      auditLogs: appendAudit(
        prev,
        newlyClaimedPinHash
          ? `Claimed portal PIN and signed in (${user.role})`
          : `Signed in to ${user.role} portal`,
        user.code,
        {code: user.code, role: user.role}
      ),
    }));
  };

  const handleFailedSignIn = (actorCode: string, role: UserRole, reason: string) => {
    setState((prev) => ({
      ...prev,
      auditLogs: appendAudit(prev, reason, actorCode || 'UNKNOWN', {
        code: actorCode || 'UNKNOWN',
        role,
      }),
    }));
  };

  const handleSignOut = () => {
    setActiveTab('today');
    setStaffSection('workspace');
    setState((prev) => ({
      ...prev,
      settings: {...prev.settings, isAuthenticated: false},
      auditLogs: appendAudit(prev, 'Signed out of portal session', prev.settings.activeUserCode),
    }));
  };

  const handleToggleDose = (date: string, slot: 'morning' | 'evening') => {
    setState((prev) => {
      const existing = prev.doseLogs[date] ?? {
        date,
        morningTaken: false,
        eveningTaken: false,
        updatedAt: new Date().toISOString(),
      };
      const updated = {
        ...existing,
        morningTaken: slot === 'morning' ? !existing.morningTaken : existing.morningTaken,
        eveningTaken: slot === 'evening' ? !existing.eveningTaken : existing.eveningTaken,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        doseLogs: {...prev.doseLogs, [date]: updated},
      };
    });
  };

  const handleUpdateSchedule = (doseSchedule: CareSettings['doseSchedule']) => {
    setState((prev) => ({
      ...prev,
      settings: {...prev.settings, doseSchedule},
    }));
  };

  const handleLanguageChange = (language: LanguageCode) => {
    setState((prev) => ({
      ...prev,
      settings: {...prev.settings, language},
    }));
  };

  const handleToggleDiscreetMode = () => {
    setState((prev) => ({
      ...prev,
      settings: {...prev.settings, discreetMode: !prev.settings.discreetMode},
    }));
  };

  const handleToggleNonVerbalMode = () => {
    setState((prev) => ({
      ...prev,
      settings: {...prev.settings, nonVerbalMode: !prev.settings.nonVerbalMode},
    }));
  };

  const handleAddCustomPhrase = (phrase: CustomQuickPhrase) => {
    setState((prev) => ({
      ...prev,
      customPhrases: [phrase, ...prev.customPhrases],
    }));
  };

  const handleDeleteCustomPhrase = (id: string) => {
    setState((prev) => ({
      ...prev,
      customPhrases: prev.customPhrases.filter((p) => p.id !== id),
    }));
  };

  const handleAddReminder = (reminder: ReminderItem) => {
    setState((prev) => ({
      ...prev,
      reminders: [reminder, ...prev.reminders],
    }));
  };

  const handleToggleReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? {...r, enabled: !r.enabled} : r)),
    }));
  };

  const handleToggleReminderDiscreet = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? {...r, discreetEnabled: !r.discreetEnabled} : r
      ),
    }));
  };

  const handleDeleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  };

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setInAppAlert({
        title: discreet ? t.brandDiscreet : t.brandPublic,
        body: 'In-app reminders and .ics calendar export are ready on this browser.',
      });
      return;
    }
    const permission = await Notification.requestPermission();
    const granted = permission === 'granted';
    setState((prev) => ({
      ...prev,
      settings: {...prev.settings, notificationsEnabled: granted},
    }));
    if (granted) {
      triggerDiscreetAlert(
        discreet ? t.brandDiscreet : t.brandPublic,
        'Morning Water & Routine — discreet alerts active.'
      );
    }
  };

  const handleSendTestNotification = () => {
    const first = state.reminders.find((r) => r.enabled);
    const body = first
      ? discreet || first.discreetEnabled
        ? first.discreetTitle
        : first.title
      : 'Morning Water & Routine';
    triggerDiscreetAlert(
      discreet ? t.brandDiscreet : t.brandPublic,
      `${body} · ${first?.time ?? '08:00'}`
    );
  };

  const handleSaveClinic = (clinic: SavedClinic) => {
    setState((prev) => ({
      ...prev,
      savedClinics: [clinic, ...prev.savedClinics.filter((c) => c.id !== clinic.id)],
    }));
  };

  const handleDeleteClinic = (id: string) => {
    setState((prev) => ({
      ...prev,
      savedClinics: prev.savedClinics.filter((c) => c.id !== id),
    }));
  };

  const handleAddJournal = (entry: JournalEntry) => {
    setState((prev) => ({
      ...prev,
      journal: [entry, ...prev.journal],
    }));
  };

  const handleDeleteJournal = (id: string) => {
    setState((prev) => ({
      ...prev,
      journal: prev.journal.filter((j) => j.id !== id),
    }));
  };

  const handleUpdatePin = (pinEnabled: boolean, pinCode: string) => {
    setState((prev) => ({
      ...prev,
      settings: {...prev.settings, pinEnabled, pinCode},
    }));
  };

  // Proposal Workflow Handlers (Bookings, Approvals, Pharmacy, PIN Delivery, Admin)
  const handleBookAppointment = (booking: AppointmentBooking) => {
    setState((prev) => {
      const notif: DiscreetNotification = {
        id: `NTF-${Date.now()}`,
        recipientCode: booking.patientCode,
        message: `Your scheduled visit request (${booking.id}) for ${booking.date} at ${booking.slotTime} has been received.`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        appointments: [booking, ...prev.appointments],
        discreetNotifications: [notif, ...prev.discreetNotifications],
        auditLogs: appendAudit(prev, `Booked facility slot ${booking.date} ${booking.slotTime}`, booking.id),
      };
    });
  };

  const handleRescheduleAppointment = (id: string, newDate: string, newSlot: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? {...a, date: newDate, slotTime: newSlot, status: 'rescheduled'} : a
      ),
      auditLogs: appendAudit(prev, `Rescheduled visit to ${newDate} ${newSlot}`, id),
    }));
  };

  const handleCancelAppointment = (id: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.filter((a) => a.id !== id),
      auditLogs: appendAudit(prev, 'Cancelled scheduled appointment', id),
    }));
  };

  const handleRequestRefill = (req: RefillDeliveryRequest) => {
    setState((prev) => ({
      ...prev,
      refills: [req, ...prev.refills],
      auditLogs: appendAudit(prev, `Submitted discreet refill request (${req.deliveryMethod})`, req.id),
    }));
  };

  const handleMarkNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      discreetNotifications: prev.discreetNotifications.map((n) => ({...n, read: true})),
    }));
  };

  const handleUpdateAppointmentStatus = (id: string, status: AppointmentBooking['status']) => {
    setState((prev) => {
      const target = prev.appointments.find((a) => a.id === id);
      const notifMsg =
        status === 'approved'
          ? `Your scheduled check-in (${id}) on ${target?.date ?? ''} at ${target?.slotTime ?? ''} is confirmed.`
          : status === 'missed'
            ? `Check-in notice: We missed you on ${target?.date ?? ''}. Please pick a convenient new slot when ready.`
            : `Update on your request (${id}): status changed to ${status}.`;

      const notif: DiscreetNotification = {
        id: `NTF-${Date.now()}`,
        recipientCode: target?.patientCode ?? 'PAT-1042',
        message: notifMsg,
        timestamp: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        appointments: prev.appointments.map((a) => (a.id === id ? {...a, status} : a)),
        discreetNotifications: [notif, ...prev.discreetNotifications],
        auditLogs: appendAudit(prev, `Updated appointment status to ${status}`, id),
      };
    });
  };

  const handleApproveRefill = (id: string, approve: boolean) => {
    setState((prev) => {
      const nextStatus = approve ? 'approved' : 'rejected';
      const target = prev.refills.find((r) => r.id === id);
      const notif: DiscreetNotification = {
        id: `NTF-${Date.now()}`,
        recipientCode: target?.patientCode ?? 'PAT-1042',
        message: approve
          ? `Your scheduled parcel (${id}) has been cleared for plain packaging.`
          : `Parcel (${id}) requires a brief clinic check-in before preparation.`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        refills: prev.refills.map((r) =>
          r.id === id ? {...r, status: nextStatus, updatedAt: new Date().toISOString()} : r
        ),
        discreetNotifications: [notif, ...prev.discreetNotifications],
        auditLogs: appendAudit(
          prev,
          approve ? 'Approved refill eligibility for pharmacy' : 'Placed refill on clinic review hold',
          id
        ),
      };
    });
  };

  const handleMarkPacked = (id: string) => {
    setState((prev) => {
      const target = prev.refills.find((r) => r.id === id);
      const notif: DiscreetNotification = {
        id: `NTF-${Date.now()}`,
        recipientCode: target?.patientCode ?? 'PAT-1042',
        message: `Your scheduled parcel (${id}) is packed in a plain seal and ready for dispatch.`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        refills: prev.refills.map((r) =>
          r.id === id ? {...r, status: 'packed', updatedAt: new Date().toISOString()} : r
        ),
        discreetNotifications: [notif, ...prev.discreetNotifications],
        auditLogs: appendAudit(prev, 'Marked plain sealed package ready', id),
      };
    });
  };

  const handleAcceptDeliveryTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      refills: prev.refills.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'dispatched',
              assignedAgentCode: prev.settings.activeUserCode,
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
      auditLogs: appendAudit(prev, 'Accepted parcel dispatch task', id),
    }));
  };

  const handleConfirmPinDelivery = (id: string, pinAttempt: string): boolean => {
    const target = state.refills.find((r) => r.id === id);
    if (!target || target.handoverPin !== pinAttempt) {
      setState((prev) => ({
        ...prev,
        auditLogs: appendAudit(prev, 'Failed one-time PIN verification attempt', id),
      }));
      return false;
    }

    setState((prev) => {
      const notif: DiscreetNotification = {
        id: `NTF-${Date.now()}`,
        recipientCode: target.patientCode,
        message: `Parcel (${id}) hand-over confirmed with one-time PIN.`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      return {
        ...prev,
        refills: prev.refills.map((r) =>
          r.id === id ? {...r, status: 'delivered', updatedAt: new Date().toISOString()} : r
        ),
        discreetNotifications: [notif, ...prev.discreetNotifications],
        auditLogs: appendAudit(prev, 'Confirmed parcel hand-over with one-time PIN', id),
      };
    });
    return true;
  };

  const handleAddUser = (user: PrototypeUser) => {
    setState((prev) => ({
      ...prev,
      users: [user, ...prev.users],
      auditLogs: appendAudit(prev, `Created role account (${user.role})`, user.code),
    }));
  };

  const handleToggleUserActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? {...u, active: !u.active} : u)),
      auditLogs: appendAudit(prev, 'Toggled user account active status', id),
    }));
  };

  const handleResetUserPin = (id: string) => {
    setState((prev) => {
      const target = prev.users.find((u) => u.id === id);
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === id ? {...u, pinHash: undefined} : u)),
        auditLogs: appendAudit(prev, 'Reset portal PIN for user account', target?.code ?? id),
      };
    });
  };

  const handleUpdateSlotCapacity = (time: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      slotConfigs: prev.slotConfigs.map((s) =>
        s.time === time ? {...s, capacity: Math.max(1, Math.min(12, s.capacity + delta))} : s
      ),
      auditLogs: appendAudit(prev, `Updated slot capacity (${delta > 0 ? '+1' : '-1'})`, time),
    }));
  };

  if (isLocked && state.settings.pinEnabled && state.settings.pinCode.length === 4) {
    return (
      <PinLockScreen
        expectedPin={state.settings.pinCode}
        t={t}
        onUnlock={() => setIsLocked(false)}
      />
    );
  }

  if (!state.settings.isAuthenticated) {
    return (
      <PortalSignInScreen
        users={state.users}
        language={state.settings.language}
        discreetMode={discreet}
        t={t}
        onLanguageChange={handleLanguageChange}
        onToggleDiscreetMode={handleToggleDiscreetMode}
        onSignInSuccess={handleSignInSuccess}
        onFailedAttempt={handleFailedSignIn}
      />
    );
  }

  const patientNavItems: {id: AppTab; label: string; icon: React.ReactNode}[] = [
    {id: 'today', label: t.navToday, icon: <CalendarCheck2 className="w-5 h-5" />},
    {id: 'bookings', label: t.navBookings, icon: <CalendarRange className="w-5 h-5" />},
    {id: 'reminders', label: t.navReminders, icon: <Bell className="w-5 h-5" />},
    {id: 'clinics', label: t.navClinics, icon: <MapPin className="w-5 h-5" />},
    {id: 'support', label: t.navSupport, icon: <HeartHandshake className="w-5 h-5" />},
  ];

  const roleHeaderIcon =
    activeRole === 'patient' ? (
      <User className="w-4 h-4 text-[#145C48] shrink-0" />
    ) : activeRole === 'health_worker' ? (
      <Stethoscope className="w-4 h-4 text-[#145C48] shrink-0" />
    ) : activeRole === 'pharmacy' ? (
      <Package className="w-4 h-4 text-[#145C48] shrink-0" />
    ) : activeRole === 'delivery_agent' ? (
      <Truck className="w-4 h-4 text-[#145C48] shrink-0" />
    ) : (
      <Shield className="w-4 h-4 text-[#145C48] shrink-0" />
    );

  const activeRoleLabel = ROLE_OPTIONS.find((r) => r.id === activeRole)?.label ?? 'Patient';

  return (
    <div className="min-h-screen bg-[#F3F6F4] text-[#13201B] pb-24 md:pb-12">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Navigation Bar: strictly 3 zones */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#DCE3DE]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              if (activeRole === 'patient') setActiveTab('today');
              else setStaffSection('workspace');
            }}
            className="text-base sm:text-lg font-display font-bold tracking-tight text-[#13201B] whitespace-nowrap shrink-0 cursor-pointer"
                    >
            <img
              src={`${import.meta.env.BASE_URL}mld-logo.svg`}
              alt="My Life Diaries"
              className="h-10 w-auto max-w-[180px] object-contain"
            />
          </button>

          {activeRole === 'patient' ? (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#46564F]">
              {patientNavItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === item.id
                      ? 'border-[#145C48] text-[#13201B]'
                      : 'border-transparent hover:text-[#13201B] hover:border-stone-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          ) : (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#46564F]">
              <button
                type="button"
                onClick={() => setStaffSection('workspace')}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  staffSection === 'workspace'
                    ? 'border-[#145C48] text-[#13201B]'
                    : 'border-transparent hover:text-[#13201B]'
                }`}
              >
                {roleHeaderIcon}
                <span>
                  {ROLE_OPTIONS.find((r) => r.id === activeRole)?.label} Workspace
                </span>
              </button>
              {activeRole !== 'delivery_agent' && activeRole !== 'pharmacy' && (
                <>
                  <button
                    type="button"
                    onClick={() => setStaffSection('clinics')}
                    className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      staffSection === 'clinics'
                        ? 'border-[#145C48] text-[#13201B]'
                        : 'border-transparent hover:text-[#13201B]'
                    }`}
                  >
                    {t.navClinics}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStaffSection('support')}
                    className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      staffSection === 'support'
                        ? 'border-[#145C48] text-[#13201B]'
                        : 'border-transparent hover:text-[#13201B]'
                    }`}
                  >
                    {t.navSupport}
                  </button>
                </>
              )}
              {activeRole === 'pharmacy' && (
                <button
                  type="button"
                  onClick={() => setStaffSection('clinics')}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    staffSection === 'clinics'
                      ? 'border-[#145C48] text-[#13201B]'
                      : 'border-transparent hover:text-[#13201B]'
                  }`}
                >
                  {t.navClinics}
                </button>
              )}
            </nav>
          )}

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleDiscreetMode}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                discreet
                  ? 'bg-[#145C48] text-white hover:bg-[#0F4637]'
                  : 'bg-[#13201B] text-white hover:bg-stone-800'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
              <span>{discreet ? t.showCare : t.quickHide}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Isolated Session Bar: Active Account Identity + Language + App Lock + Sign Out */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-3 px-3.5 py-2 bg-white rounded-xl border border-[#DCE3DE] self-start">
          {roleHeaderIcon}
          <span className="text-xs font-medium text-[#13201B]">
            <span className="font-mono font-semibold">{state.settings.activeUserCode}</span>
            <span aria-hidden="true" className="mx-1.5 text-[#46564F]">·</span>
            <span className="text-[#46564F]">{activeRoleLabel} View</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center gap-1 p-1 bg-white rounded-xl border border-[#DCE3DE] overflow-x-auto max-w-full"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleLanguageChange(lang.code)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  state.settings.language === lang.code
                    ? 'bg-[#145C48] text-white'
                    : 'text-[#46564F] hover:text-[#13201B]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {activeRole === 'patient' && (
            <button
              type="button"
              onClick={() => {
                setHandoverCard(null);
                setCommAidInitialTool('phrases');
                setShowCommAidModal(true);
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                state.settings.nonVerbalMode
                  ? 'bg-[#145C48] border-[#145C48] text-white hover:bg-[#0F4637]'
                  : 'border-stone-300 bg-white text-[#13201B] hover:bg-stone-50'
              }`}
            >
              <MessageSquareText
                className={`w-3.5 h-3.5 shrink-0 ${
                  state.settings.nonVerbalMode ? 'text-white' : 'text-[#145C48]'
                }`}
              />
              <span>Speech-Free Aid</span>
            </button>
          )}

          {activeRole === 'patient' && state.settings.pinEnabled && state.settings.pinCode.length === 4 && (
            <button
              type="button"
              onClick={() => setIsLocked(true)}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-stone-300 bg-white text-xs font-medium text-[#13201B] inline-flex items-center gap-1.5 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
              <span>{t.privacyLock}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-stone-300 bg-white text-xs font-medium text-[#13201B] inline-flex items-center gap-1.5 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#46564F] shrink-0" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Offline Status Banner */}
      {!isOnline && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-amber-900">
            <WifiOff className="w-4 h-4 shrink-0 text-amber-700" />
            <span>{t.offlineBanner}</span>
          </div>
        </div>
      )}

      {/* In-App Discreet Reminder Alert Toast */}
      {inAppAlert && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
          <div
            role="status"
            className="rounded-2xl bg-[#13201B] text-white px-5 py-3.5 flex items-center justify-between gap-4 shadow-lg"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Bell className="w-4 h-4 text-[#D9ECE3] shrink-0" />
              <div className="text-sm truncate">
                <span className="font-semibold">{inAppAlert.title}</span>
                <span className="mx-2 text-white/50">·</span>
                <span className="text-white/90">{inAppAlert.body}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInAppAlert(null)}
              aria-label="Dismiss reminder"
              className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-white/10 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeRole === 'patient' ? (
          <>
            {activeTab === 'today' && (
              <TodayView
                state={state}
                t={t}
                onToggleDose={handleToggleDose}
                onUpdateSchedule={handleUpdateSchedule}
                onRestoreState={setState}
                onNavigateTab={setActiveTab}
                onToggleNonVerbalMode={handleToggleNonVerbalMode}
                onOpenCommAid={(tool = 'phrases') => {
                  setHandoverCard(null);
                  setCommAidInitialTool(tool);
                  setShowCommAidModal(true);
                }}
                onOpenQuickCard={(card) => {
                  setHandoverCard(card);
                  setCommAidInitialTool('phrases');
                  setShowCommAidModal(true);
                }}
              />
            )}

            {activeTab === 'bookings' && (
              <BookingsDeliveryView
                patientCode={state.settings.activeUserCode}
                discreetMode={discreet}
                nonVerbalMode={state.settings.nonVerbalMode}
                appointments={state.appointments}
                refills={state.refills}
                slotConfigs={state.slotConfigs}
                savedClinics={state.savedClinics}
                notifications={state.discreetNotifications}
                onBookAppointment={handleBookAppointment}
                onRescheduleAppointment={handleRescheduleAppointment}
                onCancelAppointment={handleCancelAppointment}
                onRequestRefill={handleRequestRefill}
                onMarkNotificationsRead={handleMarkNotificationsRead}
                onOpenHandoverCard={(card) => {
                  setHandoverCard(card);
                  setCommAidInitialTool('phrases');
                  setShowCommAidModal(true);
                }}
              />
            )}

            {activeTab === 'reminders' && (
              <RemindersView
                reminders={state.reminders}
                discreetMode={discreet}
                notificationsEnabled={state.settings.notificationsEnabled}
                t={t}
                onAddReminder={handleAddReminder}
                onToggleReminder={handleToggleReminder}
                onToggleDiscreet={handleToggleReminderDiscreet}
                onDeleteReminder={handleDeleteReminder}
                onEnableNotifications={handleEnableNotifications}
                onSendTestNotification={handleSendTestNotification}
              />
            )}

            {activeTab === 'clinics' && (
              <ClinicsView
                isOnline={isOnline}
                savedClinics={state.savedClinics}
                t={t}
                onSaveClinic={handleSaveClinic}
                onDeleteClinic={handleDeleteClinic}
              />
            )}

            {activeTab === 'support' && (
              <SupportView
                t={t}
                language={state.settings.language}
                discreetMode={discreet}
                nonVerbalMode={state.settings.nonVerbalMode}
                patientCode={state.settings.activeUserCode}
                customPhrases={state.customPhrases}
                journal={state.journal}
                pinEnabled={state.settings.pinEnabled}
                pinCode={state.settings.pinCode}
                onToggleNonVerbalMode={handleToggleNonVerbalMode}
                onAddCustomPhrase={handleAddCustomPhrase}
                onDeleteCustomPhrase={handleDeleteCustomPhrase}
                onAddJournal={handleAddJournal}
                onDeleteJournal={handleDeleteJournal}
                onUpdatePin={handleUpdatePin}
              />
            )}
          </>
        ) : staffSection === 'clinics' && activeRole !== 'delivery_agent' ? (
          <ClinicsView
            isOnline={isOnline}
            savedClinics={state.savedClinics}
            t={t}
            onSaveClinic={handleSaveClinic}
            onDeleteClinic={handleDeleteClinic}
          />
        ) : staffSection === 'support' &&
          activeRole !== 'delivery_agent' &&
          activeRole !== 'pharmacy' ? (
          <SupportView
            t={t}
            language={state.settings.language}
            discreetMode={discreet}
            nonVerbalMode={state.settings.nonVerbalMode}
            patientCode={state.settings.activeUserCode}
            customPhrases={state.customPhrases}
            journal={state.journal}
            pinEnabled={state.settings.pinEnabled}
            pinCode={state.settings.pinCode}
            showPersonalTools={false}
            onToggleNonVerbalMode={handleToggleNonVerbalMode}
            onAddCustomPhrase={handleAddCustomPhrase}
            onDeleteCustomPhrase={handleDeleteCustomPhrase}
            onAddJournal={handleAddJournal}
            onDeleteJournal={handleDeleteJournal}
            onUpdatePin={handleUpdatePin}
          />
        ) : activeRole === 'health_worker' ? (
          <HealthWorkerDashboard
            appointments={state.appointments}
            refills={state.refills}
            onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
            onApproveRefill={handleApproveRefill}
          />
        ) : activeRole === 'pharmacy' ? (
          <PharmacyView refills={state.refills} onMarkPacked={handleMarkPacked} />
        ) : activeRole === 'delivery_agent' ? (
          <DeliveryAgentView
            agentCode={state.settings.activeUserCode}
            refills={state.refills}
            onAcceptTask={handleAcceptDeliveryTask}
            onConfirmPinDelivery={handleConfirmPinDelivery}
          />
        ) : (
          <AdminDashboard
            users={state.users}
            slotConfigs={state.slotConfigs}
            auditLogs={state.auditLogs}
            onAddUser={handleAddUser}
            onToggleUserActive={handleToggleUserActive}
            onResetUserPin={handleResetUserPin}
            onUpdateSlotCapacity={handleUpdateSlotCapacity}
          />
        )}
      </main>

      {/* Mobile Bottom Thumb Navigation Bar (Patient Role) */}
      {activeRole === 'patient' && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE3DE] grid grid-cols-5 h-16 pb-safe"
        >
          {patientNavItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-[#145C48]' : 'text-[#46564F]'
                }`}
              >
                {item.icon}
                <span className="truncate max-w-[64px]">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Mobile Bottom Navigation Bar (Staff & Admin Roles) */}
      {activeRole !== 'patient' && activeRole !== 'delivery_agent' && (
        <nav
          aria-label="Staff mobile navigation"
          className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE3DE] h-16 pb-safe grid ${
            activeRole === 'pharmacy' ? 'grid-cols-2' : 'grid-cols-3'
          }`}
        >
          <button
            type="button"
            onClick={() => setStaffSection('workspace')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
              staffSection === 'workspace' ? 'text-[#145C48]' : 'text-[#46564F]'
            }`}
          >
            {roleHeaderIcon}
            <span className="truncate max-w-[90px]">{activeRoleLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => setStaffSection('clinics')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
              staffSection === 'clinics' ? 'text-[#145C48]' : 'text-[#46564F]'
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span className="truncate max-w-[90px]">{t.navClinics}</span>
          </button>
          {activeRole !== 'pharmacy' && (
            <button
              type="button"
              onClick={() => setStaffSection('support')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                staffSection === 'support' ? 'text-[#145C48]' : 'text-[#46564F]'
              }`}
            >
              <HeartHandshake className="w-5 h-5" />
              <span className="truncate max-w-[90px]">{t.navSupport}</span>
            </button>
          )}
        </nav>
      )}
      {/* Speech-Free Non-Verbal Communication Quick Modal */}
      {activeRole === 'patient' && showCommAidModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Speech-Free Communication Aid"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
        >
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-[#DCE3DE] p-5 sm:p-7 shadow-xl space-y-4">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowCommAidModal(false);
                  setHandoverCard(null);
                }}
                aria-label="Close Speech-Free Aid"
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs font-medium text-[#13201B] inline-flex items-center gap-1.5 hover:bg-stone-50 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>
            <NonVerbalCommAid
              language={state.settings.language}
              discreetMode={discreet}
              nonVerbalMode={state.settings.nonVerbalMode}
              patientCode={state.settings.activeUserCode}
              customPhrases={state.customPhrases}
              initialFlashcard={handoverCard}
              initialTool={commAidInitialTool}
              onToggleNonVerbalMode={handleToggleNonVerbalMode}
              onAddCustomPhrase={handleAddCustomPhrase}
              onDeleteCustomPhrase={handleDeleteCustomPhrase}
            />
          </div>
        </div>
      )}
    </div>
  );
}
