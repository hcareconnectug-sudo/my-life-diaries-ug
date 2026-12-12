import React, {useEffect, useState} from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Maximize2,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  AppointmentBooking,
  CommunicationPreference,
  DeliveryMethod,
  DiscreetNotification,
  RefillDeliveryRequest,
  SavedClinic,
  SlotConfig,
} from '../types';
import {generateOneTimePin, getFutureDateISO, getTodayISO} from '../utils/storage';

interface BookingsDeliveryViewProps {
  patientCode: string;
  discreetMode: boolean;
  nonVerbalMode: boolean;
  appointments: AppointmentBooking[];
  refills: RefillDeliveryRequest[];
  slotConfigs: SlotConfig[];
  savedClinics: SavedClinic[];
  notifications: DiscreetNotification[];
  onBookAppointment: (booking: AppointmentBooking) => void;
  onRescheduleAppointment: (id: string, newDate: string, newSlot: string) => void;
  onCancelAppointment: (id: string) => void;
  onRequestRefill: (req: RefillDeliveryRequest) => void;
  onMarkNotificationsRead: () => void;
  onOpenHandoverCard: (card: {text: string; metaLabel?: string; pinCode?: string}) => void;
}

const REFILL_STEPS: {key: RefillDeliveryRequest['status']; label: string}[] = [
  {key: 'requested', label: 'Requested'},
  {key: 'approved', label: 'Clinician Approved'},
  {key: 'packed', label: 'Plain Seal Packed'},
  {key: 'dispatched', label: 'In Transit'},
  {key: 'delivered', label: 'Handed Over'},
];

