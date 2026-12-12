import {LanguageCode} from '../types';

export interface LanguageMeta {
  code: LanguageCode;
  label: string;
  region: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {code: 'en', label: 'English', region: 'National'},
  {code: 'lg', label: 'Luganda', region: 'Central'},
  {code: 'nyn', label: 'Runyankole', region: 'Western'},
  {code: 'ach', label: 'Acholi', region: 'Northern'},
  {code: 'sw', label: 'Kiswahili', region: 'Eastern'},
];

export interface TranslationBundle {
  brandPublic: string;
  brandDiscreet: string;
  navToday: string;
  navBookings: string;
  navReminders: string;
  navClinics: string;
  navSupport: string;
  quickHide: string;
  showCare: string;
  privacyLock: string;
  unlockTitle: string;
  unlockSubtitle: string;
  unlockButton: string;
  wrongPin: string;
  offlineBanner: string;
  onlineReady: string;
  discreetActiveLabel: string;
  discreetOffLabel: string;
  heroTitleDirect: string;
  heroTitleDiscreet: string;
  heroSubtitleDirect: string;
  heroSubtitleDiscreet: string;
  todayChecklistTitle: string;
  morningDoseDirect: string;
  morningDoseDiscreet: string;
  eveningDoseDirect: string;
  eveningDoseDiscreet: string;
  markTaken: string;
  takenDone: string;
  streakDaysLabel: string;
  nextAppointmentLabel: string;
  noUpcomingAppointment: string;
  daysLeft: string;
  todayLabel: string;
  scheduleModeLabel: string;
  onceDaily: string;
  twiceDaily: string;
  exportBackup: string;
  importBackup: string;
  backupSaved: string;
  backupRestored: string;
  backupError: string;
  remindersHeading: string;
  remindersSubheading: string;
  addReminder: string;
  reminderTypeMed: string;
  reminderTypeAppt: string;
  directTitleLabel: string;
  discreetTitleLabel: string;
  timeLabel: string;
  dateLabel: string;
  locationNoteLabel: string;
  useDiscreetText: string;
  saveReminder: string;
  cancel: string;
  enableNotifications: string;
  notificationsActive: string;
  testNotification: string;
  downloadCalendar: string;
  clinicsHeading: string;
  clinicsSubheading: string;
  searchClinicPlaceholder: string;
  searchButton: string;
  nearMeButton: string;
  addPersonalClinic: string;
  clinicNameLabel: string;
  districtLabel: string;
  phoneLabel: string;
  addressLabel: string;
  notesLabel: string;
  saveOfflineClinic: string;
  savedForOffline: string;
  openDirections: string;
  offlineMapFallbackTitle: string;
  offlineMapFallbackDesc: string;
  noClinicsSaved: string;
  supportHeading: string;
  supportSubheading: string;
  helplinesTitle: string;
  journalTitle: string;
  journalSubtitle: string;
  saveJournal: string;
  moodCalm: string;
  moodHopeful: string;
  moodTired: string;
  moodConcerned: string;
  sideEffectsPlaceholder: string;
  questionPlaceholder: string;
  pinSetupTitle: string;
  pinSetupDesc: string;
  pinDigitHint: string;
  enablePin: string;
  disablePin: string;
  medicalNotice: string;
  guides: {
    id: string;
    category: string;
    title: string;
    summary: string;
    bullets: string[];
  }[];
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    brandPublic: 'My Life Diaries',
    brandDiscreet: 'Daily Wellness',
    navToday: 'Today',
    navBookings: 'Bookings',
    navReminders: 'Reminders',
    navClinics: 'Clinics',
    navSupport: 'Support',
    quickHide: 'Discreet View',
    showCare: 'Standard View',
    privacyLock: 'Lock App',
    unlockTitle: 'Private Care Vault',
    unlockSubtitle: 'Enter your 4-digit PIN to open your confidential treatment space.',
    unlockButton: 'Unlock',
    wrongPin: 'Incorrect PIN. Please try again.',
    offlineBanner: 'Offline mode active — your schedule, saved clinics, and care guides work without internet.',
    onlineReady: 'Saved on device · Works offline',
    discreetActiveLabel: 'Discreet View On',
    discreetOffLabel: 'Standard View',
    heroTitleDirect: 'Your private space for steady care',
    heroTitleDiscreet: 'Your daily wellness & hydration check-in',
    heroSubtitleDirect: 'Track daily treatment privately on your phone, receive discreet reminders, and find verified clinics across Uganda even offline.',
    heroSubtitleDiscreet: 'Track your daily water, rest, and upcoming errands privately on this device with offline reminders.',
    todayChecklistTitle: 'Daily check-in',
    morningDoseDirect: 'Morning ART dose',
    morningDoseDiscreet: 'Morning water & vitamins',
    eveningDoseDirect: 'Evening ART dose',
    eveningDoseDiscreet: 'Evening tea & rest',
    markTaken: 'Mark completed',
    takenDone: 'Completed',
    streakDaysLabel: 'Day steady streak',
    nextAppointmentLabel: 'Next clinic check-in',
    noUpcomingAppointment: 'No upcoming visit scheduled',
    daysLeft: 'days left',
    todayLabel: 'Today',
    scheduleModeLabel: 'Daily routine',
    onceDaily: 'Once daily',
    twiceDaily: 'Twice daily',
    exportBackup: 'Save backup file',
    importBackup: 'Restore backup',
    backupSaved: 'Private backup file downloaded to your device.',
    backupRestored: 'Your private records were restored.',
    backupError: 'Could not read that backup file.',
    remindersHeading: 'Discreet reminders & visits',
    remindersSubheading: 'Choose calm, everyday wording so phone alerts never reveal private health details.',
    addReminder: 'Add reminder',
    reminderTypeMed: 'Medication',
    reminderTypeAppt: 'Clinic visit',
    directTitleLabel: 'Personal label (inside app)',
    discreetTitleLabel: 'Discreet lock-screen wording',
    timeLabel: 'Time',
    dateLabel: 'Date',
    locationNoteLabel: 'Clinic or desk note',
    useDiscreetText: 'Use discreet wording for alerts',
    saveReminder: 'Save reminder',
    cancel: 'Cancel',
    enableNotifications: 'Allow phone alerts',
    notificationsActive: 'Phone alerts ready',
    testNotification: 'Send test alert',
    downloadCalendar: 'Save to phone calendar (.ics)',
    clinicsHeading: 'Uganda clinic locator',
    clinicsSubheading: 'Find hospitals and care centres across Uganda when online, and keep your clinic details saved for offline rural travel.',
    searchClinicPlaceholder: 'Search clinic, hospital, or town in Uganda',
    searchButton: 'Find clinics',
    nearMeButton: 'Near me',
    addPersonalClinic: 'Add my rural clinic offline',
    clinicNameLabel: 'Health centre or clinic name',
    districtLabel: 'District / Sub-county',
    phoneLabel: 'Clinic or VHT phone (optional)',
    addressLabel: 'Village / Parish / Road landmark',
    notesLabel: 'Refill desk or clinician note',
    saveOfflineClinic: 'Save clinic offline',
    savedForOffline: 'Saved offline',
    openDirections: 'Open directions',
    offlineMapFallbackTitle: 'Offline clinic directory active',
    offlineMapFallbackDesc: 'Live map search pauses when offline, but your saved clinics and rural health centre contacts below remain available.',
    noClinicsSaved: 'No saved clinics yet. Search above when online or add your local Health Centre III / IV offline.',
    supportHeading: 'Confidential support & guidance',
    supportSubheading: 'Trusted care information stored offline on your device, plus free Ugandan support lines.',
    helplinesTitle: 'Free & confidential Uganda support lines',
    journalTitle: 'Private visit notes',
    journalSubtitle: 'Record how you feel or write a question for your nurse or clinician. Stored only on this phone.',
    saveJournal: 'Save private note',
    moodCalm: 'Calm',
    moodHopeful: 'Hopeful',
    moodTired: 'Tired',
    moodConcerned: 'Need advice',
    sideEffectsPlaceholder: 'Any side effects, sleep notes, or appetite changes?',
    questionPlaceholder: 'Question to ask at your next clinic check-in...',
    pinSetupTitle: '4-digit privacy PIN',
    pinSetupDesc: 'Require a PIN code before opening this app on a shared phone.',
    pinDigitHint: '4-digit PIN (default 2468)',
    enablePin: 'Turn on PIN lock',
    disablePin: 'Turn off PIN lock',
    medicalNotice: 'Care companion notice: This tool helps you remember daily treatment and clinic visits. Always consult a qualified Ugandan clinician or Ministry of Health facility before changing any medication.',
    guides: [
      {
        id: 'guide-uu',
        category: 'Treatment',
        title: 'Understanding U=U (Undetectable = Untransmittable)',
        summary: 'Taking ART at the same time every day keeps viral load suppressed, protects your health, and prevents sexual transmission.',
        bullets: [
          'Take your medication consistently every day, even when you feel completely healthy.',
          'Regular viral load testing at your clinic confirms your treatment is working well.',
          'An undetectable viral load means zero risk of passing HIV to a partner during sex.',
        ],
      },
      {
        id: 'guide-missed',
        category: 'Daily Care',
        title: 'What to do if you miss a dose or travel',
        summary: 'Staying calm and keeping a small travel buffer protects your treatment continuity across rural journeys.',
        bullets: [
          'If you remember within a few hours, take your dose right away; if it is nearly time for the next dose, take only the next one—never double up.',
          'Carry an extra 3–5 days of tablets in a clean, dry container whenever traveling upcountry.',
          'If you run out away from home, any public Health Centre III, IV, or Regional Referral Hospital in Uganda can provide emergency ART refill continuity.',
        ],
      },
      {
        id: 'guide-nutrition',
        category: 'Nutrition',
        title: 'Managing mild side effects with local foods',
        summary: 'Simple hydration and Ugandan staple meals help your body adjust smoothly to treatment.',
        bullets: [
          'Take tablets with clean boiled or safe drinking water; if stomach upset occurs, pair with posho, matooke, groundnuts, or porridge.',
          'Include dark leafy greens (dodo, nakati), beans, and fresh fruit like mangoes or pawpaw for strength.',
          'Report persistent rash, yellowing eyes, or severe dizziness promptly to your clinic.',
        ],
      },
      {
        id: 'guide-privacy',
        category: 'Confidentiality',
        title: 'Protecting your privacy on shared phones',
        summary: 'Practical habits for keeping your health journey confidential in shared households or communities.',
        bullets: [
          'Turn on Discreet View and a 4-digit Privacy PIN in this app when others borrow your phone.',
          'Use everyday reminder labels like "Morning Water" so lock-screen popups look ordinary.',
          'Ask your clinic about multi-month dispensing (3–6 month refills) to reduce frequent trips.',
        ],
      },
    ],
  },
  lg: {
    brandPublic: 'My Life Diaries',
    brandDiscreet: 'Obulamu Bwange',
    navToday: 'Leero',
    navBookings: 'Okusaba',
    navReminders: 'Ebijjukiza',
    navClinics: 'Amalwaliro',
    navSupport: 'Obuyambi',
    quickHide: 'Kweka Ebikulu',
    showCare: 'Laga Byonna',
    privacyLock: 'Ssiba App',
    unlockTitle: 'Ekifo Ekyekusifu',
    unlockSubtitle: 'Yingiza ennamba yo ey’ekyama (PIN) okuggulawo obujjanjabi bwo.',
    unlockButton: 'Ggulawo',
    wrongPin: 'PIN nkyamu. Gezaako nate.',
    offlineBanner: 'Toli ku mutimbagano — enteekateeka yo, amalwaliro g’oterekedde, n’amagezi bikola bulungi.',
    onlineReady: 'Biterekeddwa ku ssimu · Bikola awatali neti',
    discreetActiveLabel: 'Enkola ey’ekyama ekola',
    discreetOffLabel: 'Enkola eya bulijjo',
    heroTitleDirect: 'Ekifo kyo eky’ekyama okulabirira obulamu',
    heroTitleDiscreet: 'Okwejjukanya okunywa amazzi n’okuwummula',
    heroSubtitleDirect: 'Goberera eddagala lyo buli lunaku mu kyama, funa ebijjukizo eby’ekyama, n’okuzuula amalwaliro mu Uganda yonna.',
    heroSubtitleDiscreet: 'Goberera amazzi g’onywa, okuwummula, n’engendo zo ku ssimu yo awatali neti.',
    todayChecklistTitle: 'Okwekebeza kwa leero',
    morningDoseDirect: 'Eddagala lya ku makya',
    morningDoseDiscreet: 'Amazzi n’ebiriisa ku makya',
    eveningDoseDirect: 'Eddagala lya kawungeezi',
    eveningDoseDiscreet: 'Caayi n’okuwummula akawungeezi',
    markTaken: 'Kirage nti omaze',
    takenDone: 'Omaze okunywa',
    streakDaysLabel: 'Ennaku ez’omuddiring’anwa',
    nextAppointmentLabel: 'Olunaku lw’eddwaaliro oluddako',
    noUpcomingAppointment: 'Tewali lunaku lutegekeddwa',
    daysLeft: 'ennaku ezisigaddeyo',
    todayLabel: 'Leero',
    scheduleModeLabel: 'Enkola ya buli lunaku',
    onceDaily: 'Omulundi gumu',
    twiceDaily: 'Emirundi ebiri',
    exportBackup: 'Tereka fayiro ey’ekyama',
    importBackup: 'Zzaawo ebirekeddwa',
    backupSaved: 'Fayiro eterekeddwa ku ssimu yo.',
    backupRestored: 'Ebikwata ku bujjanjabi bwo bizzeeko.',
    backupError: 'Fayiro eno tefunise kusomeka.',
    remindersHeading: 'Ebijjukizo eby’ekyama n’okukyala',
    remindersSubheading: 'Londa ebigambo ebya bulijjo obubaka buleme kulaga kyama kyo ku ssimu.',
    addReminder: 'Yongerawo ekijjukizo',
    reminderTypeMed: 'Eddagala',
    reminderTypeAppt: 'Okukyala ku ddwaaliro',
    directTitleLabel: 'Erinnya ly’obujjanjabi (munda mu app)',
    discreetTitleLabel: 'Ebigambo eby’ekyama ku ssimu',
    timeLabel: 'Essaawa',
    dateLabel: 'Olunaku',
    locationNoteLabel: 'Eddwaaliro oba ekiwandiiko',
    useDiscreetText: 'Kozesa ebigambo eby’ekyama mu bubaka',
    saveReminder: 'Tereka ekijjukizo',
    cancel: 'Sazaamu',
    enableNotifications: 'Kkiriza obubaka ku ssimu',
    notificationsActive: 'Obubaka bukola',
    testNotification: 'Gezaako obubaka',
    downloadCalendar: 'Tereka ku kalenda (.ics)',
    clinicsHeading: 'Amalwaliro mu Uganda',
    clinicsSubheading: 'Zuula amalwaliro mu Uganda ng’oli ku neti, era otereke eddwaaliro lyo okukozesa awatali neti.',
    searchClinicPlaceholder: 'Noonya eddwaaliro oba ekibuga mu Uganda',
    searchButton: 'Noonya',
    nearMeButton: 'Ampi nange',
    addPersonalClinic: 'Yongerawo eddwaaliro ly’omu kyalo',
    clinicNameLabel: 'Erinnya ly’eddwaaliro oba Health Centre',
    districtLabel: 'Disitulikiti',
    phoneLabel: 'Essimu y’eddwaaliro oba VHT',
    addressLabel: 'Ekyalo / Oluguudo',
    notesLabel: 'Ekiwandiiko ky’omusawo oba ew’okufunira eddagala',
    saveOfflineClinic: 'Tereka awatali neti',
    savedForOffline: 'Literekeddwa',
    openDirections: 'Laba ekkubo',
    offlineMapFallbackTitle: 'Amalwaliro g’oterekedde galabika',
    offlineMapFallbackDesc: 'Maapu empya yeetaaga neti, naye amalwaliro g’oterekedde wansi gakola bulungi awatali neti.',
    noClinicsSaved: 'Tewannaba kulina ddwaaliro literekeddwa. Noonya waggulu oba yongerawo Health Centre yo.',
    supportHeading: 'Obuyambi n’okubudaabudibwa mu kyama',
    supportSubheading: 'Amagezi ag’obwesige agaterekeddwa ku ssimu yo n’essimu ez’obwereere mu Uganda.',
    helplinesTitle: 'Essimu z’obuyambi ez’obwereere mu Uganda',
    journalTitle: 'Ebiwandiiko byo eby’ekyama',
    journalSubtitle: 'Wandiika w’owulira oba ebibuuzo by’onobuuza omusawo. Biterekebwa ku ssimu eno yokka.',
    saveJournal: 'Tereka ekiwandiiko',
    moodCalm: 'Mukakkamu',
    moodHopeful: 'Olina essuubi',
    moodTired: 'Okooye',
    moodConcerned: 'Weetaaga magezi',
    sideEffectsPlaceholder: 'Olina obulwadde obulala oba obukoowu?',
    questionPlaceholder: 'Ekibuuzo ky’onobuuza omusawo ku mulundi oguddako...',
    pinSetupTitle: 'Ennamba ey’ekyama (PIN)',
    pinSetupDesc: 'Saba ennamba ey’ekyama nga tonnaggulawo app ku ssimu ey’olukale.',
    pinDigitHint: 'Ennamba 4 (eya bulijjo 2468)',
    enablePin: 'Teekako PIN',
    disablePin: 'Ggyako PIN',
    medicalNotice: 'Okumanyisa: App eno ekuyamba okujjukira eddagala n’ennaku z’eddwaaliro. Buuza omusawo omutendeke nga tonnukyusa ddagala lyo.',
    guides: [
      {
        id: 'guide-uu',
        category: 'Obujjanjabi',
        title: 'Okutegeera U=U (Obulwadde obutasiiga)',
        summary: 'Okumira eddagala mu budde buli lunaku kukkakkanya obuwuka era nekuziyiza okusiiga omwagalwa wo.',
        bullets: [
          'Mira eddagala lyo buli lunaku mu ssaawa y’emu, ne bw’oba owulira ng’oli mulamu bulungi.',
          'Okukeberebwa akawuka (Viral Load) ku ddwaaliro kukakasa nti eddagala likola bulungi.',
          'Akawuka bwe kakka wansi ddala, tosobola kusiiga muntu mulala mu mukwano.',
        ],
      },
      {
        id: 'guide-missed',
        category: 'Obulamu',
        title: 'Bw’oba weerabidde oba ng’otambudde',
        summary: 'Teweeraliirira — funa amagezi ku ky’okukola ng’oli ku lugendo mu byalo.',
        bullets: [
          'Bw’ojjukira mu ssaawa ntono, mira mangu; naye bwe kiba kisembedde okutuuka ku ddala, mira limu lyokka.',
          'Buli lw’otambula, twalawo eddagala ly’ennaku 3–5 mu kasawo akayonjo.',
          'Eddagala bwe likuggwako ng’oli mu kyalo, Health Centre III oba IV yonna esobola okukuwaako ery’okuyimirizaawo.',
        ],
      },
      {
        id: 'guide-nutrition',
        category: 'Emmere',
        title: 'Emmere ennungi n’okukkakkanya olubuto',
        summary: 'Amazzi amafumbe n’emmere y’omu Uganda biyamba omubiri okukolagana n’eddagala.',
        bullets: [
          'Nywa eddagala n’amazzi amayonjo; olubuto bwe lukuyiwa, lyaako kawunga, amatooke, oba ebinyebwa.',
          'Lya enva endiirwa (ddoodo, nakati), ebijanjaalo, n’ebibala ng’emiyembe oba amapapaali.',
          'Bw’ofuna obutulututtu oba amaaso okukyuka langi, genda mangu ku ddwaaliro.',
        ],
      },
      {
        id: 'guide-privacy',
        category: 'Ekyama',
        title: 'Okukuuma ekyama kyo ku ssimu',
        summary: 'Ebintu ebyangu eby’okukuuma ebyama byo ng’ogabana essimu n’abantu abalala.',
        bullets: [
          'Teekako "Kweka Ebikulu" n’ennamba ya PIN bw’oba ogabana essimu awaka.',
          'Kozesa ebigambo ebya bulijjo nga "Amazzi ga ku makya" mu bijjukizo byo.',
          'Buuza omusawo ku nkola ey’okukuwa eddagala ly’emyezi 3 oba 6 omulundi gumu.',
        ],
      },
    ],
  },
  nyn: {
    brandPublic: 'My Life Diaries',
    brandDiscreet: 'Amagara Gangye',
    navToday: 'Erizooba',
    navBookings: 'Okushaba',
    navReminders: 'Ebiijutsya',
    navClinics: 'Amarwariro',
    navSupport: 'Obuyambi',
    quickHide: 'Shereka Ebihango',
    showCare: 'Yoreka Byona',
    privacyLock: 'Kinga App',
    unlockTitle: 'Omwanya gw’Ekihama',
    unlockSubtitle: 'Taaha enamba yaawe y’ekihama (PIN) kwigura obujanjabi bwawe.',
    unlockButton: 'Igura',
    wrongPin: 'PIN tiyo. Garukamu ogyezeho.',
    offlineBanner: 'Tori aha mutimbagano — entebeekanisa yaawe n’amarwariro ebi otaireho nibikora gye.',
    onlineReady: 'Bibiikirwe aha simu · Nibikora hatariho neti',
    discreetActiveLabel: 'Emiringo y’ekihama neekora',
    discreetOffLabel: 'Emiringo ya buriijo',
    heroTitleDirect: 'Omwanya gwawe gw’ekihama gw’obujanjabi',
    heroTitleDiscreet: 'Okwijuka kunywa amaizi n’okuhuumura',
    heroSubtitleDirect: 'Reeberera emibazi yaawe buri izooba omu kihama, otere ebiiijutsya, kandi osherure amarwariro omu Uganda.',
    heroSubtitleDiscreet: 'Reeberera amaizi ag’okunywa, okuhuumura, n’engyendo zaawe aha simu yaawe hatariho neti.',
    todayChecklistTitle: 'Okwekebera kw’erizooba',
    morningDoseDirect: 'Omubazi gw’omu kasheeshe',
    morningDoseDiscreet: 'Amaizi n’ebiriisa by’omu kasheeshe',
    eveningDoseDirect: 'Omubazi gw’omu kairirizi',
    eveningDoseDiscreet: 'Caai n’okuhuumura omwairirizi',
    markTaken: 'Hamya ngu omazire',
    takenDone: 'Omazire kunywa',
    streakDaysLabel: 'Ebiro ebikurataho',
    nextAppointmentLabel: 'Okutaayaayira irwariro okurikukurataho',
    noUpcomingAppointment: 'Tihariho izooba risharamu',
    daysLeft: 'ebiro ebisigaireyo',
    todayLabel: 'Erizooba',
    scheduleModeLabel: 'Enteekateeka y’eizooba',
    onceDaily: 'Omurundi gumwe',
    twiceDaily: 'Emirundi ebiri',
    exportBackup: 'Biika fayiro y’ekihama',
    importBackup: 'Garuraho ebibiikirwe',
    backupSaved: 'Fayiro yabiikwa aha simu yaawe.',
    backupRestored: 'Ebiwandiiko byaawe byagarurwaho.',
    backupError: 'Fayiro egyo tebaasize kushomwa.',
    remindersHeading: 'Ebiijutsya by’ekihama n’amarwariro',
    remindersSubheading: 'Toorana ebigambo bya buriijo ngu obutumwa butayoreka ebihama byaawe.',
    addReminder: 'Ongeraho ekiiijutsya',
    reminderTypeMed: 'Omubazi',
    reminderTypeAppt: 'Okutaayaayira irwariro',
    directTitleLabel: 'Eiziina ry’obujanjabi (omunda)',
    discreetTitleLabel: 'Ebigambo by’ekihama aha simu',
    timeLabel: 'Eshaaha',
    dateLabel: 'Eizooba',
    locationNoteLabel: 'Irwariro nari ebiwandiiko',
    useDiscreetText: 'Koresa ebigambo by’ekihama omu butumwa',
    saveReminder: 'Biika ekiiijutsya',
    cancel: 'Reka',
    enableNotifications: 'Ikiriza obutumwa aha simu',
    notificationsActive: 'Obutumwa nibukora',
    testNotification: 'Gyezaaho obutumwa',
    downloadCalendar: 'Biika aha kalenda (.ics)',
    clinicsHeading: 'Amarwariro omu Uganda',
    clinicsSubheading: 'Sherura amarwariro omu Uganda waaba ori aha neti, kandi obiike irwariro ryawe ry’omu kyaro.',
    searchClinicPlaceholder: 'Sherura irwariro nari tauni omu Uganda',
    searchButton: 'Sherura',
    nearMeButton: 'Haihi nanye',
    addPersonalClinic: 'Ongeraho irwariro ry’omu kyaro',
    clinicNameLabel: 'Eiziina ry’irwariro nari Health Centre',
    districtLabel: 'Disiturikiti',
    phoneLabel: 'Esimu y’irwariro nari VHT',
    addressLabel: 'Ekyaro / Omuhanda',
    notesLabel: 'Ekiwandiiko ky’omushaho',
    saveOfflineClinic: 'Biika hatariho neti',
    savedForOffline: 'Ribiikirwe',
    openDirections: 'Yoreka omuhanda',
    offlineMapFallbackTitle: 'Amarwariro agabiikirwe nigakora',
    offlineMapFallbackDesc: 'Maapu ensya neeyenda neti, kwonka amarwariro gaawe agabiikirwe ahansi nigakora gye.',
    noClinicsSaved: 'Tihariho irwariro ribiikirwe. Sherura aharuguru nari oongeremu Health Centre yaawe.',
    supportHeading: 'Obuyambi n’okuhabura omu kihama',
    supportSubheading: 'Amakuru g’obwesigwa agabiikirwe aha simu n’esimu z’obusha omu Uganda.',
    helplinesTitle: 'Esimu z’obuyambi z’obusha omu Uganda',
    journalTitle: 'Ebiwandiiko byaawe by’ekihama',
    journalSubtitle: 'Handiika oku orikwehurira nari ebibuuzo by’omushaho. Nibibiikwa aha simu egi yonka.',
    saveJournal: 'Biika ekiwandiiko',
    moodCalm: 'Ohumwiire',
    moodHopeful: 'Oine amatsiko',
    moodTired: 'Oruhira',
    moodConcerned: 'Noyenda obuhabuzi',
    sideEffectsPlaceholder: 'Oine oburemeezi bwona nari okuruha?',
    questionPlaceholder: 'Ekibuuzo ky’okubuuza omushaho...',
    pinSetupTitle: 'Enamba y’ekihama (PIN)',
    pinSetupDesc: 'Shaba PIN otakwigwiire app aha simu ei orikugabana n’abandi.',
    pinDigitHint: 'Enamba 4 (eya buriijo 2468)',
    enablePin: 'Teekaho PIN',
    disablePin: 'Ihaho PIN',
    medicalNotice: 'Okumanyisa: App egi neekuyamba kwijuka emibazi n’amarwariro. Banza obuuze omushaho otakihindwire mibazi.',
    guides: [
      {
        id: 'guide-uu',
        category: 'Obujanjabi',
        title: 'Okwetegyereza U=U',
        summary: 'Okumira emibazi omu bwiire buri izooba nikukendeeza obuhuka kandi nikirinda omukundwa waawe.',
        bullets: [
          'Mira omubazi gwawe buri izooba omu shaaha emwe, n’obu oraabe noohurira oine amaani.',
          'Okupima obuhuka (Viral Load) nikuhamya ngu omubazi nigukora gye.',
          'Obuhuka bwahika ahansi munonga, torikubaasa kutambuza virasi.',
        ],
      },
      {
        id: 'guide-missed',
        category: 'Amagara',
        title: 'Waayebwa kumira nari waatambura',
        summary: 'Otatiina — reeba eki oshemereire kukora waatambura omu byaro.',
        bullets: [
          'Waijuka omu shaaha nkye, mira ahonaaho; kwonka bwahika haihi n’eshaaaha endaijo, mira gumwe gwonka.',
          'Guma oine emibazi y’ebiro 3–5 ey’okweyambisa waaba nootambura.',
          'Emibazi yaahwaho ori aha rugyendo, za aha Health Centre III nari IV yoona omu Uganda.',
        ],
      },
      {
        id: 'guide-nutrition',
        category: 'Ebyokurya',
        title: 'Ebyokurya birungi n’okurinda enda',
        summary: 'Amaizi amafumbe n’ebyokurya bya buriijo nibiyamba omubiri.',
        bullets: [
          'Nywa emibazi n’amaizi marungi; enda yaakurya, ryaaho akaro, ebitookye, nari ebinyobwa.',
          'Rya ebihimba, ebishasha (dodo), n’ebijuma nka emiyembe n’amapapaali.',
          'Waareeba obuhere nari amaisho gahinduka, za ahonaaho aha irwariro.',
        ],
      },
      {
        id: 'guide-privacy',
        category: 'Ekihama',
        title: 'Okurinda ekihama aha simu',
        summary: 'Emiringo y’okurinda ebyaawe waaba noogabana esimu.',
        bullets: [
          'Teekaho "Shereka Ebihango" na PIN aha simu ei abandi barikukoresa.',
          'Koresa amaziina ga buriijo omu biijutsya.',
          'Buuza omushaho aha kuheebwa emibazi y’ameezi mingi omurundi gumwe.',
        ],
      },
    ],
  },
  ach: {
    brandPublic: 'My Life Diaries',
    brandDiscreet: 'Kwo Maber',
    navToday: 'Tin',
    navBookings: 'Kwayo',
    navReminders: 'Poyo Wic',
    navClinics: 'Odi Yat',
    navSupport: 'Kony',
    quickHide: 'Kan Mung',
    showCare: 'Nyut Ducu',
    privacyLock: 'Lor App',
    unlockTitle: 'Kabedo me Mung',
    unlockSubtitle: 'Ket namba ni me mung (PIN) me yabo tic me yat ni.',
    unlockButton: 'Yab',
    wrongPin: 'PIN pe tye kakare. Tem doki.',
    offlineBanner: 'Pe tye i kom yamo — yub ni, odi yat ma igwoko, ki tam me kony tye ka tic maber.',
    onlineReady: 'Kigwoko i cim · Tiyo labongo net',
    discreetActiveLabel: 'Yub me mung tye ka tic',
    discreetOffLabel: 'Yub me jwi',
    heroTitleDirect: 'Kabedo ni me mung pi gwoko kwo',
    heroTitleDiscreet: 'Poyo wic me mato pii ki yweyo',
    heroSubtitleDirect: 'Lub yat ni nino ducu i mung i cim ni, nong poyo wic me mung, ki nong odi yat i Uganda kadi labongo net.',
    heroSubtitleDiscreet: 'Gwok wel pii ma imato, yweyo, ki wot ni i cim ni labongo net.',
    todayChecklistTitle: 'Neno me tin',
    morningDoseDirect: 'Yat me odiko',
    morningDoseDiscreet: 'Pii ki cam me odiko',
    eveningDoseDirect: 'Yat me otyeno',
    eveningDoseDiscreet: 'Cai ki yweyo me otyeno',
    markTaken: 'Ket ni ityeko',
    takenDone: 'Ityeko mato',
    streakDaysLabel: 'Nino ma ilubo ma pe okeng',
    nextAppointmentLabel: 'Cito i ot yat ma lubo',
    noUpcomingAppointment: 'Petye nino ma kiketo',
    daysLeft: 'nino ma odong',
    todayLabel: 'Tin',
    scheduleModeLabel: 'Kit me nino ducu',
    onceDaily: 'Kicel i nino',
    twiceDaily: 'Kiryo i nino',
    exportBackup: 'Gwok coc i fail',
    importBackup: 'Dwok coc ma kigwoko',
    backupSaved: 'Kigwoko fail i cim ni.',
    backupRestored: 'Coc ni me mung odwogo cen.',
    backupError: 'Fail man pe kwane.',
    remindersHeading: 'Poyo wic me mung ki cito i ot yat',
    remindersSubheading: 'Yer lok ma nyuto gin ma jwi wek ngat mo pe onge mung ni i wang cim.',
    addReminder: 'Med poyo wic',
    reminderTypeMed: 'Yat',
    reminderTypeAppt: 'Cito i ot yat',
    directTitleLabel: 'Nying yat (i i app)',
    discreetTitleLabel: 'Lok me mung i wang cim',
    timeLabel: 'Cawa',
    dateLabel: 'Nino dwe',
    locationNoteLabel: 'Nying ot yat onyo tam',
    useDiscreetText: 'Ti ki lok me mung i kwena',
    saveReminder: 'Gwok poyo wic',
    cancel: 'Juki',
    enableNotifications: 'Yee kwena i cim',
    notificationsActive: 'Kwena tye ka tic',
    testNotification: 'Tem kwena',
    downloadCalendar: 'Gwok i kalenda (.ics)',
    clinicsHeading: 'Nongo odi yat i Uganda',
    clinicsSubheading: 'Yeny odi yat i Uganda ka itye i net, dok igwok ot yat ni me tic ka net peke.',
    searchClinicPlaceholder: 'Yeny ot yat onyo taun i Uganda',
    searchButton: 'Yeny',
    nearMeButton: 'Cok kweda',
    addPersonalClinic: 'Med ot yat me gang',
    clinicNameLabel: 'Nying ot yat onyo Health Centre',
    districtLabel: 'Distrik',
    phoneLabel: 'Namba cim me ot yat onyo VHT',
    addressLabel: 'Gang / Gudu',
    notesLabel: 'Tam pa daktar onyo kabedo yat',
    saveOfflineClinic: 'Gwok labongo net',
    savedForOffline: 'Kigwoko woko',
    openDirections: 'Nyut yoo',
    offlineMapFallbackTitle: 'Odi yat ma igwoko tye ka tic',
    offlineMapFallbackDesc: 'Map manyen mito net, ento odi yat ma igwoko piny kany tye ka tic maber labongo net.',
    noClinicsSaved: 'Pud pe igwoko ot yat mo. Yeny malo ka itye i net onyo med Health Centre ni.',
    supportHeading: 'Kony me mung ki pwony',
    supportSubheading: 'Ngec ma kigwoko i cim ni ki namba cim me kony ma nono i Uganda.',
    helplinesTitle: 'Namba cim me kony ma nono i Uganda',
    journalTitle: 'Coc ni me mung',
    journalSubtitle: 'Co kit ma iwinyo kwede onyo lapeny pi daktar. Kigwoko i cim man keken.',
    saveJournal: 'Gwok coc',
    moodCalm: 'Kuc',
    moodHopeful: 'Tye ki gen',
    moodTired: 'Ool',
    moodConcerned: 'Mito tam',
    sideEffectsPlaceholder: 'Tye ayela mo i kom onyo i ic?',
    questionPlaceholder: 'Lapeny me penyo daktar i cito ma lubo...',
    pinSetupTitle: 'Namba me mung (PIN)',
    pinSetupDesc: 'Peny PIN ma peya iyabo app ka wunywako cim ki jo mukene.',
    pinDigitHint: 'Namba 4 (2468)',
    enablePin: 'Ket PIN',
    disablePin: 'Kwany PIN',
    medicalNotice: 'Ngec: App man konyi me po i kom yat ki cito i ot yat. Penye daktar ma peya iloko yat mo.',
    guides: [
      {
        id: 'guide-uu',
        category: 'Yat',
        title: 'Ngeyo U=U',
        summary: 'Mato yat i cawa acel nino ducu dwoko kwayo piny dok gwoko laremi.',
        bullets: [
          'Mat yat ni nino ducu i cawa acel kadi iwinyo ni komi yot.',
          'Pimo kwayo (Viral Load) nyuto ni yat tye ka tic maber.',
          'Ka kwayo odok piny tutwal, pe itwero kobo two bot ngat mukene.',
        ],
      },
      {
        id: 'guide-missed',
        category: 'Gwoko Kwo',
        title: 'Ka wi owil onyo iwoto',
        summary: 'Pe ibed ki lworo — nge gin me atima ka iwoto woko i dye piny.',
        bullets: [
          'Ka ipo oyot, mat yat cutcut; ka cawa me mukene cok, mat acel keken.',
          'Ting yat me nino 3–5 ka iwoto kama bor.',
          'Ka yat otum i wot, Health Centre III onyo IV mo keken i Uganda twero konyi.',
        ],
      },
      {
        id: 'guide-nutrition',
        category: 'Cam',
        title: 'Cam maber pi gwoko ic',
        summary: 'Pii ma kitedo ki cam me Uganda konyo komi maber.',
        bullets: [
          'Mat yat ki pii maleng; ka ic tye ka mwoc, cam kwon, labolo, onyo nyuka.',
          'Cam dek alii (boyo, malakwang), muranga, ki nyig yat calo muyeme ki papali.',
          'Ka iwinyo akeca onyo wang oloko rangi, cit oyot i ot yat.',
        ],
      },
      {
        id: 'guide-privacy',
        category: 'Mung',
        title: 'Gwoko mung ni i cim ma kinywako',
        summary: 'Yoo mayot me gwoko mung ni i gang.',
        bullets: [
          'Ket "Kan Mung" ki PIN ka jo mukene tiyo ki cim ni.',
          'Ti ki nying jwi calo "Pii me odiko" i poyo wic.',
          'Penye daktar pi yat me dwe 3 onyo 6 kicel.',
        ],
      },
    ],
  },
  sw: {
    brandPublic: 'My Life Diaries',
    brandDiscreet: 'Afya Yangu',
    navToday: 'Leo',
    navBookings: 'Miadi',
    navReminders: 'Vikumbusho',
    navClinics: 'Kliniki',
    navSupport: 'Msaada',
    quickHide: 'Hali ya Siri',
    showCare: 'Hali ya Kawaida',
    privacyLock: 'Funga App',
    unlockTitle: 'Eneo la Siri',
    unlockSubtitle: 'Weka namba yako ya siri (PIN) kufungua taarifa zako za matibabu.',
    unlockButton: 'Fungua',
    wrongPin: 'PIN si sahihi. Tafadhali jaribu tena.',
    offlineBanner: 'Hali ya nje ya mtandao — ratiba yako, kliniki ulizohifadhi, na miongozo vinafanya kazi bila intaneti.',
    onlineReady: 'Imehifadhiwa kwenye simu · Inafanya kazi nje ya mtandao',
    discreetActiveLabel: 'Hali ya Siri Imewashwa',
    discreetOffLabel: 'Hali ya Kawaida',
    heroTitleDirect: 'Nafasi yako ya faragha kwa matibabu thabiti',
    heroTitleDiscreet: 'Ukaguzi wako wa maji na mapumziko ya kila siku',
    heroSubtitleDirect: 'Fuatilia dawa zako kwa siri kwenye simu yako, pata vikumbusho vya siri, na tafuta kliniki nchini Uganda hata bila mtandao.',
    heroSubtitleDiscreet: 'Fuatilia unywaji wa maji, mapumziko, na shughuli zako kwa faragha kwenye simu hii.',
    todayChecklistTitle: 'Ukaguzi wa leo',
    morningDoseDirect: 'Dozi ya ART ya asubuhi',
    morningDoseDiscreet: 'Maji na vitamini za asubuhi',
    eveningDoseDirect: 'Dozi ya ART ya jioni',
    eveningDoseDiscreet: 'Chai na mapumziko ya jioni',
    markTaken: 'Thibitisha umekamilisha',
    takenDone: 'Imekamilika',
    streakDaysLabel: 'Siku mfululizo',
    nextAppointmentLabel: 'Miadi ijayo ya kliniki',
    noUpcomingAppointment: 'Hakuna miadi iliyopangwa',
    daysLeft: 'siku zimebaki',
    todayLabel: 'Leo',
    scheduleModeLabel: 'Ratiba ya siku',
    onceDaily: 'Mara moja kwa siku',
    twiceDaily: 'Mara mbili kwa siku',
    exportBackup: 'Hifadhi nakala',
    importBackup: 'Rejesha nakala',
    backupSaved: 'Faili ya nakala imehifadhiwa kwenye simu yako.',
    backupRestored: 'Taarifa zako za siri zimerejeshwa.',
    backupError: 'Haikuweza kusoma faili hiyo ya nakala.',
    remindersHeading: 'Vikumbusho vya siri na miadi',
    remindersSubheading: 'Chagua maneno ya kawaida ili arifa za simu zisionyeshe siri za afya yako.',
    addReminder: 'Ongeza kikumbusho',
    reminderTypeMed: 'Dawa',
    reminderTypeAppt: 'Ziara ya kliniki',
    directTitleLabel: 'Jina la ndani (ndani ya app)',
    discreetTitleLabel: 'Maneno ya siri kwenye skrini',
    timeLabel: 'Muda',
    dateLabel: 'Tarehe',
    locationNoteLabel: 'Kliniki au maelezo',
    useDiscreetText: 'Tumia maneno ya siri kwa arifa',
    saveReminder: 'Hifadhi kikumbusho',
    cancel: 'Ghairi',
    enableNotifications: 'Ruhusu arifa za simu',
    notificationsActive: 'Arifa ziko tayari',
    testNotification: 'Jaribu arifa',
    downloadCalendar: 'Hifadhi kwenye kalenda (.ics)',
    clinicsHeading: 'Vituo vya afya Uganda',
    clinicsSubheading: 'Tafuta hospitali na vituo vya afya ukiwa mtandaoni, na hifadhi kliniki yako kwa matumizi ya vijijini bila intaneti.',
    searchClinicPlaceholder: 'Tafuta kliniki, hospitali, au mji Uganda',
    searchButton: 'Tafuta',
    nearMeButton: 'Karibu nami',
    addPersonalClinic: 'Ongeza kliniki yangu ya kijijini',
    clinicNameLabel: 'Jina la kituo cha afya au kliniki',
    districtLabel: 'Wilaya',
    phoneLabel: 'Simu ya kliniki au VHT',
    addressLabel: 'Kijiji / Barabara',
    notesLabel: 'Maelezo ya daktari au dawati',
    saveOfflineClinic: 'Hifadhi nje ya mtandao',
    savedForOffline: 'Imehifadhiwa',
    openDirections: 'Fungua maelekezo',
    offlineMapFallbackTitle: 'Orodha ya kliniki nje ya mtandao',
    offlineMapFallbackDesc: 'Ramani mpya inahitaji intaneti, lakini kliniki ulizohifadhi hapa chini zinapatikana wakati wote.',
    noClinicsSaved: 'Bado hakuna kliniki iliyohifadhiwa. Tafuta hapo juu au ongeza kituo chako cha afya.',
    supportHeading: 'Msaada wa siri na mwongozo',
    supportSubheading: 'Taarifa za kuaminika zilizohifadhiwa kwenye simu pamoja na namba za msaada za bure Uganda.',
    helplinesTitle: 'Namba za msaada za bure Uganda',
    journalTitle: 'Maelezo yako ya siri',
    journalSubtitle: 'Andika jinsi unavyojisikia au swali kwa mhudumu wa afya. Linahifadhiwa kwenye simu hii pekee.',
    saveJournal: 'Hifadhi maelezo',
    moodCalm: 'Mtulivu',
    moodHopeful: 'Mwenye matumaini',
    moodTired: 'Mchovu',
    moodConcerned: 'Nahitaji ushauri',
    sideEffectsPlaceholder: 'Je, kuna mabadiliko yoyote au maumivu?',
    questionPlaceholder: 'Swali la kuuliza kwenye ziara ijayo...',
    pinSetupTitle: 'Namba ya siri (PIN)',
    pinSetupDesc: 'Omba PIN kabla ya kufungua app kwenye simu inayotumiwa na wengine.',
    pinDigitHint: 'Tarakimu 4 (chaguo-msingi 2468)',
    enablePin: 'Washa PIN',
    disablePin: 'Zima PIN',
    medicalNotice: 'Taarifa ya matibabu: Chombo hiki kinakusaidia kukumbuka dawa na kliniki. Shauriana na daktari kabla ya kubadilisha matibabu.',
    guides: [
      {
        id: 'guide-uu',
        category: 'Matibabu',
        title: 'Kuelewa U=U (Haambukizi)',
        summary: 'Kumeza dawa za ART kwa wakati mmoja kila siku hushusha virusi na kumlinda mwenzi wako.',
        bullets: [
          'Meza dawa kila siku bila kukosa hata unapojisikia mwenye nguvu.',
          'Vipimo vya Viral Load kliniki huthibitisha kuwa dawa zinafanya kazi vizuri.',
          'Virusi vikiwa chini kabisa (Undetectable), huwezi kumuambukiza mwenzi wako.',
        ],
      },
      {
        id: 'guide-missed',
        category: 'Huduma ya Kila Siku',
        title: 'Ukisahau dozi au ukiwa safarini',
        summary: 'Tulia na beba akiba ndogo ya dawa unapofanya safari za vijijini.',
        bullets: [
          'Ukikumbuka mapema, meza mara moja; ikiwa muda wa dozi ijayo umekaribia, meza moja tu.',
          'Beba dawa za ziada za siku 3–5 unaposafiri mbali na nyumbani.',
          'Dawa zikiisha ukiwa safarini, kituo chochote cha afya cha umma (HC III/IV) Uganda kinaweza kukusaidia.',
        ],
      },
      {
        id: 'guide-nutrition',
        category: 'Lishe',
        title: 'Kutumia vyakula vya kawaida kupunguza kichefuchefu',
        summary: 'Maji safi na vyakula vya asili husaidia mwili kuzoea dawa kwa urahisi.',
        bullets: [
          'Meza dawa na maji safi yaliyochemshwa; tumbo likisumbua, kula ugali, ndizi, au uji.',
          'Kula mboga za majani, maharage, na matunda kama maembe au papai.',
          'Mueleze mhudumu wa afya mara moja ukiona upele au macho kubadilika rangi.',
        ],
      },
      {
        id: 'guide-privacy',
        category: 'Faragha',
        title: 'Kulinda siri zako kwenye simu',
        summary: 'Njia rahisi za kulinda faragha yako unaposhirikiana simu na familia.',
        bullets: [
          'Washa Hali ya Siri na PIN ya tarakimu 4 unapoazimisha simu yako.',
          'Tumia maneno ya kawaida kama "Maji ya Asubuhi" kwenye vikumbusho.',
          'Uliza kliniki yako kuhusu kupata dawa za miezi 3 hadi 6 kwa wakati mmoja.',
        ],
      },
    ],
  },
};
