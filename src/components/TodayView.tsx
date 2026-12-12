import React, {useRef, useState} from 'react';
import {
  BookImage,
  Calendar,
  CalendarRange,
  Check,
  Download,
  HeartHandshake,
  MessageSquareText,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react';
import {TranslationBundle} from '../i18n/translations';
import {AppStatePayload, CareSettings, DoseLog, ReminderItem} from '../types';
import {computeStreak, getFutureDateISO, getTodayISO, isValidBackupPayload} from '../utils/storage';
import {PWAInstallButton} from './PWAInstallButton';
import { MLDAICompanion } from './MLDAICompanion';

interface TodayViewProps {
  state: AppStatePayload;
  t: TranslationBundle;
  onToggleDose: (date: string, slot: 'morning' | 'evening') => void;
  onUpdateSchedule: (schedule: CareSettings['doseSchedule']) => void;
  onRestoreState: (restored: AppStatePayload) => void;
  onNavigateTab: (tab: 'bookings' | 'reminders' | 'clinics' | 'support') => void;
  onToggleNonVerbalMode: () => void;
  onOpenCommAid: (tool?: 'phrases' | 'chat' | 'safety') => void;
  onOpenQuickCard: (card: {text: string; metaLabel?: string; pinCode?: string}) => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  state,
  t,
  onToggleDose,
  onUpdateSchedule,
  onRestoreState,
  onNavigateTab,
  onToggleNonVerbalMode,
  onOpenCommAid,
  onOpenQuickCard,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [routineImgFailed, setRoutineImgFailed] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const todayISO = getTodayISO();
  const discreet = state.settings.discreetMode;
  const nonVerbalMode = state.settings.nonVerbalMode;
  const schedule = state.settings.doseSchedule;
  const streak = computeStreak(state.doseLogs, schedule);

  const todayLog: DoseLog = state.doseLogs[todayISO] ?? {
    date: todayISO,
    morningTaken: false,
    eveningTaken: false,
    updatedAt: '',
  };

  // Build 7-day strip ending today
  const weekDays = Array.from({length: 7}, (_, idx) => {
    const offset = idx - 6;
    const iso = getFutureDateISO(offset);
    const d = new Date(iso + 'T00:00:00');
    const weekday = d.toLocaleDateString(undefined, {weekday: 'short'}).slice(0, 1);
    const dayNum = d.getDate();
    const log = state.doseLogs[iso];
    const completed = log
      ? schedule === 'once-daily'
        ? log.morningTaken
        : log.morningTaken && log.eveningTaken
      : false;
    return {iso, weekday, dayNum, completed, isToday: iso === todayISO};
  });

  const activeLog: DoseLog = state.doseLogs[selectedDate] ?? {
    date: selectedDate,
    morningTaken: false,
    eveningTaken: false,
    updatedAt: '',
  };

  // Next upcoming appointment
  const upcomingAppointments: ReminderItem[] = state.reminders
    .filter((r) => r.kind === 'appointment' && r.enabled && (r.date ?? '') >= todayISO)
    .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
  const nextAppt = upcomingAppointments[0];
  const daysUntilNext = nextAppt?.date
    ? Math.max(
        0,
        Math.round(
          (new Date(nextAppt.date + 'T00:00:00').getTime() - new Date(todayISO + 'T00:00:00').getTime()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : null;

  const progressRatio =
    schedule === 'once-daily'
      ? activeLog.morningTaken
        ? 1
        : 0
      : (activeLog.morningTaken ? 0.5 : 0) + (activeLog.eveningTaken ? 0.5 : 0);

  const ringCircumference = 2 * Math.PI * 24;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `care-connect-backup-${todayISO}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupFeedback(t.backupSaved);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        if (isValidBackupPayload(parsed)) {
          onRestoreState(parsed);
          setBackupFeedback(t.backupRestored);
        } else {
          setBackupFeedback(t.backupError);
        }
      } catch {
        setBackupFeedback(t.backupError);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#DCE3DE] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#46564F]">
              <ShieldCheck className="w-4 h-4 text-[#145C48] shrink-0" />
              <span>{t.onlineReady}</span>
              <span aria-hidden="true">·</span>
              <span>{discreet ? t.discreetActiveLabel : t.discreetOffLabel}</span>
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight text-[#13201B] text-balance leading-[1.15]">
              {discreet ? t.heroTitleDiscreet : t.heroTitleDirect}
            </h1>
            <p className="mt-3 text-base text-[#46564F] leading-relaxed max-w-2xl">
              {discreet ? t.heroSubtitleDiscreet : t.heroSubtitleDirect}
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-stone-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#145C48] text-white text-sm font-medium hover:bg-[#0F4637] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>{t.navBookings}</span>
            </button>
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => onNavigateTab('clinics')}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white text-[#13201B] text-sm font-medium hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.navClinics}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('support')}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE3DE] bg-[#E8EFEA] text-[#13201B] text-sm font-medium hover:bg-[#DCE3DE]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4 text-[#145C48] shrink-0" />
              <span>{t.navSupport}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#DCE3DE] bg-[#E8EFEA] min-h-[220px] relative">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/care_journey_hero_1796808939856.jpg"
              alt="Morning mist over green hills in Uganda at sunrise"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full min-h-[220px] bg-gradient-to-br from-[#145C48]/20 via-[#E8EFEA] to-[#D9ECE3] flex items-center justify-center p-8">
              <ShieldCheck className="w-12 h-12 text-[#145C48]" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end p-6">
            <div className="text-white">
              <div className="text-xs text-white/80">
                {t.todayLabel} · {new Date(todayISO + 'T00:00:00').toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
              </div>
              <div className="mt-1 text-lg font-semibold">
                {streak} {t.streakDaysLabel}
              </div>
            </div>
          </div>
        </div>
      </section>

      <MLDAICompanion />


{/* PEP Emergency Support */}
<section className="rounded-3xl bg-white border border-amber-200 p-5 sm:p-6 space-y-4">
  <div className="flex items-start gap-3">
    <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
      <ShieldCheck className="w-6 h-6" />
    </div>

    <div>
      <h2 className="text-lg font-semibold text-[#13201B]">
        PEP Emergency Support
      </h2>
      <p className="text-sm text-[#46564F] mt-1">
        Information and access to Post-Exposure Prophylaxis (PEP).
      </p>
    </div>
  </div>

  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
    <p className="text-sm font-semibold text-amber-900">
      Had a possible recent HIV exposure?
    </p>
    <p className="text-sm text-amber-900 mt-2 leading-relaxed">
      Seek medical care immediately. PEP must be started as soon
      as possible, no later than 72 hours after possible exposure.
      A healthcare professional will assess whether PEP is suitable.
    </p>
    <p className="text-sm text-amber-900 mt-2">
      When prescribed, PEP is generally taken for 28 days.
    </p>
  </div>

  <div className="flex flex-wrap gap-3">
    <button
      type="button"
      onClick={() => onNavigateTab('clinics')}
      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#145C48] text-white text-sm font-medium hover:bg-[#0F4637]"
    >
      Find a healthcare facility
    </button>

    <button
      type="button"
      onClick={() => onNavigateTab('bookings')}
      className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white text-[#13201B] text-sm font-medium hover:bg-stone-50"
    >
      Appointment services
    </button>
  </div>

  <p className="text-xs text-[#46564F]">
    PEP is different from ongoing ART. Do not wait for an online
    appointment or AI response if you may need emergency PEP.
  </p>
</section>


      {/* Speech-Free & Visual One-Tap Interaction Hub */}
      {nonVerbalMode ? (
        <section
          aria-label="Speech-Free Visual Controls"
          className="rounded-3xl bg-white border border-[#145C48]/35 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-[#145C48]">
                Speech-Free Visual Mode Active · One-Tap Interaction
              </div>
              <h2 className="mt-0.5 text-lg font-semibold text-[#13201B]">
                Tap an icon to act without speaking or typing
              </h2>
            </div>
            <button
              type="button"
              onClick={onToggleNonVerbalMode}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-stone-300 bg-white text-xs font-medium text-[#46564F] hover:text-[#13201B] hover:bg-stone-50 whitespace-nowrap cursor-pointer"
            >
              Standard Mode
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <button
              type="button"
              onClick={() => onToggleDose(todayISO, 'morning')}
              className={`min-h-[92px] rounded-2xl p-4 flex flex-col items-start justify-between gap-2 text-left border transition-colors cursor-pointer ${
                todayLog.morningTaken
                  ? 'bg-[#145C48] border-[#145C48] text-white hover:bg-[#0F4637]'
                  : 'bg-[#E8EFEA] border-[#DCE3DE] text-[#13201B] hover:bg-[#DCE3DE]/70'
              }`}
            >
              <Check className="w-6 h-6 shrink-0" />
              <div>
                <div className="text-sm font-semibold leading-tight">
                  {todayLog.morningTaken ? t.takenDone : t.markTaken}
                </div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    todayLog.morningTaken ? 'text-white/80' : 'text-[#46564F]'
                  }`}
                >
                  {t.todayLabel}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenQuickCard({
                  text: 'I am non-verbal and cannot speak. Please communicate with me in writing or text.',
                  metaLabel: `Patient ID ${state.settings.activeUserCode}`,
                })
              }
              className="min-h-[92px] rounded-2xl p-4 bg-[#F3F6F4] hover:bg-[#E8EFEA] border border-[#DCE3DE] text-[#13201B] flex flex-col items-start justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <UserCheck className="w-6 h-6 text-[#145C48] shrink-0" />
              <div>
                <div className="text-sm font-semibold leading-tight">Show Clinic ID Card</div>
                <div className="text-[11px] text-[#46564F] mt-0.5 font-mono">
                  {state.settings.activeUserCode}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenCommAid('safety')}
              className="min-h-[92px] rounded-2xl p-4 bg-[#F3F6F4] hover:bg-[#E8EFEA] border border-[#DCE3DE] text-[#13201B] flex flex-col items-start justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <BookImage className="w-6 h-6 text-[#145C48] shrink-0" />
              <div>
                <div className="text-sm font-semibold leading-tight">Visual Safety Guide</div>
                <div className="text-[11px] text-[#46564F] mt-0.5">4 picture measures</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="min-h-[92px] rounded-2xl p-4 bg-[#F3F6F4] hover:bg-[#E8EFEA] border border-[#DCE3DE] text-[#13201B] flex flex-col items-start justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <CalendarRange className="w-6 h-6 text-[#145C48] shrink-0" />
              <div>
                <div className="text-sm font-semibold leading-tight">Book / Refill</div>
                <div className="text-[11px] text-[#46564F] mt-0.5">SMS-only hand-over</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenCommAid('chat')}
              className="min-h-[92px] rounded-2xl p-4 bg-[#F3F6F4] hover:bg-[#E8EFEA] border border-[#DCE3DE] text-[#13201B] flex flex-col items-start justify-between gap-2 text-left transition-colors cursor-pointer col-span-2 sm:col-span-1"
            >
              <MessageSquareText className="w-6 h-6 text-[#145C48] shrink-0" />
              <div>
                <div className="text-sm font-semibold leading-tight">Silent Desk Chat</div>
                <div className="text-[11px] text-[#46564F] mt-0.5">Pass-the-phone text</div>
              </div>
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl bg-[#E8EFEA] border border-[#DCE3DE] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-[#145C48] flex items-center justify-center shrink-0">
              <BookImage className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#13201B]">
                Speech-Free Visual Mode & Illustrated HIV Safety Guides
              </div>
              <p className="text-xs text-[#46564F] leading-relaxed">
                Designed for non-verbal and speech-impaired users — one-tap icon controls, full-screen cards, and picture safety measures.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenCommAid('safety')}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-stone-300 text-[#13201B] text-xs font-medium hover:bg-stone-50 whitespace-nowrap cursor-pointer"
            >
              View Safety Pictures
            </button>
            <button
              type="button"
              onClick={onToggleNonVerbalMode}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#145C48] text-white text-xs font-medium hover:bg-[#0F4637] whitespace-nowrap cursor-pointer"
            >
              Turn On Visual Mode
            </button>
          </div>
        </section>
      )}

      {/* Metrics & Upcoming Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl bg-white border border-[#DCE3DE] p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#46564F]">{t.todayChecklistTitle}</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#13201B]">
              {Math.round(progressRatio * 100)}%
            </div>
            <div className="mt-1 text-xs text-[#46564F]">
              {schedule === 'once-daily' ? t.onceDaily : t.twiceDaily}
            </div>
          </div>
          <svg className="w-14 h-14 -rotate-90 shrink-0" viewBox="0 0 60 60" aria-hidden="true">
            <circle cx="30" cy="30" r="24" fill="none" stroke="#E8EFEA" strokeWidth="6" />
            <circle
              cx="30"
              cy="30"
              r="24"
              fill="none"
              stroke="#145C48"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
          </svg>
        </div>

        <div className="rounded-2xl bg-white border border-[#DCE3DE] p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#46564F]">{t.streakDaysLabel}</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#13201B]">{streak}</div>
            <div className="mt-1 text-xs text-[#46564F]">
              {selectedDate === todayISO ? t.todayLabel : selectedDate}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#145C48]/10 text-[#145C48] flex items-center justify-center shrink-0">
            <Check className="w-6 h-6" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('reminders')}
          className="rounded-2xl bg-white border border-[#DCE3DE] p-5 flex items-center justify-between gap-4 text-left hover:border-[#145C48]/40 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-xs text-[#46564F]">{t.nextAppointmentLabel}</div>
            {nextAppt ? (
              <>
                <div className="mt-1 text-base font-semibold text-[#13201B] truncate">
                  {discreet || nextAppt.discreetEnabled ? nextAppt.discreetTitle : nextAppt.title}
                </div>
                <div className="mt-1 text-xs font-mono text-[#145C48]">
                  {daysUntilNext === 0 ? t.todayLabel : `${daysUntilNext} ${t.daysLeft}`} · {nextAppt.date}
                </div>
              </>
            ) : (
              <div className="mt-1 text-sm font-medium text-[#46564F]">
                {t.noUpcomingAppointment}
              </div>
            )}
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E8EFEA] text-[#13201B] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
        </button>
      </section>

      {/* Main Tracker + Routine Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#DCE3DE] p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-[#13201B]">{t.todayChecklistTitle}</h2>
              <p className="mt-1 text-xs text-[#46564F] font-mono">{selectedDate}</p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#F3F6F4] rounded-xl border border-[#DCE3DE]">
              <button
                type="button"
                onClick={() => onUpdateSchedule('once-daily')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  schedule === 'once-daily'
                    ? 'bg-white text-[#13201B] shadow-xs'
                    : 'text-[#46564F] hover:text-[#13201B]'
                }`}
              >
                {t.onceDaily}
              </button>
              <button
                type="button"
                onClick={() => onUpdateSchedule('twice-daily')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  schedule === 'twice-daily'
                    ? 'bg-white text-[#13201B] shadow-xs'
                    : 'text-[#46564F] hover:text-[#13201B]'
                }`}
              >
                {t.twiceDaily}
              </button>
            </div>
          </div>

          {/* 7-day interactive scroller */}
          <div className="mt-6 grid grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const isSelected = day.iso === selectedDate;
              return (
                <button
                  key={day.iso}
                  type="button"
                  onClick={() => setSelectedDate(day.iso)}
                  className={`min-h-[60px] rounded-2xl flex flex-col items-center justify-center gap-1 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#145C48] border-[#145C48] text-white'
                      : day.completed
                        ? 'bg-[#E8EFEA] border-[#145C48]/30 text-[#13201B]'
                        : 'bg-[#F3F6F4] border-[#DCE3DE] text-[#46564F] hover:bg-[#E8EFEA]/60'
                  }`}
                >
                  <span className="text-[11px] font-medium">{day.weekday}</span>
                  <span className="text-sm font-mono font-semibold">{day.dayNum}</span>
                </button>
              );
            })}
          </div>

          {/* Dose check-in rows */}
          <div className="mt-6 divide-y divide-stone-100">
            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-base font-medium text-[#13201B]">
                  {discreet ? t.morningDoseDiscreet : t.morningDoseDirect}
                </div>
                <div className="mt-0.5 text-xs font-mono text-[#46564F]">
                  {state.settings.morningTime}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleDose(selectedDate, 'morning')}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeLog.morningTaken
                    ? 'bg-[#145C48] text-white hover:bg-[#0F4637]'
                    : 'bg-[#F3F6F4] text-[#13201B] border border-stone-300 hover:bg-[#E8EFEA]'
                }`}
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>{activeLog.morningTaken ? t.takenDone : t.markTaken}</span>
              </button>
            </div>

            {schedule === 'twice-daily' && (
              <div className="py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-base font-medium text-[#13201B]">
                    {discreet ? t.eveningDoseDiscreet : t.eveningDoseDirect}
                  </div>
                  <div className="mt-0.5 text-xs font-mono text-[#46564F]">
                    {state.settings.eveningTime}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleDose(selectedDate, 'evening')}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeLog.eveningTaken
                      ? 'bg-[#145C48] text-white hover:bg-[#0F4637]'
                      : 'bg-[#F3F6F4] text-[#13201B] border border-stone-300 hover:bg-[#E8EFEA]'
                  }`}
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{activeLog.eveningTaken ? t.takenDone : t.markTaken}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Wellness Routine & Offline Backup Card */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-[#DCE3DE] overflow-hidden">
          <div className="aspect-[4/3] w-full bg-[#E8EFEA] overflow-hidden">
            {!routineImgFailed ? (
              <img
                src="/src/assets/images/daily_wellness_routine_1796808940488.jpg"
                alt="Fresh glass of water on a woven coaster in warm daylight"
                referrerPolicy="no-referrer"
                onError={() => setRoutineImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#E8EFEA] to-[#D9ECE3] flex items-center justify-center">
                <ShieldCheck className="w-10 h-10 text-[#145C48]" />
              </div>
            )}
          </div>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-[#13201B]">
              {t.exportBackup}
            </h3>
            <p className="mt-1.5 text-sm text-[#46564F] leading-relaxed">
              {t.onlineReady}. Save a private file to transfer your reminders and saved clinics if you switch phones.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportBackup}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#13201B] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{t.exportBackup}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white text-[#13201B] text-sm font-medium inline-flex items-center gap-2 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>{t.importBackup}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
            {backupFeedback && (
              <p className="mt-3 text-xs font-medium text-[#145C48]">{backupFeedback}</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
