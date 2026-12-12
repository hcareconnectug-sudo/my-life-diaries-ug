import React, {useState} from 'react';
import {
  BatteryLow,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lock,
  MessageSquare,
  PhoneCall,
  Shield,
  Smile,
  Sun,
  Trash2,
} from 'lucide-react';
import {TranslationBundle} from '../i18n/translations';
import {CustomQuickPhrase, JournalEntry, LanguageCode} from '../types';
import {getTodayISO} from '../utils/storage';
import {NonVerbalCommAid} from './NonVerbalCommAid';
import {VisualSafetyGuides} from './VisualSafetyGuides';

interface SupportViewProps {
  t: TranslationBundle;
  language: LanguageCode;
  discreetMode: boolean;
  nonVerbalMode: boolean;
  patientCode: string;
  customPhrases: CustomQuickPhrase[];
  journal: JournalEntry[];
  pinEnabled: boolean;
  pinCode: string;
  showPersonalTools?: boolean;
  onToggleNonVerbalMode: () => void;
  onAddCustomPhrase: (phrase: CustomQuickPhrase) => void;
  onDeleteCustomPhrase: (id: string) => void;
  onAddJournal: (entry: JournalEntry) => void;
  onDeleteJournal: (id: string) => void;
  onUpdatePin: (enabled: boolean, code: string) => void;
}

const VERIFIED_UGANDA_HELPLINES = [
  {
    id: 'moh-1',
    name: 'Uganda Ministry of Health Toll-Free Helpline',
    detail: '24/7 National HIV/TB & Health Consultation Call Center',
    phone: '0800-100-066',
    telHref: 'tel:0800100066',
  },
  {
    id: 'moh-2',
    name: 'Ministry of Health Emergency & Care Line',
    detail: '24/7 Toll-free medical guidance across all Uganda districts',
    phone: '0800-203-033',
    telHref: 'tel:0800203033',
  },
  {
    id: 'taso',
    name: 'TASO Uganda (The AIDS Support Organization)',
    detail: 'Mulago Hospital Complex, Kampala · Confidential peer & clinical support',
    phone: '+256 414 532 580',
    telHref: 'tel:+256414532580',
  },
];

const QUICK_SYMPTOM_TAPS = [
  'Feeling well today',
  'Mild dizziness / nausea',
  'Fatigue / poor sleep',
  'Skin rash or fever',
  'Need refill soon',
];

