import {
  AppStatePayload,
  AppointmentBooking,
  AuditLogEntry,
  CareSettings,
  DiscreetNotification,
  DoseLog,
  JournalEntry,
  PrototypeUser,
  RefillDeliveryRequest,
  ReminderItem,
  SavedClinic,
  SlotConfig,
} from '../types';

const STORAGE_KEY = 'hiv_care_connect_vault_v2';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getFutureDateISO(daysFromNow: number): string {
  const target = new Date();
  target.setDate(target.getDate() + daysFromNow);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_SETTINGS: CareSettings = {
  language: 'en',
  activeRole: 'patient',
  activeUserCode: 'PAT-1042',
  isAuthenticated: false,
  discreetMode: false,
  nonVerbalMode: false,
  pinEnabled: false,
  pinCode: '',
  doseSchedule: 'once-daily',
  morningTime: '08:00',
  eveningTime: '20:00',
  notificationsEnabled: false,
};

export const DEFAULT_SLOTS: SlotConfig[] = [
  {time: '08:30', capacity: 3},
  {time: '09:30', capacity: 3},
  {time: '11:00', capacity: 2},
  {time: '14:00', capacity: 3},
];

export const DEFAULT_USERS: PrototypeUser[] = [
  {id: 'u-1', code: 'PAT-1042', displayLabel: 'Patient PAT-1042 (Stable ART)', role: 'patient', facilityName: 'Kampala Pilot Clinic', active: true},
  {id: 'u-1b', code: 'PAT-1088', displayLabel: 'Patient PAT-1088 (CLAD Member)', role: 'patient', facilityName: 'Kampala Pilot Clinic', active: true},
  {id: 'u-2', code: 'HW-201', displayLabel: 'Clinician HW-201 (OPD Desk)', role: 'health_worker', facilityName: 'Kampala Pilot Clinic', active: true},
  {id: 'u-3', code: 'PHM-304', displayLabel: 'Pharmacist PHM-304 (Dispensary)', role: 'pharmacy', facilityName: 'Kampala Pilot Clinic', active: true},
  {id: 'u-4', code: 'RID-408', displayLabel: 'Courier RID-408 (Licensed VHT/Boda)', role: 'delivery_agent', facilityName: 'Kampala Pilot Clinic', active: true},
  {id: 'u-5', code: 'ADM-001', displayLabel: 'System Admin ADM-001', role: 'administrator', facilityName: 'Kampala Pilot Clinic', active: true},
];

export function createDefaultState(): AppStatePayload {
  const today = getTodayISO();
  const refillDate = getFutureDateISO(14);
  const viralLoadDate = getFutureDateISO(42);
  const nowISO = new Date().toISOString();

  const defaultAppointments: AppointmentBooking[] = [
    {
      id: 'APT-301',
      patientCode: 'PAT-1042',
      facilityName: 'Kampala Pilot Clinic',
      visitType: 'ART Refill & Check-in',
      discreetLabel: 'Scheduled Desk Check-in',
      date: refillDate,
      slotTime: '09:30',
      status: 'approved',
      createdAt: nowISO,
    },
    {
      id: 'APT-302',
      patientCode: 'PAT-1088',
      facilityName: 'Kampala Pilot Clinic',
      visitType: 'Laboratory Review',
      discreetLabel: 'Morning Check-in',
      date: today,
      slotTime: '08:30',
      status: 'pending',
      createdAt: nowISO,
    },
    {
      id: 'APT-303',
      patientCode: 'PAT-1104',
      facilityName: 'Kampala Pilot Clinic',
      visitType: 'ART Refill & Check-in',
      discreetLabel: 'Afternoon Desk Check-in',
      date: today,
      slotTime: '11:00',
      status: 'approved',
      createdAt: nowISO,
    },
  ];

  const defaultRefills: RefillDeliveryRequest[] = [
    {
      id: 'RF-204',
      patientCode: 'PAT-1042',
      facilityName: 'Kampala Pilot Clinic',
      deliveryMethod: 'home_discreet',
      dropoffZone: 'Ntinda Trading Centre — Stage Gate B',
      discreetPackageNote: 'Plain Parcel #RF-204',
      status: 'packed',
      handoverPin: '4829',
      requestedAt: nowISO,
      updatedAt: nowISO,
    },
    {
      id: 'RF-205',
      patientCode: 'PAT-1088',
      facilityName: 'Kampala Pilot Clinic',
      deliveryMethod: 'community_pickup',
      dropoffZone: 'Kireka Community Point (CLAD)',
      discreetPackageNote: 'Plain Parcel #RF-205',
      status: 'requested',
      handoverPin: '7315',
      requestedAt: nowISO,
      updatedAt: nowISO,
    },
  ];

  const defaultAuditLogs: AuditLogEntry[] = [
    {
      id: 'AUD-1',
      timestamp: nowISO,
      actorCode: 'PAT-1042',
      role: 'patient',
      action: 'Requested discreet refill delivery (#RF-204)',
      targetId: 'RF-204',
    },
    {
      id: 'AUD-2',
      timestamp: nowISO,
      actorCode: 'HW-201',
      role: 'health_worker',
      action: 'Approved refill eligibility (#RF-204)',
      targetId: 'RF-204',
    },
    {
      id: 'AUD-3',
      timestamp: nowISO,
      actorCode: 'PHM-304',
      role: 'pharmacy',
      action: 'Marked plain sealed package ready (#RF-204)',
      targetId: 'RF-204',
    },
  ];

  const defaultNotifications: DiscreetNotification[] = [
    {
      id: 'NTF-1',
      recipientCode: 'PAT-1042',
      message: 'Your scheduled parcel #RF-204 is packed and ready for dispatch.',
      timestamp: nowISO,
      read: false,
    },
  ];

  return {
    settings: DEFAULT_SETTINGS,
    doseLogs: {
      [getFutureDateISO(-3)]: {date: getFutureDateISO(-3), morningTaken: true, eveningTaken: true, updatedAt: nowISO},
      [getFutureDateISO(-2)]: {date: getFutureDateISO(-2), morningTaken: true, eveningTaken: true, updatedAt: nowISO},
      [getFutureDateISO(-1)]: {date: getFutureDateISO(-1), morningTaken: true, eveningTaken: true, updatedAt: nowISO},
      [today]: {date: today, morningTaken: false, eveningTaken: false, updatedAt: nowISO},
    },
    reminders: [
      {
        id: 'rem-daily-art',
        kind: 'medication',
        title: 'Daily ART Medication',
        discreetTitle: 'Morning Water & Routine',
        time: '08:00',
        frequency: 'daily',
        enabled: true,
        discreetEnabled: true,
      },
      {
        id: 'rem-clinic-refill',
        kind: 'appointment',
        title: 'ART Refill & Check-in',
        discreetTitle: 'Town Errand & Check-in',
        time: '09:30',
        date: refillDate,
        frequency: 'once',
        enabled: true,
        discreetEnabled: true,
        locationNote: 'Main Outpatient Clinic',
      },
      {
        id: 'rem-viral-load',
        kind: 'appointment',
        title: 'Viral Load Lab Review',
        discreetTitle: 'Morning Wellness Visit',
        time: '10:00',
        date: viralLoadDate,
        frequency: 'once',
        enabled: true,
        discreetEnabled: true,
        locationNote: 'Laboratory Desk',
      },
    ],
    savedClinics: [],
    journal: [],
    appointments: defaultAppointments,
    refills: defaultRefills,
    slotConfigs: DEFAULT_SLOTS,
    users: DEFAULT_USERS,
    auditLogs: defaultAuditLogs,
    discreetNotifications: defaultNotifications,
    customPhrases: [],
  };
}

function sanitizeCachedClinics(clinics: SavedClinic[]): SavedClinic[] {
  const now = Date.now();
  return clinics.map((clinic) => {
    if (clinic.placeId && (clinic.lat !== undefined || clinic.lng !== undefined)) {
      const savedMs = Date.parse(clinic.savedAt);
      if (Number.isFinite(savedMs) && now - savedMs > THIRTY_DAYS_MS) {
        const {lat: _lat, lng: _lng, ...rest} = clinic;
        return rest;
      }
    }
    return clinic;
  });
}

const TAB_SESSION_KEY = 'hiv_care_connect_tab_session_v1';

interface TabSession {
  isAuthenticated: boolean;
  activeRole: CareSettings['activeRole'];
  activeUserCode: string;
}

function getRequestedUrlPortal(): CareSettings['activeRole'] | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const q = params.get('portal')?.toLowerCase();
  const h = window.location.hash.replace('#', '').toLowerCase();
  const raw = q || h;
  if (!raw) return null;
  if (raw === 'admin' || raw === 'administrator') return 'administrator';
  if (raw === 'health-worker' || raw === 'health_worker' || raw === 'clinician') return 'health_worker';
  if (raw === 'pharmacy') return 'pharmacy';
  if (raw === 'delivery' || raw === 'delivery_agent' || raw === 'courier') return 'delivery_agent';
  if (raw === 'patient') return 'patient';
  return null;
}

