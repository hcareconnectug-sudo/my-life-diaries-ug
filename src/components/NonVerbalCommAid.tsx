import React, {useEffect, useState} from 'react';
import {
  AlertCircle,
  BookImage,
  Lock,
  Maximize2,
  MessageSquareText,
  Pill,
  Plus,
  Send,
  Smile,
  Square,
  Stethoscope,
  Thermometer,
  Trash2,
  Truck,
  UserCheck,
  Volume2,
  X,
} from 'lucide-react';
import {CustomQuickPhrase, LanguageCode} from '../types';
import {VisualSafetyGuides} from './VisualSafetyGuides';

type PhraseCategory = 'clinic' | 'refill' | 'symptoms' | 'delivery';

interface PresetPhrase {
  id: string;
  category: PhraseCategory;
  direct: Record<LanguageCode, string>;
  discreet: string;
}

const PRESET_PHRASES: PresetPhrase[] = [
  {
    id: 'nv-intro',
    category: 'clinic',
    direct: {
      en: 'I am non-verbal and cannot speak. Please communicate with me in writing or text.',
      lg: 'Sisobola kwogera. Nsaba tuwuliziganye nga tuwandiika ku ssimu oba ku lupapula.',
      nyn: 'Tindikubaasa kugamba. Nyabura we tugambe omu kuhandiika aha simu nari orupapura.',
      ach: 'Pe atwero lok. Tim ber walok i coc i cim onyo i karatac.',
      sw: 'Siwezi kuzungumza. Tafadhali tuwasiliane kwa maandishi au ujumbe mfupi.',
    },
    discreet: 'I am non-verbal and cannot speak. Please communicate with me in writing or text.',
  },
  {
    id: 'nv-appt',
    category: 'clinic',
    direct: {
      en: 'I have a scheduled appointment today. Here is my Patient ID.',
      lg: 'Nnina olunaku lw’eddwaaliro leero. Eno ye namba yange ey’obujjanjabi.',
      nyn: 'Nyine okutaayaayira irwariro erizooba. Egi niyo namba yangye.',
      ach: 'Atye ki cito i ot yat tin. Man aye namba na.',
      sw: 'Nina miadi iliyopangwa leo. Hii hapa ni namba yangu ya mteja.',
    },
    discreet: 'I have a scheduled check-in today. Here is my reference ID.',
  },
  {
    id: 'nv-private',
    category: 'clinic',
    direct: {
      en: 'Please assist me in a private room for confidentiality.',
      lg: 'Nsaba onnyambire mu kasenge ak’ekyama olw’obukuumi bw’ebyama byange.',
      nyn: 'Nyabura we onyambire omu kishengye ky’ekihama.',
      ach: 'Tim ber ikony an i ot me mung pi gwoko mung na.',
      sw: 'Tafadhali nihudumie katika chumba cha faragha kwa usiri.',
    },
    discreet: 'Please assist me in a quiet private room.',
  },
  {
    id: 'nv-usl',
    category: 'clinic',
    direct: {
      en: 'If available, I would like a Uganda Sign Language (USL) interpreter.',
      lg: 'Bwe kiba kisoboka, neetaaga omutaputa w’olulimi lw’obubonero (Uganda Sign Language).',
      nyn: 'Ku kiraabe nikibaasika, ninyenda omushoboorozi w’orurimi rw’obumanyiso (USL).',
      ach: 'Ka twere, amito lalok me leb me cingo (Uganda Sign Language).',
      sw: 'Ikiwezekana, nahitaji mkalimani wa Lugha ya Alama ya Uganda (USL).',
    },
    discreet: 'If available, I would like a Uganda Sign Language (USL) interpreter.',
  },
  {
    id: 'nv-refill-collect',
    category: 'refill',
    direct: {
      en: 'I am here to collect my scheduled ART refill.',
      lg: 'Nzize okufuna eddagala lyange erya ART.',
      nyn: 'Naizire kutwara emibazi yangye ya ART.',
      ach: 'Abino me kwanyo yat na me ART.',
      sw: 'Nimekuja kuchukua dawa zangu za ART zilizopangwa.',
    },
    discreet: 'I am here to collect my scheduled pharmacy package.',
  },
  {
    id: 'nv-refill-low',
    category: 'refill',
    direct: {
      en: 'My medication is running low (less than 5 days left).',
      lg: 'Eddagala lyange liri kumpi kuggwaako (nsigazza ennaku ezitawera 5).',
      nyn: 'Emibazi yangye eri haihi kuhwaho (nsigaize ebiro bitarikuhika 5).',
      ach: 'Yat na dong cok tum (odong nino ma pe romo 5).',
      sw: 'Dawa zangu zinakaribia kuisha (zimebaki chini ya siku 5).',
    },
    discreet: 'My regular supply is running low (under 5 days left).',
  },
  {
    id: 'nv-refill-travel',
    category: 'refill',
    direct: {
      en: 'I am traveling upcountry. Can I receive a multi-month supply?',
      lg: 'Ngenda ku lugendo mu byalo. Nsobola okufuna eddagala ly’emyezi egiwerako?',
      nyn: 'Ninyenda kugyenda omu byaro. Nimbaasa kuheebwa emibazi y’ameezi mingi?',
      ach: 'Abicito i wot kama bor. Atwero nongo yat me dwe mapol?',
      sw: 'Nasafiri kwenda kijijini. Je, naweza kupata dawa za miezi kadhaa?',
    },
    discreet: 'I am traveling upcountry. Can I receive a multi-month supply?',
  },
  {
    id: 'nv-refill-date',
    category: 'refill',
    direct: {
      en: 'Please write down my next clinic return date clearly.',
      lg: 'Nsaba ompandiikire bulungi olunaku oluddako lw’okudda ku ddwaaliro.',
      nyn: 'Nyabura we mpandiikira gye eizooba ry’okugaruka aha irwariro.',
      ach: 'Tim ber ico nino dwe na me dwogo i ot yat maleng.',
      sw: 'Tafadhali niandikie wazi tarehe yangu ijayo ya kurudi kliniki.',
    },
    discreet: 'Please write down my next return date clearly.',
  },
  {
    id: 'nv-sym-nausea',
    category: 'symptoms',
    direct: {
      en: 'I feel dizzy or nauseous after taking my tablets.',
      lg: 'Mpulira kammunguluze oba emmeeme ensiikuuka nga mmaze okumira eddagala.',
      nyn: 'Nimpurira okuzengyera nari okutana naaherize kumira emibazi.',
      ach: 'Awinyo wir wic onyo ic mwoc ka atyeko mato yat.',
      sw: 'Nahisi kizunguzungu au kichefuchefu baada ya kumeza vidonge.',
    },
    discreet: 'I have been feeling dizzy or experiencing mild stomach upset.',
  },
  {
    id: 'nv-sym-rash',
    category: 'symptoms',
    direct: {
      en: 'I have a skin rash, fever, or unusual tiredness.',
      lg: 'Nnina obutulututtu ku lususu, omusujja, oba obukoowu obw’ekitalo.',
      nyn: 'Nyine obuhere aha mubiri, omushwija, nari okuruha munonga.',
      ach: 'Atye ki akeca i kom, lyeto kom, onyo ool ma dit.',
      sw: 'Nina upele kwenye ngozi, homa, au uchovu usio wa kawaida.',
    },
    discreet: 'I have a skin rash, fever, or unusual tiredness.',
  },
  {
    id: 'nv-sym-missed',
    category: 'symptoms',
    direct: {
      en: 'I missed a dose and would like written guidance from the clinician.',
      lg: 'Neerabira okumira eddagala era neetaaga amagezi agawandiikiddwa okuva ku musawo.',
      nyn: 'Nkeebwa kumira omubazi kandi ninyenda obuhabuzi obuhaniikirwe.',
      ach: 'Wiya owil me mato yat dok amito tam ma kico ki bot daktar.',
      sw: 'Nilikosa dozi na nahitaji mwongozo ulioandikwa kutoka kwa daktari.',
    },
    discreet: 'I missed part of my schedule and need brief written guidance.',
  },
  {
    id: 'nv-sym-well',
    category: 'symptoms',
    direct: {
      en: 'I feel healthy today and have no side effects.',
      lg: 'Mpulira bulungi nnyo leero era sirina buzibu bwonna.',
      nyn: 'Nimpurira gye munonga erizooba kandi tiinyine buremeezi bwona.',
      ach: 'Awinyo maber tin dok pe atye ki ayela mo.',
      sw: 'Najisikia vizuri leo na sina madhara yoyote.',
    },
    discreet: 'I feel well today and have no concerns.',
  },
  {
    id: 'nv-del-nocall',
    category: 'delivery',
    direct: {
      en: 'I cannot speak on phone calls. Please send an SMS when you reach the drop-off landmark.',
      lg: 'Sisobola kwogera ku ssimu. Nsaba ompereze obubaka (SMS) ng’otuuse aw’okunkwasiza akasawo.',
      nyn: 'Tindikubaasa kugamba aha simu. Nyabura we nyoherereze SMS waahika.',
      ach: 'Pe atwero lok i cim. Tim ber cwal SMS ka ioo i kabedo.',
      sw: 'Siwezi kuongea kwa simu. Tafadhali tuma ujumbe mfupi (SMS) ukifika.',
    },
    discreet: 'I cannot speak on phone calls. Please send an SMS when you reach the landmark.',
  },
  {
    id: 'nv-del-pin',
    category: 'delivery',
    direct: {
      en: 'Here is my 4-digit one-time hand-over PIN for the plain sealed parcel.',
      lg: 'Eno ye PIN yange ey’ennamba 4 okukakasa okufuna akasawo kange.',
      nyn: 'Egi niyo PIN yangye y’enamba 4 ey’okuhamya akashaho kangye.',
      ach: 'Man aye namba na me PIN (4) me jolo boc na.',
      sw: 'Hii hapa ni PIN yangu ya tarakimu 4 ya kuthibitisha kupokea kifurushi.',
    },
    discreet: 'Here is my 4-digit one-time hand-over PIN for the plain sealed parcel.',
  },
];

