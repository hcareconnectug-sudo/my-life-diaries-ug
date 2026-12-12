import React, {useState} from 'react';
import {Bell, CalendarPlus, Plus, Trash2} from 'lucide-react';
import {TranslationBundle} from '../i18n/translations';
import {ReminderItem} from '../types';
import {buildICSFile, getFutureDateISO} from '../utils/storage';

interface RemindersViewProps {
  reminders: ReminderItem[];
  discreetMode: boolean;
  notificationsEnabled: boolean;
  t: TranslationBundle;
  onAddReminder: (reminder: ReminderItem) => void;
  onToggleReminder: (id: string) => void;
  onToggleDiscreet: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onEnableNotifications: () => Promise<void>;
  onSendTestNotification: () => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  reminders,
  discreetMode,
  notificationsEnabled,
  t,
  onAddReminder,
  onToggleReminder,
  onToggleDiscreet,
  onDeleteReminder,
  onEnableNotifications,
  onSendTestNotification,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [kind, setKind] = useState<'medication' | 'appointment'>('appointment');
  const [title, setTitle] = useState('');
  const [discreetTitle, setDiscreetTitle] = useState('Morning Water & Routine');
  const [time, setTime] = useState('09:00');
  const [date, setDate] = useState(getFutureDateISO(7));
  const [locationNote, setLocationNote] = useState('');
  const [discreetEnabled, setDiscreetEnabled] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: ReminderItem = {
      id: `rem-${Date.now()}`,
      kind,
      title: title.trim(),
      discreetTitle: discreetTitle.trim() || 'Daily Check-in',
      time,
      date: kind === 'appointment' ? date : undefined,
      frequency: kind === 'medication' ? 'daily' : 'once',
      enabled: true,
      discreetEnabled,
      locationNote: locationNote.trim() || undefined,
    };
    onAddReminder(item);
    setTitle('');
    setLocationNote('');
    setShowForm(false);
  };

  const handleDownloadICS = () => {
    const ics = buildICSFile(reminders, discreetMode);
    const blob = new Blob([ics], {type: 'text/calendar;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'care-schedule.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#13201B] text-balance">
            {t.remindersHeading}
          </h1>
          <p className="mt-1.5 text-sm text-[#46564F] max-w-2xl leading-relaxed">
            {t.remindersSubheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void onEnableNotifications()}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              notificationsEnabled
                ? 'bg-[#D9ECE3] text-[#0F4637]'
                : 'border border-stone-300 bg-white text-[#13201B] hover:bg-stone-50'
            }`}
          >
            <Bell className="w-4 h-4 shrink-0" />
            <span>{notificationsEnabled ? t.notificationsActive : t.enableNotifications}</span>
          </button>

          <button
            type="button"
            onClick={onSendTestNotification}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white text-[#13201B] text-sm font-medium hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.testNotification}
          </button>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#145C48] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#0F4637] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.addReminder}</span>
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-5"
        >
          <div className="inline-flex items-center gap-1 p-1 bg-[#F3F6F4] rounded-xl border border-[#DCE3DE]">
            <button
              type="button"
              onClick={() => {
                setKind('medication');
                setDiscreetTitle('Morning Water & Routine');
              }}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                kind === 'medication' ? 'bg-white text-[#13201B] shadow-xs' : 'text-[#46564F]'
              }`}
            >
              {t.reminderTypeMed}
            </button>
            <button
              type="button"
              onClick={() => {
                setKind('appointment');
                setDiscreetTitle('Town Errand & Check-in');
              }}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                kind === 'appointment' ? 'bg-white text-[#13201B] shadow-xs' : 'text-[#46564F]'
              }`}
            >
              {t.reminderTypeAppt}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                {t.directTitleLabel}
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={kind === 'medication' ? 'Evening ART Dose' : 'ART Refill Visit'}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                {t.discreetTitleLabel}
              </span>
              <input
                type="text"
                required
                value={discreetTitle}
                onChange={(e) => setDiscreetTitle(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">{t.timeLabel}</span>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-mono text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>

            {kind === 'appointment' && (
              <label className="block">
                <span className="block text-xs font-medium text-[#46564F] mb-1.5">{t.dateLabel}</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-mono text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                />
              </label>
            )}

            <label className="block md:col-span-2">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                {t.locationNoteLabel}
              </span>
              <input
                type="text"
                value={locationNote}
                onChange={(e) => setLocationNote(e.target.value)}
                placeholder="e.g. Outpatient Desk 2"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>
          </div>

          <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={discreetEnabled}
              onChange={(e) => setDiscreetEnabled(e.target.checked)}
              className="w-5 h-5 accent-[#145C48] rounded"
            />
            <span className="text-sm text-[#13201B]">{t.useDiscreetText}</span>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#145C48] text-white text-sm font-medium hover:bg-[#0F4637] transition-colors cursor-pointer"
            >
              {t.saveReminder}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white text-[#46564F] text-sm font-medium hover:bg-stone-50 transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {/* Reminders List */}
      <div className="rounded-3xl bg-white border border-[#DCE3DE] divide-y divide-stone-100">
        {reminders.map((item) => {
          const shownTitle = discreetMode || item.discreetEnabled ? item.discreetTitle : item.title;
          return (
            <div
              key={item.id}
              className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#46564F]">
                  <span>{item.kind === 'medication' ? t.reminderTypeMed : t.reminderTypeAppt}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{item.time}</span>
                  {item.date && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{item.date}</span>
                    </>
                  )}
                  {item.locationNote && !discreetMode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.locationNote}</span>
                    </>
                  )}
                </div>
                <div className="mt-1.5 text-base font-semibold text-[#13201B]">{shownTitle}</div>
                {!discreetMode && item.discreetEnabled && (
                  <div className="mt-1 text-xs text-[#46564F]">
                    {t.directTitleLabel}: {item.title}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleDiscreet(item.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    item.discreetEnabled
                      ? 'bg-[#D9ECE3]/60 border-[#145C48]/30 text-[#0F4637]'
                      : 'bg-white border-stone-300 text-[#46564F]'
                  }`}
                >
                  {item.discreetEnabled ? t.discreetActiveLabel : t.discreetOffLabel}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleReminder(item.id)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    item.enabled
                      ? 'bg-[#145C48] text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {item.enabled ? 'On' : 'Paused'}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteReminder(item.id)}
                  aria-label={`Delete ${shownTitle}`}
                  className="min-h-[44px] min-w-[44px] rounded-xl text-stone-500 hover:bg-stone-100 hover:text-red-700 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Offline phone calendar export */}
      <div className="rounded-2xl bg-[#E8EFEA] border border-[#DCE3DE] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#46564F]">
          Export your discreet schedule to your phone&apos;s native calendar so alarms ring even if your browser is closed.
        </p>
        <button
          type="button"
          onClick={handleDownloadICS}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-300 text-[#13201B] text-sm font-medium inline-flex items-center gap-2 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4 text-[#145C48] shrink-0" />
          <span>{t.downloadCalendar}</span>
        </button>
      </div>
    </div>
  );
};