function loadTabSession(): TabSession | null {
  try {
    const raw = sessionStorage.getItem(TAB_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TabSession>;
    if (typeof parsed.isAuthenticated === 'boolean' && parsed.activeRole && parsed.activeUserCode) {
      return {
        isAuthenticated: parsed.isAuthenticated,
        activeRole: parsed.activeRole,
        activeUserCode: parsed.activeUserCode,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function loadAppState(): AppStatePayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const defaults = createDefaultState();
    const parsed = raw ? (JSON.parse(raw) as Partial<AppStatePayload>) : {};
    const tabSession = loadTabSession();
    const urlPortal = getRequestedUrlPortal();

    // If URL explicitly targets a different portal than this tab's session, require sign-in for that portal
    const sessionMismatch = Boolean(urlPortal && tabSession?.isAuthenticated && tabSession.activeRole !== urlPortal);

    const mergedSettings: CareSettings = {
      ...defaults.settings,
      ...(parsed.settings ?? {}),
      isAuthenticated: sessionMismatch ? false : (tabSession?.isAuthenticated ?? false),
      activeRole: sessionMismatch ? (urlPortal as CareSettings['activeRole']) : (tabSession?.activeRole ?? defaults.settings.activeRole),
      activeUserCode: tabSession?.activeUserCode ?? defaults.settings.activeUserCode,
    };

    return {
      settings: mergedSettings,
      doseLogs: parsed.doseLogs ?? defaults.doseLogs,
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : defaults.reminders,
      savedClinics: Array.isArray(parsed.savedClinics) ? sanitizeCachedClinics(parsed.savedClinics) : [],
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : defaults.appointments,
      refills: Array.isArray(parsed.refills) ? parsed.refills : defaults.refills,
      slotConfigs: Array.isArray(parsed.slotConfigs) ? parsed.slotConfigs : defaults.slotConfigs,
      users: Array.isArray(parsed.users) ? parsed.users : defaults.users,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : defaults.auditLogs,
      discreetNotifications: Array.isArray(parsed.discreetNotifications)
        ? parsed.discreetNotifications
        : defaults.discreetNotifications,
      customPhrases: Array.isArray(parsed.customPhrases) ? parsed.customPhrases : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveAppState(state: AppStatePayload): void {
  try {
    sessionStorage.setItem(
      TAB_SESSION_KEY,
      JSON.stringify({
        isAuthenticated: state.settings.isAuthenticated,
        activeRole: state.settings.activeRole,
        activeUserCode: state.settings.activeUserCode,
      })
    );
    const sharedVault: AppStatePayload = {
      ...state,
      settings: {
        ...state.settings,
        isAuthenticated: false,
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sharedVault));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function buildICSFile(reminders: ReminderItem[], discreetMode: boolean): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CareConnect//Offline Schedule//EN',
  ];

  for (const r of reminders) {
    if (!r.enabled) continue;
    const summary = discreetMode || r.discreetEnabled ? r.discreetTitle : r.title;
    const dateStr = (r.date ?? getTodayISO()).replace(/-/g, '');
    const timeStr = r.time.replace(':', '') + '00';
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${r.id}@careconnect.local`);
    lines.push(`DTSTART:${dateStr}T${timeStr}`);
    lines.push(`SUMMARY:${summary}`);
    if (r.frequency === 'daily') {
      lines.push('RRULE:FREQ=DAILY');
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function computeStreak(doseLogs: Record<string, DoseLog>, schedule: CareSettings['doseSchedule']): number {
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${d}`;
    const log = doseLogs[iso];
    const done = log
      ? schedule === 'once-daily'
        ? log.morningTaken
        : log.morningTaken && log.eveningTaken
      : false;
    if (done) {
      streak += 1;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function isValidBackupPayload(data: unknown): data is AppStatePayload {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Partial<AppStatePayload>;
  return Boolean(
    candidate.settings &&
      typeof candidate.settings === 'object' &&
      candidate.doseLogs &&
      Array.isArray(candidate.reminders) &&
      Array.isArray(candidate.savedClinics) &&
      Array.isArray(candidate.journal)
  );
}

export function generateOneTimePin(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export async function hashPortalPin(userCode: string, pin: string): Promise<string> {
  const normalized = `${userCode.trim().toUpperCase()}::${pin.trim()}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h1 = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    h1 ^= normalized.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `fnv-${(h1 >>> 0).toString(16)}`;
}

export type {
  DoseLog,
  ReminderItem,
  SavedClinic,
  JournalEntry,
  CareSettings,
  AppointmentBooking,
  RefillDeliveryRequest,
  SlotConfig,
  PrototypeUser,
  AuditLogEntry,
  DiscreetNotification,
};