export const SupportView: React.FC<SupportViewProps> = ({
  t,
  language,
  discreetMode,
  nonVerbalMode,
  patientCode,
  customPhrases,
  journal,
  pinEnabled,
  pinCode,
  showPersonalTools = true,
  onToggleNonVerbalMode,
  onAddCustomPhrase,
  onDeleteCustomPhrase,
  onAddJournal,
  onDeleteJournal,
  onUpdatePin,
}) => {
  const [openGuideId, setOpenGuideId] = useState<string | null>(t.guides[0]?.id ?? null);
  const [supportImgFailed, setSupportImgFailed] = useState(false);
  const [mood, setMood] = useState<JournalEntry['mood']>('calm');
  const [sideEffects, setSideEffects] = useState('');
  const [question, setQuestion] = useState('');
  const [pinDraft, setPinDraft] = useState(pinCode);
  const [pinError, setPinError] = useState<string | null>(null);

  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sideEffects.trim() && !question.trim()) return;
    onAddJournal({
      id: `note-${Date.now()}`,
      date: getTodayISO(),
      mood,
      sideEffects: sideEffects.trim(),
      questionForClinician: question.trim(),
    });
    setSideEffects('');
    setQuestion('');
  };

  const handlePinToggle = () => {
    const sanitized = pinDraft.replace(/\D/g, '').slice(0, 4);
    if (!pinEnabled && sanitized.length !== 4) {
      setPinError(t.pinDigitHint);
      return;
    }
    setPinError(null);
    setPinDraft(sanitized);
    onUpdatePin(!pinEnabled, sanitized);
  };

  const moodLabels: Record<JournalEntry['mood'], string> = {
    calm: t.moodCalm,
    hopeful: t.moodHopeful,
    tired: t.moodTired,
    concerned: t.moodConcerned,
  };

  const moodIcons: Record<JournalEntry['mood'], React.ReactNode> = {
    calm: <Smile className="w-4 h-4 shrink-0" />,
    hopeful: <Sun className="w-4 h-4 shrink-0" />,
    tired: <BatteryLow className="w-4 h-4 shrink-0" />,
    concerned: <HelpCircle className="w-4 h-4 shrink-0" />,
  };

  const handleQuickSymptomTap = (label: string) => {
    setSideEffects((prev) => {
      if (!prev.trim()) return label;
      if (prev.includes(label)) return prev;
      return `${prev.trim()}, ${label}`;
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#13201B] text-balance">
          {t.supportHeading}
        </h1>
        <p className="mt-1.5 text-sm text-[#46564F] max-w-2xl leading-relaxed">
          {t.supportSubheading}
        </p>
      </div>

      {/* Illustrated Visual Health & Safety Measures for Non-Verbal & Visual Learners */}
      <section id="visual-safety-section">
        <VisualSafetyGuides language={language} discreetMode={discreetMode} />
      </section>

      {/* Offline Care Guides + Quiet Editorial Photo */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#DCE3DE] divide-y divide-stone-100">
          {t.guides.map((guide) => {
            const isOpen = openGuideId === guide.id;
            return (
              <div key={guide.id} className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setOpenGuideId(isOpen ? null : guide.id)}
                  className="w-full min-h-[44px] flex items-start justify-between gap-4 text-left cursor-pointer"
                >
                  <div>
                    <div className="text-xs text-[#145C48] font-medium">{guide.category}</div>
                    <div className="mt-1 text-base font-semibold text-[#13201B]">{guide.title}</div>
                    <p className="mt-1 text-sm text-[#46564F] leading-relaxed">{guide.summary}</p>
                  </div>
                  <span className="min-w-[36px] min-h-[36px] rounded-xl bg-[#F3F6F4] flex items-center justify-center text-[#13201B] shrink-0">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <ul className="mt-4 pt-4 border-t border-stone-100 space-y-2.5 text-sm text-[#13201B] leading-relaxed list-disc pl-5">
                    {guide.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {/* Helplines + Editorial Image */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-white border border-[#DCE3DE] overflow-hidden">
            <div className="aspect-[4/3] w-full bg-[#E8EFEA] overflow-hidden">
              {!supportImgFailed ? (
                <img
                  src="/src/assets/images/confidential_support_care_1796808940879.jpg"
                  alt="Warm clay mug and private notebook in calm morning window light"
                  referrerPolicy="no-referrer"
                  onError={() => setSupportImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#E8EFEA] to-[#D9ECE3] flex items-center justify-center">
                  <Shield className="w-10 h-10 text-[#145C48]" />
                </div>
              )}
            </div>
            <div className="p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#13201B]">{t.helplinesTitle}</h2>
              <div className="divide-y divide-stone-100">
                {VERIFIED_UGANDA_HELPLINES.map((line) => (
                  <div key={line.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#13201B]">{line.name}</div>
                      <div className="mt-0.5 text-xs text-[#46564F]">{line.detail}</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={line.telHref}
                        className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#145C48] text-white text-xs font-mono font-medium inline-flex items-center gap-1.5 hover:bg-[#0F4637] transition-colors whitespace-nowrap shrink-0"
                      >
                        <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                        <span>{line.phone}</span>
                      </a>
                      <a
                        href={`sms:${line.phone.replace(/[^\d+]/g, '')}?body=${encodeURIComponent('Hello, I am non-verbal and seeking confidential health guidance by text.')}`}
                        className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#E8EFEA] border border-[#DCE3DE] text-[#0F4637] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#DCE3DE] transition-colors whitespace-nowrap shrink-0"
                      >
                        <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                        <span>Text / SMS</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4-digit PIN lock controls (Patient personal device only) */}
          {showPersonalTools && (
            <div className="rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#145C48]/10 text-[#145C48] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#13201B]">{t.pinSetupTitle}</h2>
                  <p className="mt-1 text-xs text-[#46564F] leading-relaxed">{t.pinSetupDesc}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinDraft}
                  onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder={t.pinDigitHint}
                  className="flex-1 min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-mono tracking-widest text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
                />
                <button
                  type="button"
                  onClick={handlePinToggle}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pinEnabled
                      ? 'border border-stone-300 bg-white text-[#13201B] hover:bg-stone-50'
                      : 'bg-[#145C48] text-white hover:bg-[#0F4637]'
                  }`}
                >
                  {pinEnabled ? t.disablePin : t.enablePin}
                </button>
              </div>
              {pinError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {pinError}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Non-Verbal & Speech-Free Communication Aid (Patient personal device only) */}
      {showPersonalTools && (
        <section className="rounded-3xl bg-white border border-[#DCE3DE] p-6 sm:p-7">
          <NonVerbalCommAid
            language={language}
            discreetMode={discreetMode}
            nonVerbalMode={nonVerbalMode}
            patientCode={patientCode}
            customPhrases={customPhrases}
            onToggleNonVerbalMode={onToggleNonVerbalMode}
            onAddCustomPhrase={onAddCustomPhrase}
            onDeleteCustomPhrase={onDeleteCustomPhrase}
          />
        </section>
      )}

      {/* Private Visit Notes Journal (Patient personal device only) */}
      {showPersonalTools && (
        <section className="rounded-3xl bg-white border border-[#DCE3DE] p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="text-xl font-semibold text-[#13201B]">{t.journalTitle}</h2>
            <p className="mt-1 text-sm text-[#46564F]">{t.journalSubtitle}</p>
          </div>

          <form onSubmit={handleJournalSubmit} className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(['calm', 'hopeful', 'tired', 'concerned'] as JournalEntry['mood'][]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mood === m
                      ? 'bg-[#145C48] border-[#145C48] text-white'
                      : 'bg-[#F3F6F4] border-[#DCE3DE] text-[#46564F] hover:text-[#13201B]'
                  }`}
                >
                  {moodIcons[m]}
                  <span>{moodLabels[m]}</span>
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs text-[#46564F]">Quick tap to add without typing:</div>
              <div className="flex flex-wrap gap-2">
                {QUICK_SYMPTOM_TAPS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleQuickSymptomTap(item)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E8EFEA] hover:bg-[#DCE3DE] text-[#13201B] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                  >
                    + {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                rows={2}
                value={sideEffects}
                onChange={(e) => setSideEffects(e.target.value)}
                placeholder={t.sideEffectsPlaceholder}
                className="w-full rounded-xl border border-stone-300 bg-white p-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
              <textarea
                rows={2}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t.questionPlaceholder}
                className="w-full rounded-xl border border-stone-300 bg-white p-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#145C48] text-white text-sm font-medium hover:bg-[#0F4637] transition-colors cursor-pointer"
            >
              {t.saveJournal}
            </button>
          </form>

          {journal.length > 0 && (
            <div className="pt-4 border-t border-stone-100 divide-y divide-stone-100">
              {journal.map((entry) => (
                <div key={entry.id} className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-[#46564F]">
                      <span className="font-mono">{entry.date}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{moodLabels[entry.mood]}</span>
                    </div>
                    {entry.sideEffects && (
                      <p className="mt-1 text-sm text-[#13201B]">{entry.sideEffects}</p>
                    )}
                    {entry.questionForClinician && (
                      <p className="mt-1 text-xs text-[#145C48] font-medium">
                        {entry.questionForClinician}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteJournal(entry.id)}
                    aria-label="Delete note"
                    className="min-h-[44px] min-w-[44px] rounded-xl text-stone-400 hover:bg-stone-100 hover:text-red-700 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <p className="text-xs text-[#46564F] leading-relaxed border-t border-[#DCE3DE] pt-5">
        {t.medicalNotice}
      </p>
    </div>
  );
};