const CATEGORY_TABS: {id: PhraseCategory; label: string; icon: React.ReactNode}[] = [
  {id: 'clinic', label: 'Clinic Desk', icon: <Stethoscope className="w-3.5 h-3.5 shrink-0" />},
  {id: 'refill', label: 'Refill & Pharmacy', icon: <Pill className="w-3.5 h-3.5 shrink-0" />},
  {id: 'symptoms', label: 'Symptoms', icon: <Thermometer className="w-3.5 h-3.5 shrink-0" />},
  {id: 'delivery', label: 'Courier Hand-over', icon: <Truck className="w-3.5 h-3.5 shrink-0" />},
];

const VISUAL_ONE_TAP_SYMBOLS: {
  phraseId: string;
  shortLabel: string;
  icon: React.ReactNode;
}[] = [
  {phraseId: 'nv-intro', shortLabel: 'Non-Verbal ID', icon: <UserCheck className="w-5 h-5" />},
  {phraseId: 'nv-sym-well', shortLabel: 'Feeling Well', icon: <Smile className="w-5 h-5" />},
  {phraseId: 'nv-sym-nausea', shortLabel: 'Dizzy / Upset', icon: <AlertCircle className="w-5 h-5" />},
  {phraseId: 'nv-sym-rash', shortLabel: 'Fever / Rash', icon: <Thermometer className="w-5 h-5" />},
  {phraseId: 'nv-refill-collect', shortLabel: 'Need Refill', icon: <Pill className="w-5 h-5" />},
  {phraseId: 'nv-private', shortLabel: 'Private Room', icon: <Lock className="w-5 h-5" />},
];

