import React, {useEffect, useState} from 'react';
import {
  Clock,
  Lock,
  Maximize2,
  ShieldCheck,
  Square,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import {LanguageCode} from '../types';

interface SafetyGuideItem {
  id: string;
  imageSrc: string;
  imageAlt: string;
  stepNumber: string;
  iconKey: 'clock' | 'shield' | 'nutrition' | 'privacy';
  direct: Record<
    LanguageCode,
    {
      category: string;
      title: string;
      steps: string[];
    }
  >;
  discreet: {
    category: string;
    title: string;
    steps: string[];
  };
}

const VISUAL_SAFETY_MEASURES: SafetyGuideItem[] = [
  {
    id: 'safety-daily-art',
    imageSrc: '/src/assets/images/safety_daily_art_clock_1797024543992.jpg',
    imageAlt:
      'Daily medication bottle, single tablet, clean glass of water, and sunrise clock showing same-time daily routine',
    stepNumber: '01',
    iconKey: 'clock',
    direct: {
      en: {
        category: 'Daily Adherence',
        title: 'Take ART at the same time every day',
        steps: [
          'Take 1 tablet at your chosen hour every day with clean drinking water.',
          'Never skip doses even when you feel strong and healthy.',
          'If you miss a dose, take it soon — never take two doses at once.',
        ],
      },
      lg: {
        category: 'Eddagala Buli Lunaku',
        title: 'Mira ART mu ssaawa y’emu buli lunaku',
        steps: [
          'Mira empeke yo mu ssaawa gye walonda buli lunaku n’amazzi amayonjo.',
          'Toleka kumira ddagala ne bw’oba owulira ng’oli mulamu bulungi.',
          'Bw’oweerabira, mira mangu — tomira mpeke bbiri omulundi gumu.',
        ],
      },
      nyn: {
        category: 'Omubazi Buri Izooba',
        title: 'Mira ART omu shaaha emwe buri izooba',
        steps: [
          'Mira omubazi gwawe buri izooba omu shaaha emwe n’amaizi marungi.',
          'Otarireka kumira n’obu oraabe noohurira oine amaani.',
          'Waayebwa, mira ahonaaho — otamira emirundi ebiri omurundi gumwe.',
        ],
      },
      ach: {
        category: 'Yat Nino Ducu',
        title: 'Mat ART i cawa acel nino ducu',
        steps: [
          'Mat yat ni i cawa acel nino ducu ki pii maleng.',
          'Pe iwek mato yat kadi iwinyo ni komi yot maber.',
          'Ka wi owil, mat oyot — pe imat yat aryo kicel.',
        ],
      },
      sw: {
        category: 'Uzingatiaji wa Kila Siku',
        title: 'Meza ART wakati uleule kila siku',
        steps: [
          'Meza kidonge chako saa ileile kila siku na maji safi ya kunywa.',
          'Usiache kumeza dawa hata unapojisikia mwenye afya njema.',
          'Ukisahau, meza mapema — usimeze dozi mbili kwa pamoja.',
        ],
      },
    },
    discreet: {
      category: 'Daily Routine',
      title: 'Follow your daily morning hydration schedule',
      steps: [
        'Keep your daily wellness check-in at the same calm hour each day.',
        'Drink a full glass of safe boiled water with your routine.',
        'Pack a 5-day travel reserve whenever heading upcountry.',
      ],
    },
  },
  {
    id: 'safety-uu-protection',
    imageSrc: '/src/assets/images/safety_uu_protection_1797024544159.jpg',
    imageAlt:
      'Protective botanical shield enclosing two partners, symbolizing viral suppression and mutual health safety',
    stepNumber: '02',
    iconKey: 'shield',
    direct: {
      en: {
        category: 'Health & Partner Safety (U=U)',
        title: 'Undetectable protects you and your partner',
        steps: [
          'Daily ART lowers viral load until it becomes undetectable.',
          'Keep your scheduled clinic viral load blood checks on time.',
          'Use condoms for extra STI protection and talk openly by card or text.',
        ],
      },
      lg: {
        category: 'Obukuumi (U=U)',
        title: 'Akawuka bwe kakka wansi kukuuma ggwe n’omwagalwa wo',
        steps: [
          'Okumira ART buli lunaku kukkakkanya akawuka ne katasiiga.',
          'Genda ku ddwaaliro okukeberebwa Viral Load mu budde.',
          'Kozesa kondomu okwewala endwadde endala ez’ekikaba.',
        ],
      },
      nyn: {
        category: 'Oburinzi (U=U)',
        title: 'Obuhuka bwaba ahansi nikurinda iwe n’omukundwa waawe',
        steps: [
          'ART ya buri izooba neekendeeza obuhuka kutatambuza virasi.',
          'Guma nooza kupima Viral Load omu bwiire aha irwariro.',
          'Koresa kondomu okwerinda endwara ezindi z’obushwere.',
        ],
      },
      ach: {
        category: 'Gwoko Kwo (U=U)',
        title: 'Kwayo ma nok gwoko in ki laremi',
        steps: [
          'Mato ART nino ducu dwoko kwayo piny wek pe ikob two.',
          'Cit i ot yat me pimo Viral Load i cawa ma kiketo.',
          'Ti ki kondom me gwoke ki two mukene me nywako.',
        ],
      },
      sw: {
        category: 'Usalama wa Afya (U=U)',
        title: 'Virusi visipoonekana hukulinda wewe na mwenzi wako',
        steps: [
          'ART ya kila siku hushusha virusi hadi visiweze kuambukiza.',
          'Hudhuria vipimo vyako vya Viral Load kliniki kwa wakati.',
          'Tumia kondomu kujikinga na magonjwa mengine ya zinaa.',
        ],
      },
    },
    discreet: {
      category: 'Personal Protection',
      title: 'Regular check-ins protect you and loved ones',
      steps: [
        'Stay steady with your daily health routine and follow-up labs.',
        'Attend scheduled wellness screenings to stay confident.',
        'Keep protective supplies accessible whenever needed.',
      ],
    },
  },
  {
    id: 'safety-nutrition-water',
    imageSrc: '/src/assets/images/safety_nutrition_hydration_1797024545050.jpg',
    imageAlt:
      'Fresh leafy greens, mango, beans, matooke, and clean drinking water for strong daily immunity and side-effect relief',
    stepNumber: '03',
    iconKey: 'nutrition',
    direct: {
      en: {
        category: 'Safe Water & Nutrition',
        title: 'Eat local nourishing meals and drink safe water',
        steps: [
          'Drink clean boiled or filtered water throughout the day.',
          'Eat greens (dodo, nakati), beans, groundnuts, matooke, and fresh fruit.',
          'Show a symptom card at the clinic quickly if you get rash, fever, or yellow eyes.',
        ],
      },
      lg: {
        category: 'Amazzi n’Emmere',
        title: 'Lya emmere erimu ebiriisa n’amazzi amafumbe',
        steps: [
          'Nywa amazzi amafumbe oba amayonjo buli lunaku.',
          'Lya enva endiirwa (ddoodo, nakati), ebijanjaalo, amatooke, n’ebibala.',
          'Bw’ofuna obutulututtu, omusujja, oba amaaso okukyuka, laga kaadi ku ddwaaliro mangu.',
        ],
      },
      nyn: {
        category: 'Amaizi n’Ebyokurya',
        title: 'Rya ebyokurya birungi kandi onywe amaizi marungi',
        steps: [
          'Nywa amaizi amafumbe kandi amayonjo buri izooba.',
          'Rya dodo, ebihimba, ebinyobwa, ebitookye, n’ebijuma.',
          'Waagira obuhere, omushwija, nari amaisho gahinduka, yoreka kaadi aha irwariro.',
        ],
      },
      ach: {
        category: 'Pii ki Cam Maber',
        title: 'Cam cam ma miyo kero ki pii ma kitedo',
        steps: [
          'Mat pii ma kitedo onyo maleng nino ducu.',
          'Cam dek alii, muranga, pul, labolo, ki nyig yat.',
          'Ka inongo akeca, lyeto kom, onyo wang oloko rangi, nyut kad i ot yat.',
        ],
      },
      sw: {
        category: 'Maji Safi na Lishe',
        title: 'Kula vyakula vyenye lishe na kunywa maji safi',
        steps: [
          'Kunywa maji safi yaliyochemshwa au kuchujwa kila siku.',
          'Kula mboga za majani, maharage, ndizi, karanga, na matunda.',
          'Onyesha kadi ya dalili kliniki ukipata upele, homa, au macho ya njano.',
        ],
      },
    },
    discreet: {
      category: 'Hydration & Energy',
      title: 'Nourish your body with clean water and fresh food',
      steps: [
        'Drink clean boiled water every morning and afternoon.',
        'Pair meals with leafy greens, beans, and seasonal Uganda fruits.',
        'Check in with a clinician early if you feel unusual fever or rash.',
      ],
    },
  },
  {
    id: 'safety-clinic-privacy',
    imageSrc: '/src/assets/images/safety_clinic_privacy_1797024547589.jpg',
    imageAlt:
      'Health worker and patient communicating silently with a visual card across a private clinic desk beside a plain sealed parcel and privacy padlock',
    stepNumber: '04',
    iconKey: 'privacy',
    direct: {
      en: {
        category: 'Confidential Speech-Free Care',
        title: 'Communicate safely by card, text, or sealed delivery',
        steps: [
          'Show a full-screen card or Silent Desk Chat at the clinic — no speaking needed.',
          'Request a private room or Uganda Sign Language (USL) support in your booking.',
          'Accept plain unmarked refill parcels only after matching your 4-digit PIN.',
        ],
      },
      lg: {
        category: 'Obujjanjabi bw’Ekyama awatali Kwogera',
        title: 'Wuliziganya mu kyama ng’okozesa kaadi, SMS, oba akasawo akekusifu',
        steps: [
          'Laga kaadi ennene oba wandiika mu Silent Chat ku ddwaaliro awatali kwogera.',
          'Saba akasenge ak’ekyama oba omutaputa wa USL ng’osaba olunaku.',
          'Kakasa akasawo k’eddagala akataliiko linnya ng’okozesa PIN yo ey’ennamba 4.',
        ],
      },
      nyn: {
        category: 'Obujanjabi bw’Ekihama Hatariho Kugamba',
        title: 'Gamba omu kihama n’akaadi, SMS, nari akashaho k’ekihama',
        steps: [
          'Yoreka kaadi mpango nari ohandiike omu Silent Chat aha irwariro.',
          'Shaba ekishengye ky’ekihama nari omushoboorozi wa USL.',
          'Hamya akashaho k’emibazi akatariho eiziina na PIN yaawe y’enamba 4.',
        ],
      },
      ach: {
        category: 'Kony me Mung Labongo Lok',
        title: 'Lok i mung ki kad, SMS, onyo boc ma kiloro',
        steps: [
          'Nyut kad madit onyo co i Silent Chat i ot yat labongo lok.',
          'Kwa ot me mung onyo lalok me leb me cingo (USL).',
          'Jol boc yat ma nyinge peke keken ka itiyo ki PIN ni me namba 4.',
        ],
      },
      sw: {
        category: 'Huduma ya Siri Bila Kuzungumza',
        title: 'Wasiliana kwa usalama kwa kadi, SMS, au kifurushi cha siri',
        steps: [
          'Onyesha kadi kubwa au tumia Mazungumzo ya Kimya kliniki bila kuongea.',
          'Omba chumba cha faragha au mkalimani wa Lugha ya Alama (USL).',
          'Pokea kifurushi kisicho na maandishi baada tu ya kuthibitisha PIN yako ya tarakimu 4.',
        ],
      },
    },
    discreet: {
      category: 'Privacy & Silent Support',
      title: 'Use visual cards and PIN-verified plain parcels',
      steps: [
        'Use full-screen visual cards or written desk chat whenever you prefer not to speak.',
        'Turn on Discreet View and a 4-digit app PIN on shared devices.',
        'Verify plain sealed deliveries using your private 4-digit hand-over PIN.',
      ],
    },
  },
];

interface VisualSafetyGuidesProps {
  language: LanguageCode;
  discreetMode: boolean;
  compact?: boolean;
}

export const VisualSafetyGuides: React.FC<VisualSafetyGuidesProps> = ({
  language,
  discreetMode,
  compact = false,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setSpeakingId(null);
  };

  const speakGuide = (id: string, title: string, steps: string[]) => {
    if (!speechSupported) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`${title}. ${steps.join(' ')}`);
      utterance.rate = 0.9;
      utterance.lang = language === 'sw' ? 'sw-KE' : 'en-UG';
      utterance.onstart = () => setSpeakingId(id);
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingId(null);
    }
  };

  const renderFallbackIcon = (iconKey: SafetyGuideItem['iconKey']) => {
    switch (iconKey) {
      case 'clock':
        return <Clock className="w-10 h-10 text-[#145C48]" />;
      case 'shield':
        return <ShieldCheck className="w-10 h-10 text-[#145C48]" />;
      case 'nutrition':
        return <Utensils className="w-10 h-10 text-[#145C48]" />;
      case 'privacy':
        return <Lock className="w-10 h-10 text-[#145C48]" />;
    }
  };

  const expandedItem = VISUAL_SAFETY_MEASURES.find((item) => item.id === expandedId) ?? null;

  return (
    <div className="space-y-5">
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#145C48]">
              Visual Health & Safety Measures · Works 100% Offline
            </div>
            <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-[#13201B]">
              {discreetMode
                ? 'Illustrated Daily Wellness & Safety Measures'
                : 'Illustrated HIV Health & Safety Guide'}
            </h2>
            <p className="mt-1 text-sm text-[#46564F] max-w-2xl leading-relaxed">
              Clear picture guides designed for non-verbal and visual learners. Tap any card to view full-screen or share quietly with a partner, caregiver, or clinician.
            </p>
          </div>
          {speakingId && (
            <button
              type="button"
              onClick={stopSpeaking}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium inline-flex items-center gap-1.5 self-start whitespace-nowrap cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop Voice</span>
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {VISUAL_SAFETY_MEASURES.map((item) => {
          const copy = discreetMode ? item.discreet : item.direct[language] ?? item.direct.en;
          const imgFailed = Boolean(failedImages[item.id]);
          const isSpeakingThis = speakingId === item.id;

          return (
            <article
              key={item.id}
              className="rounded-3xl bg-white border border-[#DCE3DE] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setExpandedId(item.id)}
                  aria-label={`Open full-screen illustration: ${copy.title}`}
                  className="block w-full aspect-[4/3] bg-[#E8EFEA] overflow-hidden relative group cursor-pointer text-left"
                >
                  {!imgFailed ? (
                    <img
                      src={item.imageSrc}
                      alt={item.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [item.id]: true,
                        }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#E8EFEA] to-[#D9ECE3] flex items-center justify-center">
                      {renderFallbackIcon(item.iconKey)}
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent px-4 py-3 flex items-end justify-between">
                    <span className="text-xs font-mono font-semibold text-white/95">
                      {item.stepNumber} · {copy.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-white bg-black/45 px-2.5 py-1 rounded-lg">
                      <Maximize2 className="w-3 h-3" />
                      <span>Expand</span>
                    </span>
                  </div>
                </button>

                <div className="p-5 space-y-3">
                  <h3 className="text-base sm:text-lg font-semibold text-[#13201B] leading-snug">
                    {copy.title}
                  </h3>
                  <ol className="space-y-2">
                    {copy.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#46564F] leading-relaxed">
                        <span className="w-5 h-5 rounded-md bg-[#E8EFEA] text-[#0F4637] font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="text-[#13201B]">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setExpandedId(item.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#145C48] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#0F4637] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Full-Screen Visual</span>
                </button>
                {speechSupported && (
                  <button
                    type="button"
                    onClick={() =>
                      isSpeakingThis ? stopSpeaking() : speakGuide(item.id, copy.title, copy.steps)
                    }
                    className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                      isSpeakingThis
                        ? 'bg-red-50 border-red-200 text-red-800'
                        : 'bg-[#F3F6F4] border-[#DCE3DE] text-[#13201B] hover:bg-[#E8EFEA]'
                    }`}
                  >
                    {isSpeakingThis ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
                        <span>Speak Aloud</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Full-Screen Visual Safety Card Lightbox */}
      {expandedItem && (() => {
        const copy = discreetMode
          ? expandedItem.discreet
          : expandedItem.direct[language] ?? expandedItem.direct.en;
        const imgFailed = Boolean(failedImages[expandedItem.id]);

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={copy.title}
            className="fixed inset-0 z-50 bg-[#13201B] text-white overflow-y-auto p-5 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4">
              <div className="text-xs font-mono text-white/75">
                {expandedItem.stepNumber} · {copy.category}
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setExpandedId(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 rounded-3xl overflow-hidden bg-[#1D2E27] aspect-[4/3]">
                {!imgFailed ? (
                  <img
                    src={expandedItem.imageSrc}
                    alt={expandedItem.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [expandedItem.id]: true,
                      }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    {renderFallbackIcon(expandedItem.iconKey)}
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 space-y-5">
                <h2 className="text-2xl sm:text-4xl font-display font-semibold leading-tight text-balance">
                  {copy.title}
                </h2>
                <ol className="space-y-3.5">
                  {copy.steps.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-base sm:text-lg text-white/90 leading-relaxed"
                    >
                      <span className="w-7 h-7 rounded-lg bg-[#145C48] text-white font-mono text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-center gap-3 pt-2">
              {speechSupported && (
                <button
                  type="button"
                  onClick={() => speakGuide(expandedItem.id, copy.title, copy.steps)}
                  className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#145C48] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#0F4637] whitespace-nowrap cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>Speak Steps Aloud</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setExpandedId(null);
                }}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-white text-[#13201B] text-sm font-medium hover:bg-stone-100 whitespace-nowrap cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