export const BookingsDeliveryView: React.FC<BookingsDeliveryViewProps> = ({
  patientCode,
  discreetMode,
  nonVerbalMode,
  appointments,
  refills,
  slotConfigs,
  savedClinics,
  notifications,
  onBookAppointment,
  onRescheduleAppointment,
  onCancelAppointment,
  onRequestRefill,
  onMarkNotificationsRead,
  onOpenHandoverCard,
}) => {
  const todayISO = getTodayISO();
  const facilityOptions = [
    'Kampala Pilot Clinic',
    ...savedClinics.map((c) => c.name).filter((n) => n !== 'Kampala Pilot Clinic'),
  ];

  // Appointment booking form state
  const [facilityName, setFacilityName] = useState(facilityOptions[0]);
  const [visitType, setVisitType] = useState<AppointmentBooking['visitType']>('ART Refill & Check-in');
  const [date, setDate] = useState(getFutureDateISO(3));
  const [selectedSlot, setSelectedSlot] = useState(slotConfigs[0]?.time ?? '08:30');
  const [commPref, setCommPref] = useState<CommunicationPreference>(
    nonVerbalMode ? 'text_only' : 'standard'
  );
  const [slotNotice, setSlotNotice] = useState<string | null>(null);

  // Refill delivery form state
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('home_discreet');
  const [dropoffZone, setDropoffZone] = useState('');
  const [nonVerbalHandover, setNonVerbalHandover] = useState<boolean>(nonVerbalMode);
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (nonVerbalMode) {
      setCommPref((prev) => (prev === 'standard' ? 'text_only' : prev));
      setNonVerbalHandover(true);
    }
  }, [nonVerbalMode]);

  const patientBookings = appointments.filter((a) => a.patientCode === patientCode);
  const patientRefills = refills.filter((r) => r.patientCode === patientCode);
  const patientMessages = notifications.filter((n) => n.recipientCode === patientCode);

  const getSlotRemaining = (targetDate: string, time: string) => {
    const cfg = slotConfigs.find((s) => s.time === time);
    const cap = cfg?.capacity ?? 3;
    const used = appointments.filter(
      (a) =>
        a.date === targetDate &&
        a.slotTime === time &&
        a.status !== 'declined' &&
        a.status !== 'missed'
    ).length;
    return Math.max(0, cap - used);
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const remaining = getSlotRemaining(date, selectedSlot);
    if (remaining <= 0) {
      const alt = slotConfigs.find((s) => getSlotRemaining(date, s.time) > 0);
      setSlotNotice(
        alt
          ? `The ${selectedSlot} slot is full on ${date}. Please choose ${alt.time} or another date.`
          : `All slots are full on ${date}. Please select another date.`
      );
      return;
    }

    setSlotNotice(null);
    const booking: AppointmentBooking = {
      id: `APT-${Math.floor(400 + Math.random() * 599)}`,
      patientCode,
      facilityName,
      visitType,
      discreetLabel: 'Scheduled Desk Check-in',
      date,
      slotTime: selectedSlot,
      status: 'pending',
      communicationPreference: commPref,
      createdAt: new Date().toISOString(),
    };
    onBookAppointment(booking);
  };

  const handleRefillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Math.floor(300 + Math.random() * 699);
    const id = `RF-${num}`;
    const zone =
      deliveryMethod === 'clinic_slot'
        ? `${facilityName} — Express Pickup Window`
        : dropoffZone.trim() || 'Agreed Community Landmark';

    onRequestRefill({
      id,
      patientCode,
      facilityName,
      deliveryMethod,
      dropoffZone: zone,
      discreetPackageNote: `Plain Parcel #${id}`,
      status: 'requested',
      handoverPin: generateOneTimePin(),
      nonVerbalHandover,
      requestedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setDropoffZone('');
  };

  const handleQuickReschedule = (apt: AppointmentBooking) => {
    const d = new Date(apt.date + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const nextDate = `${yyyy}-${mm}-${dd}`;
    const openSlot = slotConfigs.find((s) => getSlotRemaining(nextDate, s.time) > 0)?.time ?? '09:30';
    onRescheduleAppointment(apt.id, nextDate, openSlot);
  };

  const statusText: Record<AppointmentBooking['status'], string> = {
    pending: 'Pending clinician approval',
    approved: 'Approved by clinic',
    rescheduled: 'Rescheduled',
    declined: 'Declined — choose new slot',
    attended: 'Completed',
    missed: 'Missed — reschedule advised',
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#13201B] text-balance">
          {discreetMode ? 'Scheduled Check-ins & Parcel Delivery' : 'Online Appointments & Discreet Refill Delivery'}
        </h1>
        <p className="mt-1.5 text-sm text-[#46564F] max-w-2xl leading-relaxed">
          {discreetMode
            ? 'Book private facility time slots and track plain-sealed parcel hand-overs with a one-time PIN.'
            : 'Book clinic or lab slots without waiting in visible queues, and request plain-packaged ART refills with one-time PIN confirmation.'}
        </p>
      </div>

      {/* Discreet SMS / In-App Inbox */}
      {patientMessages.length > 0 && (
        <section className="rounded-3xl bg-[#E8EFEA] border border-[#DCE3DE] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#145C48]">
              Discreet Care Messages · Neutral wording only
            </div>
            <p className="text-sm text-[#13201B]">{patientMessages[0].message}</p>
          </div>
          {patientMessages.some((m) => !m.read) && (
            <button
              type="button"
              onClick={onMarkNotificationsRead}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-[#DCE3DE] text-xs font-medium text-[#13201B] hover:bg-stone-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mark read
            </button>
          )}
        </section>
      )}

      {/* Two-column Workspace: Appointment Booking (left) & Refill Delivery (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Online Appointment Booking */}
        <section className="lg:col-span-6 rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#145C48]/10 text-[#145C48] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#13201B]">Book Facility Appointment</h2>
              <p className="text-xs text-[#46564F]">Patient ID {patientCode} · Clinician approval required</p>
            </div>
          </div>

          <form onSubmit={handleBookSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-medium text-[#46564F] mb-1.5">Facility</span>
                <select
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                >
                  {facilityOptions.map((fac) => (
                    <option key={fac} value={fac}>
                      {fac}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-[#46564F] mb-1.5">Visit Type</span>
                <select
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value as AppointmentBooking['visitType'])}
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                >
                  <option value="ART Refill & Check-in">
                    {discreetMode ? 'Routine Desk Check-in' : 'ART Refill & Check-in'}
                  </option>
                  <option value="Laboratory Review">
                    {discreetMode ? 'Lab Check-in' : 'Laboratory Review'}
                  </option>
                  <option value="Counseling & Adherence">
                    {discreetMode ? 'Wellness Consultation' : 'Counseling & Adherence'}
                  </option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-medium text-[#46564F] mb-1.5">Preferred Date</span>
                <input
                  type="date"
                  min={todayISO}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setSlotNotice(null);
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-mono text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                  Communication Support
                </span>
                <select
                  value={commPref}
                  onChange={(e) => setCommPref(e.target.value as CommunicationPreference)}
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                >
                  <option value="standard">Standard desk check-in</option>
                  <option value="text_only">Non-verbal · Written / Text only</option>
                  <option value="sign_language">Uganda Sign Language (USL)</option>
                </select>
              </label>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#46564F] mb-2">Available Time Slots</span>
              <div className="grid grid-cols-2 gap-2.5">
                {slotConfigs.map((slot) => {
                  const left = getSlotRemaining(date, slot.time);
                  const isSelected = selectedSlot === slot.time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      onClick={() => {
                        setSelectedSlot(slot.time);
                        setSlotNotice(null);
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#145C48] border-[#145C48] text-white'
                          : left === 0
                            ? 'bg-stone-100 border-stone-200 text-stone-500'
                            : 'bg-[#F3F6F4] border-[#DCE3DE] text-[#13201B] hover:border-[#145C48]/40'
                      }`}
                    >
                      <div className="text-sm font-mono font-semibold">{slot.time}</div>
                      <div className={`text-[11px] ${isSelected ? 'text-white/85' : 'text-[#46564F]'}`}>
                        {left === 0 ? 'Full — pick another' : `${left} slots left`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {slotNotice && (
              <p role="alert" className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                {slotNotice}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#145C48] text-white text-sm font-medium hover:bg-[#0F4637] transition-colors cursor-pointer"
            >
              Submit Appointment Request
            </button>
          </form>

          {/* Existing Patient Bookings */}
          <div className="pt-4 border-t border-stone-100 space-y-3">
            <h3 className="text-sm font-semibold text-[#13201B]">
              Your Scheduled Visits ({patientBookings.length})
            </h3>
            {patientBookings.length === 0 ? (
              <p className="text-xs text-[#46564F]">No appointments booked yet.</p>
            ) : (
              <div className="divide-y divide-stone-100">
                {patientBookings.map((apt) => (
                  <div key={apt.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#46564F]">
                        <span className="font-mono">{apt.id}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono">{apt.date}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono">{apt.slotTime}</span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#13201B]">
                        {discreetMode ? apt.discreetLabel : apt.visitType}
                      </div>
                      <div className="mt-0.5 text-xs text-[#145C48] font-medium">
                        {apt.facilityName} · {statusText[apt.status]}
                        {apt.communicationPreference && apt.communicationPreference !== 'standard' && (
                          <span>
                            {' · '}
                            {apt.communicationPreference === 'sign_language'
                              ? 'USL interpreter requested'
                              : 'Text / written check-in'}
                          </span>
                        )}
                      </div>
                    </div>
                    {apt.status !== 'attended' && apt.status !== 'declined' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleQuickReschedule(apt)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium text-[#13201B] hover:bg-stone-50 whitespace-nowrap cursor-pointer"
                        >
                          +1 Day
                        </button>
                        <button
                          type="button"
                          onClick={() => onCancelAppointment(apt.id)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right: Discreet Refill Delivery & One-Time PIN */}
        <section className="lg:col-span-6 rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#145C48]/10 text-[#145C48] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#13201B]">
                {discreetMode ? 'Request Plain Parcel Delivery' : 'Request Discreet Refill Delivery'}
              </h2>
              <p className="text-xs text-[#46564F]">
                Plain sealed packaging · Zero HIV/ART labels · PIN-verified hand-over
              </p>
            </div>
          </div>

          <form onSubmit={handleRefillSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                {id: 'home_discreet', label: 'Discreet Home'},
                {id: 'community_pickup', label: 'CLAD Pickup'},
                {id: 'clinic_slot', label: 'Express Window'},
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeliveryMethod(opt.id as DeliveryMethod)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    deliveryMethod === opt.id
                      ? 'bg-[#145C48] border-[#145C48] text-white'
                      : 'bg-[#F3F6F4] border-[#DCE3DE] text-[#13201B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {deliveryMethod !== 'clinic_slot' && (
              <label className="block">
                <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                  Agreed Drop-off Landmark or Pickup Point
                </span>
                <input
                  type="text"
                  required
                  value={dropoffZone}
                  onChange={(e) => setDropoffZone(e.target.value)}
                  placeholder="e.g. Bukoto Market Stage B / Kireka CLAD Point"
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                />
              </label>
            )}

            <label className="flex items-start gap-3 cursor-pointer py-1">
              <input
                type="checkbox"
                checked={nonVerbalHandover}
                onChange={(e) => setNonVerbalHandover(e.target.checked)}
                className="w-5 h-5 mt-0.5 accent-[#145C48] rounded shrink-0"
              />
              <span className="text-xs text-[#13201B] leading-relaxed">
                Non-verbal hand-over: Notify courier to send SMS at drop-off (no voice call) and verify the 4-digit PIN directly on screen.
              </span>
            </label>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#13201B] text-white text-sm font-medium hover:bg-stone-800 transition-colors cursor-pointer"
            >
              Submit Refill Request
            </button>
          </form>

          {/* Active Refill Trackers + PIN */}
          <div className="pt-4 border-t border-stone-100 space-y-4">
            <h3 className="text-sm font-semibold text-[#13201B]">
              Delivery Tracking & Hand-over PIN ({patientRefills.length})
            </h3>

            {patientRefills.length === 0 ? (
              <p className="text-xs text-[#46564F]">No refill delivery requests yet.</p>
            ) : (
              <div className="space-y-4">
                {patientRefills.map((refill) => {
                  const activeStepIndex = REFILL_STEPS.findIndex((s) => s.key === refill.status);
                  const isPinVisible = Boolean(revealedPins[refill.id]);

                  return (
                    <div
                      key={refill.id}
                      className="rounded-2xl bg-[#F3F6F4] border border-[#DCE3DE] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-mono text-[#46564F]">
                            {refill.discreetPackageNote} · {refill.facilityName}
                          </div>
                          <div className="mt-1 text-sm font-semibold text-[#13201B]">
                            {refill.dropoffZone}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-[#13201B] bg-white border border-[#DCE3DE] rounded-lg px-2.5 py-1.5">
                            PIN: {isPinVisible ? refill.handoverPin : '••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedPins((prev) => ({...prev, [refill.id]: !isPinVisible}))
                            }
                            aria-label="Toggle one-time PIN visibility"
                            className="min-h-[36px] min-w-[36px] rounded-lg bg-white border border-[#DCE3DE] flex items-center justify-center text-[#13201B] cursor-pointer"
                          >
                            {isPinVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* 5-step progress tracker */}
                      <div className="grid grid-cols-5 gap-1.5 pt-1">
                        {REFILL_STEPS.map((step, idx) => {
                          const done = activeStepIndex >= idx;
                          return (
                            <div key={step.key} className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  done ? 'bg-[#145C48]' : 'bg-stone-300/70'
                                }`}
                              />
                              <div
                                className={`text-[10px] leading-tight ${
                                  done ? 'text-[#13201B] font-medium' : 'text-[#46564F]'
                                }`}
                              >
                                {step.label}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2 text-xs text-[#46564F]">
                          {refill.status === 'delivered' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
                          ) : refill.status === 'packed' ? (
                            <Package className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
                          )}
                          <span>
                            {refill.nonVerbalHandover
                              ? 'Text-only hand-over active · Show PIN screen to courier.'
                              : 'Share your one-time PIN only with your verified courier at hand-over.'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onOpenHandoverCard({
                              text: `I am non-verbal. Please hand over ${refill.discreetPackageNote}. Here is my verified hand-over PIN:`,
                              metaLabel: `${refill.discreetPackageNote} · ${refill.facilityName}`,
                              pinCode: refill.handoverPin,
                            })
                          }
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-[#DCE3DE] text-xs font-medium text-[#13201B] inline-flex items-center gap-1.5 hover:bg-stone-50 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
                          <span>Show Courier Card</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="rounded-2xl bg-[#E8EFEA] border border-[#DCE3DE] p-4 flex items-start gap-3 text-xs text-[#46564F]">
        <ShieldCheck className="w-4 h-4 text-[#145C48] shrink-0 mt-0.5" />
        <span>
          Privacy-Preserving Architecture: Appointment & delivery requests store no clinical notes, diagnoses, or laboratory results, aligning with Uganda&apos;s Data Protection and Privacy Act (2019).
        </span>
      </div>
    </div>
  );
};