interface SilentMessage {
  id: string;
  sender: 'patient' | 'staff';
  text: string;
  time: string;
}

interface NonVerbalCommAidProps {
  language: LanguageCode;
  discreetMode: boolean;
  nonVerbalMode: boolean;
  patientCode: string;
  customPhrases: CustomQuickPhrase[];
  initialFlashcard?: {text: string; metaLabel?: string; pinCode?: string} | null;
  initialTool?: 'phrases' | 'chat' | 'safety';
  onToggleNonVerbalMode: () => void;
  onAddCustomPhrase: (phrase: CustomQuickPhrase) => void;
  onDeleteCustomPhrase: (id: string) => void;
}

export const NonVerbalCommAid: React.FC<NonVerbalCommAidProps> = ({
  language,
  discreetMode,
  nonVerbalMode,
  patientCode,
  customPhrases,
  initialFlashcard = null,
  initialTool = 'phrases',
  onToggleNonVerbalMode,
  onAddCustomPhrase,
  onDeleteCustomPhrase,
}) => {
  const [activeCategory, setActiveCategory] = useState<PhraseCategory>('clinic');
  const [activeTool, setActiveTool] = useState<'phrases' | 'chat' | 'safety'>(initialTool);
  const [customText, setCustomText] = useState('');
  const [speechRate, setSpeechRate] = useState<number>(0.95);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [flashcard, setFlashcard] = useState<{
    text: string;
    metaLabel?: string;
    pinCode?: string;
  } | null>(initialFlashcard);

  // Two-way silent clinic-desk conversation pad (kept ephemeral for privacy)
  const [chatMessages, setChatMessages] = useState<SilentMessage[]>([]);
  const [chatSender, setChatSender] = useState<'patient' | 'staff'>('patient');
  const [chatInput, setChatInput] = useState('');

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (initialFlashcard) {
      setFlashcard(initialFlashcard);
    }
  }, [initialFlashcard]);

  useEffect(() => {
    setActiveTool(initialTool);
  }, [initialTool]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string) => {
    if (!speechSupported || !text.trim()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;
      utterance.lang = language === 'sw' ? 'sw-KE' : 'en-UG';
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const visiblePresets = PRESET_PHRASES.filter((p) => p.category === activeCategory);
  const visibleCustom = customPhrases.filter((p) => p.category === activeCategory);

  const handleSaveCustomPhrase = () => {
    const trimmed = customText.trim();
    if (!trimmed) return;
    onAddCustomPhrase({
      id: `cp-${Date.now()}`,
      category: activeCategory,
      text: trimmed,
    });
    setCustomText('');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const now = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
    setChatMessages((prev) => [
      ...prev,
      {id: `msg-${Date.now()}`, sender: chatSender, text: trimmed, time: now},
    ]);
    setChatInput('');
    // Automatically flip turn for easy pass-the-phone conversation
    setChatSender((prev) => (prev === 'patient' ? 'staff' : 'patient'));
  };

  return (
    <div className="space-y-6">
      {/* Header & Speech-Free Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-100">
        <div>
          <div className="text-xs font-medium text-[#145C48]">
            Non-Verbal & Speech-Impaired Accessibility · Works 100% Offline
          </div>
          <h2 className="mt-1 text-xl font-semibold text-[#13201B]">
            Speech-Free Communication Aid
          </h2>
          <p className="mt-1 text-sm text-[#46564F] leading-relaxed max-w-2xl">
            Communicate privately at clinics, pharmacies, or courier drop-offs without speaking. Tap any card to show full-screen text, speak aloud via device voice, or hold a silent written conversation.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleNonVerbalMode}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            nonVerbalMode
              ? 'bg-[#145C48] border-[#145C48] text-white hover:bg-[#0F4637]'
              : 'bg-[#F3F6F4] border-[#DCE3DE] text-[#13201B] hover:bg-[#E8EFEA]'
          }`}
        >
          {nonVerbalMode ? 'Speech-Free Mode: Active' : 'Enable Speech-Free Mode'}
        </button>
      </div>

      {/* Mode Switcher: Tap Cards vs Silent Desk Chat vs Visual Safety + Voice Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F3F6F4] rounded-xl border border-[#DCE3DE]">
          <button
            type="button"
            onClick={() => setActiveTool('phrases')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTool === 'phrases' ? 'bg-white text-[#13201B] shadow-xs' : 'text-[#46564F]'
            }`}
          >
            Quick Cards & Voice
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('chat')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTool === 'chat' ? 'bg-white text-[#13201B] shadow-xs' : 'text-[#46564F]'
            }`}
          >
            Silent Desk Chat
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('safety')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTool === 'safety' ? 'bg-white text-[#13201B] shadow-xs' : 'text-[#46564F]'
            }`}
          >
            <BookImage className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
            <span>Visual Safety</span>
          </button>
        </div>

        {speechSupported && activeTool !== 'safety' && (
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-[#F3F6F4] rounded-xl border border-[#DCE3DE]">
              <button
                type="button"
                onClick={() => setSpeechRate(0.75)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  speechRate < 0.85 ? 'bg-white text-[#13201B] shadow-xs' : 'text-[#46564F]'
                }`}
              >
                Slow Voice
              </button>
              <button
                type="button"
                onClick={() => setSpeechRate(0.95)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  speechRate >= 0.85 ? 'bg-white text-[#13201B] shadow-xs' : 'text-[#46564F]'
                }`}
              >
                Normal Voice
              </button>
            </div>

            {isSpeaking && (
              <button
                type="button"
                onClick={stopSpeaking}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
            )}
          </div>
        )}
      </div>

      {activeTool === 'safety' ? (
        <VisualSafetyGuides language={language} discreetMode={discreetMode} compact />
      ) : activeTool === 'phrases' ? (
        <div className="space-y-5">
          {/* One-Tap Visual Symbol Strip — Instant Full-Screen Clinician Cards */}
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-[#46564F]">
              Tap any icon to show a full-screen message immediately (no typing required)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {VISUAL_ONE_TAP_SYMBOLS.map((sym) => {
                const matched = PRESET_PHRASES.find((p) => p.id === sym.phraseId);
                if (!matched) return null;
                const displayText = discreetMode
                  ? matched.discreet
                  : matched.direct[language] ?? matched.direct.en;
                return (
                  <button
                    key={sym.phraseId}
                    type="button"
                    onClick={() =>
                      setFlashcard({
                        text: displayText,
                        metaLabel: `Patient ID ${patientCode}`,
                      })
                    }
                    className="min-h-[78px] rounded-2xl bg-[#E8EFEA] hover:bg-[#145C48] text-[#13201B] hover:text-white border border-[#DCE3DE] hover:border-[#145C48] p-3 flex flex-col items-center justify-center gap-1.5 text-center transition-colors group cursor-pointer"
                  >
                    <span className="text-[#145C48] group-hover:text-white transition-colors">
                      {sym.icon}
                    </span>
                    <span className="text-xs font-semibold leading-tight">{sym.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-[#145C48] border-[#145C48] text-white'
                    : 'bg-[#F3F6F4] border-[#DCE3DE] text-[#46564F] hover:text-[#13201B]'
                }`}
              >
                {cat.icon}
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Preset & Custom Phrase Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {visiblePresets.map((phrase) => {
              const displayText = discreetMode
                ? phrase.discreet
                : phrase.direct[language] ?? phrase.direct.en;
              return (
                <div
                  key={phrase.id}
                  className="rounded-2xl bg-[#F3F6F4] border border-[#DCE3DE] p-4 flex flex-col justify-between gap-3"
                >
                  <p className="text-sm font-medium text-[#13201B] leading-relaxed">
                    {displayText}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFlashcard({
                          text: displayText,
                          metaLabel: `Patient ID ${patientCode}`,
                        })
                      }
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#145C48] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#0F4637] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Show Large Card</span>
                    </button>
                    {speechSupported && (
                      <button
                        type="button"
                        onClick={() => speakText(displayText)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-stone-300 text-[#13201B] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-stone-50 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
                        <span>Speak Aloud</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {visibleCustom.map((phrase) => (
              <div
                key={phrase.id}
                className="rounded-2xl bg-[#E8EFEA] border border-[#DCE3DE] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-[#13201B] leading-relaxed">
                    {phrase.text}
                  </p>
                  <button
                    type="button"
                    onClick={() => onDeleteCustomPhrase(phrase.id)}
                    aria-label="Remove saved phrase"
                    className="min-h-[36px] min-w-[36px] rounded-lg text-stone-500 hover:bg-white hover:text-red-700 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFlashcard({
                        text: phrase.text,
                        metaLabel: `Patient ID ${patientCode}`,
                      })
                    }
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#145C48] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#0F4637] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Show Large Card</span>
                  </button>
                  {speechSupported && (
                    <button
                      type="button"
                      onClick={() => speakText(phrase.text)}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-stone-300 text-[#13201B] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-stone-50 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
                      <span>Speak Aloud</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Custom Type-to-Show & Type-to-Speak Composer */}
          <div className="rounded-2xl bg-[#F3F6F4] border border-[#DCE3DE] p-4 space-y-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                Type a custom message to show full-screen, speak aloud, or save offline
              </span>
              <textarea
                rows={2}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Type what you want to tell the nurse, pharmacist, or delivery courier..."
                className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!customText.trim()}
                onClick={() =>
                  setFlashcard({
                    text: customText.trim(),
                    metaLabel: `Patient ID ${patientCode}`,
                  })
                }
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#145C48] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#0F4637] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Maximize2 className="w-4 h-4 shrink-0" />
                <span>Show Full Screen</span>
              </button>
              {speechSupported && (
                <button
                  type="button"
                  disabled={!customText.trim()}
                  onClick={() => speakText(customText.trim())}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-300 text-[#13201B] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-stone-50 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#145C48] shrink-0" />
                  <span>Speak Message</span>
                </button>
              )}
              <button
                type="button"
                disabled={!customText.trim()}
                onClick={handleSaveCustomPhrase}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-300 text-[#13201B] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-stone-50 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#145C48] shrink-0" />
                <span>Save Quick Phrase</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Silent Two-Way Clinic Desk Chat */
        <div className="rounded-2xl bg-[#F3F6F4] border border-[#DCE3DE] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#46564F]">
              <MessageSquareText className="w-4 h-4 text-[#145C48] shrink-0" />
              <span>Pass-the-phone written chat · Never saved after you clear</span>
            </div>
            {chatMessages.length > 0 && (
              <button
                type="button"
                onClick={() => setChatMessages([])}
                className="min-h-[38px] px-3 py-1 rounded-lg border border-stone-300 bg-white text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap cursor-pointer"
              >
                Clear Conversation
              </button>
            )}
          </div>

          <div className="min-h-[180px] max-h-[300px] overflow-y-auto space-y-3 bg-white rounded-2xl border border-[#DCE3DE] p-4">
            {chatMessages.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#46564F]">
                Type a message below, then hand the phone to the health worker or courier so they can type their reply privately.
              </p>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'patient' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="text-[11px] text-[#46564F] mb-1">
                    {msg.sender === 'patient' ? 'Me' : 'Clinician / Courier'} ·{' '}
                    <span className="font-mono">{msg.time}</span>
                  </div>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.sender === 'patient'
                        ? 'bg-[#145C48] text-white'
                        : 'bg-[#E8EFEA] text-[#13201B]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendChat} className="space-y-3">
            <div className="inline-flex items-center gap-1 p-1 bg-white rounded-xl border border-[#DCE3DE]">
              <button
                type="button"
                onClick={() => setChatSender('patient')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  chatSender === 'patient' ? 'bg-[#145C48] text-white' : 'text-[#46564F]'
                }`}
              >
                Typing as: Me
              </button>
              <button
                type="button"
                onClick={() => setChatSender('staff')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  chatSender === 'staff' ? 'bg-[#13201B] text-white' : 'text-[#46564F]'
                }`}
              >
                Typing as: Clinician / Courier
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  chatSender === 'patient'
                    ? 'Write your message...'
                    : 'Clinician / courier types reply here...'
                }
                className="flex-1 min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#145C48] text-white text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[#0F4637] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>Send</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Full-Screen High-Contrast Flashcard Modal for Clinic Desk / Courier Hand-over */}
      {flashcard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen communication card"
          className="fixed inset-0 z-50 bg-[#13201B] text-white flex flex-col justify-between p-6 sm:p-10"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs font-mono text-white/75">
              {flashcard.metaLabel ?? `Patient ID ${patientCode}`} · Non-Verbal Care Card
            </div>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setFlashcard(null);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close Card</span>
            </button>
          </div>

          <div className="max-w-4xl mx-auto text-center space-y-6 py-8">
            <p className="text-3xl sm:text-5xl font-display font-semibold leading-tight text-balance">
              {flashcard.text}
            </p>
            {flashcard.pinCode && (
              <div className="inline-block rounded-2xl bg-white text-[#13201B] px-8 py-4">
                <div className="text-xs font-medium text-[#46564F]">One-Time Hand-over PIN</div>
                <div className="mt-1 text-4xl sm:text-6xl font-mono font-bold tracking-[0.25em]">
                  {flashcard.pinCode}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {speechSupported && (
              <button
                type="button"
                onClick={() => speakText(flashcard.text)}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#145C48] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#0F4637] whitespace-nowrap cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
                <span>Speak Aloud</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setFlashcard(null);
              }}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-white text-[#13201B] text-sm font-medium hover:bg-stone-100 whitespace-nowrap cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
