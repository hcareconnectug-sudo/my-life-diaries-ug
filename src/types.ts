export type LanguageCode = 'en' | 'lg' | 'nyn' | 'ach' | 'sw';

export type UserRole =
  | 'patient'
  | 'health_worker'
  | 'pharmacy'
  | 'delivery_agent'
  | 'administrator';

export type AppTab = 'today' | 'bookings' | 'reminders' | 'clinics' | 'support';

export interface DoseLog {
  date: string; // YYYY-MM-DD
  morningTaken: boolean;
  eveningTaken: boolean;
  updatedAt: string;
}

export interface ReminderItem {
  id: string;
  kind: 'medication' | 'appointment';
  title: string;
  discreetTitle: string;
  time: string; // HH:mm
  date?: string; // YYYY-MM-DD for appointments
  frequency: 'daily' | 'once' | 'monthly';
  enabled: boolean;
  discreetEnabled: boolean;
  locationNote?: string;
}

export interface SavedClinic {
  id: string;
  placeId?: string;
  name: string;
  address: string;
  district: string;
  phone?: string;
  notes?: string;
  googleMapsUri?: string;
  isPersonalClinic?: boolean;
  savedAt: string;
  lat?: number;
  lng?: number;
}

export interface JournalEntry {
  id: string;
  date: string;
  mood: 'calm' | 'hopeful' | 'tired' | 'concerned';
  sideEffects: string;
  questionForClinician: string;
}

export type AppointmentStatus =
  | 'pending'
  | 'approved'
  | 'rescheduled'
  | 'declined'
  | 'attended'
  | 'missed';

export type CommunicationPreference = 'standard' | 'text_only' | 'sign_language';

export interface AppointmentBooking {
  id: string;
  patientCode: string;
  facilityName: string;
  visitType: 'ART Refill & Check-in' | 'Laboratory Review' | 'Counseling & Adherence';
  discreetLabel: string;
  date: string;
  slotTime: string;
  status: AppointmentStatus;
  communicationPreference?: CommunicationPreference;
  createdAt: string;
}

export type RefillStatus =
  | 'requested'
  | 'approved'
  | 'packed'
  | 'dispatched'
  | 'delivered'
  | 'rejected';

export type DeliveryMethod = 'home_discreet' | 'community_pickup' | 'clinic_slot';

export interface RefillDeliveryRequest {
  id: string;
  patientCode: string;
  facilityName: string;
  deliveryMethod: DeliveryMethod;
  dropoffZone: string;
  discreetPackageNote: string;
  status: RefillStatus;
  handoverPin: string;
  assignedAgentCode?: string;
  nonVerbalHandover?: boolean;
  requestedAt: string;
  updatedAt: string;
}

export interface SlotConfig {
  time: string;
  capacity: number;
}

export interface PrototypeUser {
  id: string;
  code: string;
  displayLabel: string;
  role: UserRole;
  facilityName: string;
  active: boolean;
  pinHash?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorCode: string;
  role: UserRole;
  action: string;
  targetId: string;
}

export interface DiscreetNotification {
  id: string;
  recipientCode: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface CustomQuickPhrase {
  id: string;
  category: 'clinic' | 'refill' | 'symptoms' | 'delivery';
  text: string;
}

export interface CareSettings {
  language: LanguageCode;
  activeRole: UserRole;
  activeUserCode: string;
  isAuthenticated: boolean;
  discreetMode: boolean;
  nonVerbalMode: boolean;
  pinEnabled: boolean;
  pinCode: string;
  doseSchedule: 'once-daily' | 'twice-daily';
  morningTime: string;
  eveningTime: string;
  notificationsEnabled: boolean;
}

export interface AppStatePayload {
  settings: CareSettings;
  doseLogs: Record<string, DoseLog>;
  reminders: ReminderItem[];
  savedClinics: SavedClinic[];
  journal: JournalEntry[];
  appointments: AppointmentBooking[];
  refills: RefillDeliveryRequest[];
  slotConfigs: SlotConfig[];
  users: PrototypeUser[];
  auditLogs: AuditLogEntry[];
  discreetNotifications: DiscreetNotification[];
  customPhrases: CustomQuickPhrase[];
}
