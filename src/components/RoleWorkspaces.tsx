import React, {useState} from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardCheck,
  KeyRound,
  PackageCheck,
  ShieldAlert,
  Truck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  AppointmentBooking,
  AuditLogEntry,
  PrototypeUser,
  RefillDeliveryRequest,
  SlotConfig,
  UserRole,
} from '../types';

interface HealthWorkerDashboardProps {
  appointments: AppointmentBooking[];
  refills: RefillDeliveryRequest[];
  onUpdateAppointmentStatus: (id: string, status: AppointmentBooking['status']) => void;
  onApproveRefill: (id: string, approve: boolean) => void;
}

export const HealthWorkerDashboard: React.FC<HealthWorkerDashboardProps> = ({
  appointments,
  refills,
  onUpdateAppointmentStatus,
  onApproveRefill,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'missed'>('all');

  const pendingApts = appointments.filter((a) => a.status === 'pending').length;
  const approvedApts = appointments.filter((a) => a.status === 'approved').length;
  const missedApts = appointments.filter((a) => a.status === 'missed').length;
  const pendingRefills = refills.filter((r) => r.status === 'requested').length;

  const filteredAppointments = appointments.filter((a) => {
    if (filter === 'pending') return a.status === 'pending';
    if (filter === 'missed') return a.status === 'missed';
    return true;
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#13201B] text-balance">
          Health Worker Dashboard
        </h1>
        <p className="mt-1.5 text-sm text-[#46564F] max-w-2xl leading-relaxed">
          Approve patient appointment bookings, flag missed visits on the same day for VHT follow-up, and clear stable ART refill requests for pharmacy preparation.
        </p>
      </div>

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#DCE3DE] p-5">
          <div className="text-xs text-[#46564F]">Pending Bookings</div>
          <div className="mt-1 text-2xl font-bold font-mono text-[#13201B]">{pendingApts}</div>
        </div>
        <div className="rounded-2xl bg-white border border-[#DCE3DE] p-5">
          <div className="text-xs text-[#46564F]">Approved Visits</div>
          <div className="mt-1 text-2xl font-bold font-mono text-[#145C48]">{approvedApts}</div>
        </div>
        <div className="rounded-2xl bg-white border border-[#DCE3DE] p-5">
          <div className="text-xs text-[#46564F]">Missed Flagged</div>
          <div className="mt-1 text-2xl font-bold font-mono text-amber-700">{missedApts}</div>
        </div>
        <div className="rounded-2xl bg-white border border-[#DCE3DE] p-5">
          <div className="text-xs text-[#46564F]">Refills Awaiting Review</div>
          <div className="mt-1 text-2xl font-bold font-mono text-[#13201B]">{pendingRefills}</div>
        </div>
      </section>

      {/* Appointment Queue & Missed Visit Flagging */}
      <section className="rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-[#145C48]" />
            <h2 className="text-lg font-semibold text-[#13201B]">
              Daily Appointment & Same-Day Follow-up Queue
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#F3F6F4] rounded-xl border border-[#DCE3DE]">
            {[
              {id: 'all', label: 'All Bookings'},
              {id: 'pending', label: 'Pending'},
              {id: 'missed', label: 'Missed Flagged'},
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as typeof filter)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  filter === tab.id ? 'bg-white text-[#13201B] shadow-xs' : 'text-[#46564F]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {filteredAppointments.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#46564F]">
              No appointments match this filter.
            </p>
          ) : (
            filteredAppointments.map((apt) => (
              <div
                key={apt.id}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#46564F]">
                    <span className="font-mono font-semibold text-[#13201B]">{apt.patientCode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{apt.id}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{apt.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{apt.slotTime}</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#13201B]">
                    {apt.visitType} — {apt.facilityName}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-[#145C48]">
                    Status: {apt.status.toUpperCase()}
                  </div>
                  {apt.communicationPreference && apt.communicationPreference !== 'standard' && (
                    <div className="mt-1 text-xs font-medium text-[#13201B]">
                      Accessibility Note:{' '}
                      {apt.communicationPreference === 'sign_language'
                        ? 'Non-verbal patient — Uganda Sign Language (USL) or written check-in requested'
                        : 'Non-verbal patient — communicate via text/writing (no voice call)'}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {apt.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateAppointmentStatus(apt.id, 'approved')}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#145C48] text-white text-xs font-medium hover:bg-[#0F4637] whitespace-nowrap cursor-pointer"
                      >
                        Approve Slot
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateAppointmentStatus(apt.id, 'declined')}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-stone-300 bg-white text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap cursor-pointer"
                      >
                        Decline
                      </button>
                    </>
                  )}
                  {(apt.status === 'approved' || apt.status === 'rescheduled') && (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateAppointmentStatus(apt.id, 'attended')}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#145C48] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#0F4637] whitespace-nowrap cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark Attended</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateAppointmentStatus(apt.id, 'missed')}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-amber-100 whitespace-nowrap cursor-pointer"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Flag Missed</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Refill Eligibility Approval Queue */}
      <section className="rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#13201B]">
          Refill Delivery Eligibility Approvals ({refills.length})
        </h2>
        <div className="divide-y divide-stone-100">
          {refills.map((req) => (
            <div
              key={req.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="text-xs font-mono text-[#46564F]">
                  {req.id} · {req.patientCode} · {req.deliveryMethod.replace('_', ' ')}
                </div>
                <div className="mt-1 text-sm font-semibold text-[#13201B]">
                  {req.dropoffZone}
                </div>
                <div className="mt-0.5 text-xs text-[#145C48] font-medium">
                  Stage: {req.status.toUpperCase()}
                </div>
              </div>
              {req.status === 'requested' && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onApproveRefill(req.id, true)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#145C48] text-white text-xs font-medium hover:bg-[#0F4637] whitespace-nowrap cursor-pointer"
                  >
                    Approve for Pharmacy
                  </button>
                  <button
                    type="button"
                    onClick={() => onApproveRefill(req.id, false)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-stone-300 bg-white text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap cursor-pointer"
                  >
                    Hold / Clinic Review
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

interface PharmacyViewProps {
  refills: RefillDeliveryRequest[];
  onMarkPacked: (id: string) => void;
}

export const PharmacyView: React.FC<PharmacyViewProps> = ({refills, onMarkPacked}) => {
  const relevant = refills.filter(
    (r) => r.status === 'approved' || r.status === 'packed' || r.status === 'dispatched'
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#13201B] text-balance">
          Pharmacy Dispensing View
        </h1>
        <p className="mt-1.5 text-sm text-[#46564F] max-w-2xl leading-relaxed">
          Prepare clinician-approved ART refills in plain, unmarked sealed parcels before courier dispatch.
        </p>
      </div>

      <div className="rounded-3xl bg-white border border-[#DCE3DE] p-6 divide-y divide-stone-100">
        {relevant.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#46564F]">
            No approved refill packages awaiting pharmacy preparation.
          </p>
        ) : (
          relevant.map((req) => (
            <div
              key={req.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="text-xs font-mono text-[#46564F]">
                  {req.discreetPackageNote} · Patient ID {req.patientCode} · {req.facilityName}
                </div>
                <div className="mt-1 text-sm font-semibold text-[#13201B]">
                  Destination: {req.dropoffZone}
                </div>
                <div className="mt-0.5 text-xs text-[#145C48] font-medium">
                  Dispensing Status: {req.status.toUpperCase()}
                </div>
              </div>

              {req.status === 'approved' ? (
                <button
                  type="button"
                  onClick={() => onMarkPacked(req.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#145C48] text-white text-xs font-medium inline-flex items-center gap-2 hover:bg-[#0F4637] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>Mark Plain Package Ready</span>
                </button>
              ) : (
                <span className="text-xs font-mono text-[#46564F]">
                  Sealed & Ready for Courier
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

interface DeliveryAgentViewProps {
  agentCode: string;
  refills: RefillDeliveryRequest[];
  onAcceptTask: (id: string) => void;
  onConfirmPinDelivery: (id: string, pinAttempt: string) => boolean;
}

export const DeliveryAgentView: React.FC<DeliveryAgentViewProps> = ({
  agentCode,
  refills,
  onAcceptTask,
  onConfirmPinDelivery,
}) => {
  const [pinInputs, setPinInputs] = useState<Record<string, string>>({});
  const [pinFeedback, setPinFeedback] = useState<Record<string, {ok: boolean; msg: string}>>({});

  // Privacy-scoped: Agent sees ONLY packed/dispatched/delivered parcels—NEVER patient clinical or booking records
  const tasks = refills.filter(
    (r) => r.status === 'packed' || r.status === 'dispatched' || r.status === 'delivered'
  );

  const handlePinSubmit = (id: string) => {
    const attempt = (pinInputs[id] ?? '').trim();
    const ok = onConfirmPinDelivery(id, attempt);
    setPinFeedback((prev) => ({
      ...prev,
      [id]: ok
        ? {ok: true, msg: 'One-time PIN verified. Parcel marked as Delivered.'}
        : {ok: false, msg: 'Wrong one-time PIN. Delivery NOT confirmed — verify code with recipient.'},
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#13201B] text-balance">
          Delivery Agent Interface
        </h1>
        <p className="mt-1.5 text-sm text-[#46564F] max-w-2xl leading-relaxed">
          Courier ID <span className="font-mono font-medium text-[#13201B]">{agentCode}</span> · Accept sealed parcel dispatches and confirm hand-over using the recipient&apos;s one-time 4-digit PIN.
        </p>
      </div>

      {/* RBAC Privacy Boundary Notice (Test Case 9) */}
      <div className="rounded-2xl bg-[#E8EFEA] border border-[#DCE3DE] p-4 flex items-start gap-3 text-xs text-[#13201B]">
        <ShieldAlert className="w-4 h-4 text-[#145C48] shrink-0 mt-0.5" />
        <span>
          <strong>Privacy Access Scope:</strong> Delivery agents see parcel codes and hand-over landmarks only. Patient appointment schedules, diagnoses, and clinic notes are blocked for this role.
        </span>
      </div>

      <div className="space-y-4">
        {tasks.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#DCE3DE] p-10 text-center text-sm text-[#46564F]">
            No sealed parcels ready for dispatch right now.
          </div>
        ) : (
          tasks.map((task) => {
            const fb = pinFeedback[task.id];
            return (
              <div
                key={task.id}
                className="rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono text-[#46564F]">
                      {task.discreetPackageNote} · Pickup: {task.facilityName}
                    </div>
                    <h2 className="mt-1 text-base font-semibold text-[#13201B]">
                      Drop-off Point: {task.dropoffZone}
                    </h2>
                    <div className="mt-0.5 text-xs font-medium text-[#145C48]">
                      Task Status: {task.status.toUpperCase()}
                    </div>
                    {task.nonVerbalHandover && (
                      <div className="mt-1 text-xs font-medium text-amber-900">
                        Non-verbal recipient: Do NOT call — send SMS at drop-off and read 4-digit PIN from their screen.
                      </div>
                    )}
                  </div>

                  {task.status === 'packed' && (
                    <button
                      type="button"
                      onClick={() => onAcceptTask(task.id)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#145C48] text-white text-xs font-medium inline-flex items-center gap-2 hover:bg-[#0F4637] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Accept & Start Delivery</span>
                    </button>
                  )}
                </div>

                {task.status === 'dispatched' && (
                  <div className="pt-4 border-t border-stone-100 space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1 max-w-xs">
                        <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={pinInputs[task.id] ?? ''}
                          onChange={(e) =>
                            setPinInputs((prev) => ({
                              ...prev,
                              [task.id]: e.target.value.replace(/\D/g, '').slice(0, 4),
                            }))
                          }
                          placeholder="Enter 4-digit recipient PIN"
                          className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white pl-10 pr-4 text-sm font-mono tracking-widest text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePinSubmit(task.id)}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-[#13201B] text-white text-sm font-medium hover:bg-stone-800 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Confirm PIN Hand-over
                      </button>
                    </div>
                  </div>
                )}

                {fb && (
                  <p
                    role="alert"
                    className={`text-xs font-medium rounded-xl px-3.5 py-2.5 border ${
                      fb.ok
                        ? 'bg-[#E8EFEA] border-[#145C48]/30 text-[#0F4637]'
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {fb.msg}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

interface AdminDashboardProps {
  users: PrototypeUser[];
  slotConfigs: SlotConfig[];
  auditLogs: AuditLogEntry[];
  onAddUser: (user: PrototypeUser) => void;
  onToggleUserActive: (id: string) => void;
  onResetUserPin: (id: string) => void;
  onUpdateSlotCapacity: (time: string, delta: number) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  users,
  slotConfigs,
  auditLogs,
  onAddUser,
  onToggleUserActive,
  onResetUserPin,
  onUpdateSlotCapacity,
}) => {
  const [newCode, setNewCode] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('health_worker');

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newLabel.trim()) return;
    onAddUser({
      id: `u-${Date.now()}`,
      code: newCode.trim().toUpperCase(),
      displayLabel: newLabel.trim(),
      role: newRole,
      facilityName: 'Kampala Pilot Clinic',
      active: true,
    });
    setNewCode('');
    setNewLabel('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#13201B] text-balance">
          Administrator Console
        </h1>
        <p className="mt-1.5 text-sm text-[#46564F] max-w-2xl leading-relaxed">
          Manage role-based access accounts, configure daily clinic booking slot capacity, and audit every security-sensitive action.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* User & Role Management */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#145C48]" />
            <h2 className="text-lg font-semibold text-[#13201B]">Role-Based Accounts ({users.length})</h2>
          </div>

          <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="Code e.g. HW-209"
              className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm font-mono text-[#13201B]"
            />
            <input
              type="text"
              required
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Label (No real names)"
              className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-[#13201B]"
            />
            <div className="flex gap-2">
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="flex-1 min-h-[44px] rounded-xl border border-stone-300 bg-white px-2.5 text-xs text-[#13201B]"
              >
                <option value="patient">Patient</option>
                <option value="health_worker">Health Worker</option>
                <option value="pharmacy">Pharmacy</option>
                <option value="delivery_agent">Delivery Agent</option>
                <option value="administrator">Administrator</option>
              </select>
              <button
                type="submit"
                aria-label="Add user"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#145C48] text-white flex items-center justify-center hover:bg-[#0F4637] shrink-0 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="divide-y divide-stone-100">
            {users.map((u) => (
              <div key={u.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#13201B]">{u.displayLabel}</div>
                  <div className="text-xs font-mono text-[#46564F]">
                    {u.code} · {u.role.replace('_', ' ')} · {u.pinHash ? 'PIN set' : 'First-run setup'}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {u.pinHash && (
                    <button
                      type="button"
                      onClick={() => onResetUserPin(u.id)}
                      className="min-h-[38px] px-3 py-1 rounded-lg border border-stone-300 bg-white text-xs font-medium text-[#13201B] hover:bg-stone-50 cursor-pointer"
                    >
                      Reset PIN
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleUserActive(u.id)}
                    className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                      u.active ? 'bg-[#E8EFEA] text-[#0F4637]' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {u.active ? 'Active' : 'Suspended'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Slot Capacity Settings */}
        <section className="lg:col-span-5 rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#13201B]">Facility Daily Slot Capacity</h2>
          <p className="text-xs text-[#46564F]">
            Adjust maximum patient bookings per time window at Kampala Pilot Clinic.
          </p>
          <div className="divide-y divide-stone-100">
            {slotConfigs.map((slot) => (
              <div key={slot.time} className="py-3 flex items-center justify-between gap-4">
                <span className="text-sm font-mono font-semibold text-[#13201B]">{slot.time}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateSlotCapacity(slot.time, -1)}
                    className="min-h-[38px] min-w-[38px] rounded-lg border border-stone-300 text-sm font-semibold hover:bg-stone-50 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-sm font-mono font-semibold">
                    {slot.capacity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateSlotCapacity(slot.time, 1)}
                    className="min-h-[38px] min-w-[38px] rounded-lg border border-stone-300 text-sm font-semibold hover:bg-stone-50 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Audit Log */}
      <section className="rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#13201B]">System Audit Log ({auditLogs.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-[#46564F]">
                <th className="py-2.5 pr-4 font-medium">Timestamp</th>
                <th className="py-2.5 pr-4 font-medium">Actor</th>
                <th className="py-2.5 pr-4 font-medium">Role</th>
                <th className="py-2.5 pr-4 font-medium">Action</th>
                <th className="py-2.5 font-medium text-right">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {auditLogs.slice(0, 20).map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 pr-4 font-mono text-[#46564F] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                  </td>
                  <td className="py-2.5 pr-4 font-mono font-medium text-[#13201B] whitespace-nowrap">
                    {log.actorCode}
                  </td>
                  <td className="py-2.5 pr-4 text-[#46564F] whitespace-nowrap">
                    {log.role.replace('_', ' ')}
                  </td>
                  <td className="py-2.5 pr-4 text-[#13201B]">{log.action}</td>
                  <td className="py-2.5 font-mono text-right text-[#145C48] whitespace-nowrap">
                    {log.targetId}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
