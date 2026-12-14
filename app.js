const LOCAL_CACHE_KEY = 'stringsDuetSiteCacheV2';
const VISITOR_THEME_KEY = 'stringsDuetVisitorTheme';
const COURSE_TOKENS_KEY = 'stringsDuetCourseTokens';
const DEVICE_ID_KEY = 'stringsDuetDeviceId';
const TOKEN_KEY = 'stringsDuetAdminToken';
const LANG_KEY = 'stringsDuetLang';
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const FALLBACK_SITE = {
  theme: 'amber-studio',
  layout: 'studio-split',
  language: 'en',
  sectionOrder: ['listen', 'courses', 'classes', 'contact'],
  hiddenSections: [],
  deletedBlocks: { heroPhoto: false, tricityNote: false, tabDrawer: false },
  profile: {
    name: 'Davinder Singh',
    channelName: 'Future Guitarist',
    handle: '@Futureguitarist',
    youtubeUrl: 'https://www.youtube.com/@Futureguitarist',
    eyebrow: 'Sector 70, Mohali · Pracheen Kala Kendra Faculty · 97.7K+ Views',
    headline: 'Where strings tell stories: lessons & covers.',
    lead: 'I’m Davinder, Guitar teacher at Pracheen Kala Kendra and creator of Future Guitarist (1.1K+ subscribers, 93 videos). Offering house classes in Sector 70, Mohali, private 1-on-1 tuitions, online Zoom/Meet sessions, and structured video courses.',
    tricityNote: 'Serving Sector 70 Mohali, Chandigarh (Sectors 34–44), Panchkula & Zirakpur · Studio guitars available for your trial session.',
    phone: '',
    email: '',
    locationText: 'Sector 70, Mohali (2 mins from Pracheen Kala Kendra, Sector 71)',
  },
  slotStepMinutes: 30,
  weeklyHours: {
    0: { enabled: true, start: '10:30', end: '13:30' },
    1: { enabled: true, start: '17:00', end: '20:30' },
    2: { enabled: true, start: '17:00', end: '20:30' },
    3: { enabled: true, start: '17:00', end: '20:30' },
    4: { enabled: true, start: '17:00', end: '20:30' },
    5: { enabled: true, start: '17:00', end: '20:30' },
    6: { enabled: true, start: '10:30', end: '14:00' },
  },
  videos: [
    {
      id: 'I9sl2Pf7TyI',
      title: 'Demon Slayer · Kamado Tanjirou no Uta (Fingerstyle Guitar Cover)',
      duration: '1:49',
      views: '3.6K views',
      categories: ['Fingerstyle', 'Anime & Soundtracks'],
      tuning: 'Standard (E A D G B E) · Fingerstyle',
      tab: 'e|-------0-----------0-----------2-----------0---|\nB|-----1---1-------3---3-------3---3-------1---1-|\nG|---2-------2---0-------0---2-------2---2-------|\nD|-2-----------0-----------0-----------2---------|\nA|-0-----------------------------------0---------|\nE|-----------------------------------------------|',
    },
    {
      id: '7o8tcWCxgMw',
      title: 'Hotel California · Guitar Solo Cover',
      duration: '2:23',
      views: '283 views',
      categories: ['Electric Solos'],
      tuning: 'Standard (E A D G B E) · Lead Solo',
      tab: 'e|-14-15-17--17b19--17-15-14---------------------|\nB|---------------------------15-15b17------------|\nG|------------------------------------16-14------|\nD|-----------------------------------------------|\nA|-----------------------------------------------|\nE|-----------------------------------------------|',
    },
  ],
  classes: [
    {
      id: 'pkk-faculty',
      title: 'Pracheen Kala Kendra',
      meta: 'Dept. of Music · Mohali',
      role: 'Guitar Faculty',
      desc: 'Official Guitar instructor teaching acoustic and electric fundamentals, Western and Indian melodic phrasing, graded certification exams, and stage readiness.',
    },
    {
      id: 'house-sec70',
      title: 'House Guitar Classes',
      meta: 'Sector 70, Mohali · In-Person',
      role: 'Home Studio Batches & Individual Slots',
      desc: 'Students visit Davinder’s Sector 70 home studio for focused hands-on coaching · posture, chord transitions, fingerstyle independence, and rhythm control.',
    },
    {
      id: 'private-tuition',
      title: 'Private 1-on-1 & Online Classes',
      meta: 'Mohali · Zoom & Google Meet',
      role: 'In-Person or Live Video Sessions',
      desc: 'Custom-paced private sessions in Mohali or live online via Zoom / Google Meet for beginners, Bollywood covers, or rock guitar solos, with practice tabs after class.',
    },
  ],
};

const PA_COPY = {
  navListen: 'ਸੁਣੋ',
  navClasses: 'ਕਲਾਸਾਂ',
  navContact: 'ਸਮਾਂ ਬੁੱਕ ਕਰੋ',
  eyebrow: 'ਸੈਕਟਰ 70, ਮੋਹਾਲੀ · ਪ੍ਰਾਚੀਨ ਕਲਾ ਕੇਂਦਰ ਗਿਟਾਰ ਫੈਕਲਟੀ',
  headline: 'ਦਿਲੋਂ ਗਿਟਾਰ ਸਿੱਖੋ ਤੇ ਸੁਣੋ।',
  lead: 'ਮੈਂ ਦਵਿੰਦਰ, ਪ੍ਰਾਚੀਨ ਕਲਾ ਕੇਂਦਰ ਵਿੱਚ ਗਿਟਾਰ ਅਧਿਆਪਕ ਅਤੇ Future Guitarist (1.1K+ subscribers) ਦੇ ਸਿਰਜਣਹਾਰ। ਸੈਕਟਰ 70 ਮੋਹਾਲੀ ਵਿੱਚ ਘਰ ਸਟੂਡੀਓ ਕਲਾਸਾਂ, ਪ੍ਰਾਈਵੇਟ 1-on-1 ਟਿਊਸ਼ਨ, ਅਤੇ ਆਨਲਾਈਨ Zoom/Meet ਕਲਾਸਾਂ।',
  tricityNote: 'ਮੋਹਾਲੀ (ਸੈਕਟਰ 70), ਚੰਡੀਗੜ੍ਹ, ਪੰਚਕੂਲਾ ਤੇ ਜ਼ੀਰਕਪੁਰ ਦੇ ਵਿਦਿਆਰਥੀਆਂ ਲਈ · ਪਹਿਲੀ ਟ੍ਰਾਇਲ ਕਲਾਸ ਲਈ ਸਟੂਡੀਓ ਗਿਟਾਰ ਉਪਲਬਧ ਹਨ।',
  ctaPrimary: 'ਟ੍ਰਾਇਲ ਕਲਾਸ ਬੁੱਕ ਕਰੋ',
  ctaSecondary: 'ਕਵਰਜ਼ ਦੇਖੋ',
  listenHeading: 'ਚੋਣਵੇਂ ਗਿਟਾਰ ਕਵਰਜ਼',
  coursesHeading: 'ਗਿਟਾਰ ਕੋਰਸ',
  coursesSub: 'ਦਵਿੰਦਰ ਵੱਲੋਂ ਰਿਕਾਰਡ ਕੀਤੇ ਸ਼ੁਰੂਆਤੀ ਤੇ ਐਡਵਾਂਸਡ ਵੀਡੀਓ ਸਬਕ: ਪਹਿਲਾ ਸਬਕ ਮੁਫ਼ਤ ਦੇਖੋ, ਫਿਰ ਪੂਰਾ ਕੋਰਸ ਖੋਲ੍ਹੋ।',
  trust1: 'ਪਹਿਲਾ ਸਬਕ ਮੁਫ਼ਤ ਦੇਖੋ',
  trust2: 'Sec 70 / Zoom ਲਾਈਵ ਸੈਸ਼ਨ ਸ਼ਾਮਲ',
  trust3: 'ਪ੍ਰੈਕਟਿਸ ਟੈਬਸ ਤੇ WhatsApp ਮਦਦ',
  pathSub: 'ਪੱਕਾ ਨਹੀਂ ਕਿੱਥੋਂ ਸ਼ੁਰੂ ਕਰੀਏ?',
  pathTitle: 'ਆਪਣਾ ਗਿਟਾਰ ਰਸਤਾ ਚੁਣੋ',
  faqHeading: 'ਆਮ ਸਵਾਲ: ਫੀਸ, ਟ੍ਰਾਇਲ ਅਤੇ ਪਹਿਲਾ ਗਿਟਾਰ ਗਾਈਡ',
  buyerGuideSummary: 'ਪਹਿਲਾ ਗਿਟਾਰ ਖਰੀਦਣਾ ਹੈ? ਉਮਰ ਮੁਤਾਬਕ ਸਾਈਜ਼ ਅਤੇ ਬਜਟ ਗਾਈਡ ਦੇਖੋ',
  faqQ1: 'ਕੀ ਪਹਿਲੀ ਟ੍ਰਾਇਲ ਕਲਾਸ ਤੋਂ ਪਹਿਲਾਂ ਗਿਟਾਰ ਖਰੀਦਣਾ ਜ਼ਰੂਰੀ ਹੈ?',
  faqA1: 'ਨਹੀਂ। ਸੈਕਟਰ 70 ਮੋਹਾਲੀ ਸਟੂਡੀਓ ਵਿੱਚ ਟ੍ਰਾਇਲ ਸੈਸ਼ਨ ਲਈ ਅਕੌਸਟਿਕ ਤੇ ਇਲੈਕਟ੍ਰਿਕ ਗਿਟਾਰ ਤਿਆਰ ਰੱਖੇ ਹਨ। ਵਿਦਿਆਰਥੀ ਦੇ ਪੱਕੇ ਹੋਣ ਮਗਰੋਂ ਦਵਿੰਦਰ ਸਰ ਖੁਦ ਸਹੀ ਬਜਟ ਗਿਟਾਰ ਚੁਣਨ ਵਿੱਚ ਮਦਦ ਕਰਦੇ ਹਨ।',
  faqQ2: 'ਬੈਚ ਦਾ ਸਮਾਂ, ਘੱਟੋ-ਘੱਟ ਉਮਰ ਅਤੇ ਮਹੀਨਾਵਾਰ ਫੀਸ ਕੀ ਹੈ?',
  faqA2: '6+ ਸਾਲ (ਸਕੂਲ ਵਿਦਿਆਰਥੀ ਅਤੇ ਕੰਮਕਾਜੀ ਬਾਲਗ) ਸ਼ਾਮਲ ਹੋ ਸਕਦੇ ਹਨ। ਹਫ਼ਤੇ ਦੇ ਬੈਚ ਸ਼ਾਮ 5:00 ਤੋਂ 8:30 ਵਜੇ IST ਅਤੇ ਵੀਕੈਂਡ ਸਵੇਰ ਦੇ ਸਲਾਟ ਹਨ। ਫੀਸ ਬਾਰੇ 15-ਮਿੰਟ ਦੀ ਕਾਲ ਵਿੱਚ ਸਾਫ਼ ਦੱਸਿਆ ਜਾਂਦਾ ਹੈ।',
  faqQ3: 'ਕੀ ਤੁਸੀਂ ਪ੍ਰਾਚੀਨ ਕਲਾ ਕੇਂਦਰ ਗਿਟਾਰ ਇਮਤਿਹਾਨਾਂ ਦੀ ਤਿਆਰੀ ਕਰਵਾਉਂਦੇ ਹੋ?',
  faqA3: 'ਹਾਂ। ਪ੍ਰਾਚੀਨ ਕਲਾ ਕੇਂਦਰ ਵਿੱਚ ਗਿਟਾਰ ਫੈਕਲਟੀ ਵਜੋਂ ਦਵਿੰਦਰ ਗ੍ਰੇਡਡ ਡਿਪਲੋਮਿਆਂ ਲਈ ਅਕੌਸਟਿਕ, ਭਾਰਤੀ ਤੇ ਵੈਸਟਰਨ ਤਕਨੀਕ, ਅਤੇ ਥਿਊਰੀ ਦੀ ਪੂਰੀ ਤਿਆਰੀ ਕਰਵਾਉਂਦੇ ਹਨ।',
  faqQ4: 'ਪੇਡ ਕੋਰਸਾਂ ਨਾਲ ਮਿਲਣ ਵਾਲੀਆਂ ਮੁਫ਼ਤ Sec 70 / Zoom ਕਲਾਸਾਂ ਕਿਵੇਂ ਕੰਮ ਕਰਦੀਆਂ ਹਨ?',
  faqA4: 'Beginner ਕੋਰਸ (₹999) ਨਾਲ 1 ਲਾਈਵ ਕਲਾਸ ਅਤੇ Advanced (₹1,999) ਨਾਲ 2 ਲਾਈਵ ਸੈਸ਼ਨ (ਮੋਹਾਲੀ ਸਟੂਡੀਓ ਜਾਂ Zoom/Meet) 30 ਦਿਨਾਂ ਅੰਦਰ ਤੁਹਾਡੇ DAV-XXXX ਕੋਡ ਨਾਲ ਬੁੱਕ ਕੀਤੇ ਜਾ ਸਕਦੇ ਹਨ।',
  classesHeading: 'ਤਜਰਬਾ ਅਤੇ ਕਲਾਸਾਂ',
  contactHeading: 'ਕਾਲ ਜਾਂ ਟ੍ਰਾਇਲ ਕਲਾਸ ਬੁੱਕ ਕਰੋ',
  contactSub: 'ਛੋਟੀ ਇੰਟਰੋ ਕਾਲ, ਸੈਕਟਰ 70 ਮੋਹਾਲੀ ਘਰ ਸਟੂਡੀਓ ਟ੍ਰਾਇਲ, ਜਾਂ ਪ੍ਰਾਈਵੇਟ 1-on-1 ਕਲਾਸ ਲਈ ਦਵਿੰਦਰ ਦੇ ਸ਼ੈਡਿਊਲ ਵਿੱਚੋਂ ਖਾਲੀ ਸਮਾਂ ਚੁਣੋ।',
  confirmBtn: 'ਸਲਾਟ ਪੱਕਾ ਕਰੋ',
  errNoSlot: 'ਕਿਰਪਾ ਕਰਕੇ ਉਪਲਬਧ ਦਿਨ ਅਤੇ ਸਮਾਂ ਚੁਣੋ।',
  errNoName: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਨਾਮ ਅਤੇ ਫ਼ੋਨ/WhatsApp ਨੰਬਰ ਭਰੋ।',
  whatsappFallback: 'ਦਵਿੰਦਰ ਸਰ ਨੂੰ WhatsApp ਕਰੋ ↗',
};

let siteState = structuredClone(FALLBACK_SITE);
let adminFullData = null;
let serverOnline = false;
let activeLang = 'en';
try {
  if (localStorage.getItem(LANG_KEY) === 'pa') activeLang = 'pa';
} catch {
  activeLang = 'en';
}
let activeId = '';
let activeFilter = 'all';
let searchQuery = '';
let visibleVideoLimit = 6;
let selectedSessionType = '15-Min Intro Call';
let selectedDuration = 15;
let selectedIsOnline = false;
let selectedPlatform = 'Google Meet';
let selectedLevel = 'Absolute Beginner';
let upcomingDays = [];
let selectedDayIndex = 0;
let selectedSlotTime = '';
let lastBooking = null;

// DOM Refs
const rootEl = document.documentElement;
const sectionsMount = document.getElementById('sectionsMount');
const publicMain = document.getElementById('publicMain');
const adminView = document.getElementById('adminView');

const langToggleBtn = document.getElementById('langToggleBtn');
const mobileLangBtn = document.getElementById('mobileLangBtn');
const publicThemeSwitch = document.getElementById('publicThemeSwitch');
const mobileThemeSwitch = document.getElementById('mobileThemeSwitch');
const menuBtn = document.getElementById('menuBtn');
const mobileDrawer = document.getElementById('mobileDrawer');

const heroEyebrow = document.getElementById('heroEyebrow');
const heroHeadline = document.getElementById('heroHeadline');
const heroLead = document.getElementById('heroLead');
const heroTricityNote = document.getElementById('heroTricityNote');
const heroVisual = document.getElementById('heroVisual');
const heroPrimaryCta = document.getElementById('heroPrimaryCta');
const heroSecondaryCta = document.getElementById('heroSecondaryCta');

const listenHeading = document.getElementById('listenHeading');
const classesHeading = document.getElementById('classesHeading');
const contactHeading = document.getElementById('contactHeading');
const navListen = document.getElementById('navListen');
const navClasses = document.getElementById('navClasses');
const navContact = document.getElementById('navContact');

const videoFrame = document.getElementById('videoFrame');
const currentTitle = document.getElementById('currentTitle');
const currentMeta = document.getElementById('currentMeta');
const youtubeOutLink = document.getElementById('youtubeOutLink');
const toggleTabBtn = document.getElementById('toggleTabBtn');
const tabDrawer = document.getElementById('tabDrawer');
const tabInfo = document.getElementById('tabInfo');
const tabCode = document.getElementById('tabCode');
const toggleTunerBtn = document.getElementById('toggleTunerBtn');
const tunerDrawer = document.getElementById('tunerDrawer');
const tunerPegs = document.getElementById('tunerPegs');
const tunerStatus = document.getElementById('tunerStatus');
const tunerStopBtn = document.getElementById('tunerStopBtn');
const learnThisSongBtn = document.getElementById('learnThisSongBtn');
const playlist = document.getElementById('playlist');
const playlistMoreWrap = document.getElementById('playlistMoreWrap');
const loadMoreVideosBtn = document.getElementById('loadMoreVideosBtn');
const filterBar = document.getElementById('filterBar');
const videoSearchInput = document.getElementById('videoSearchInput');
const pathPills = document.getElementById('pathPills');
const pathResultText = document.getElementById('pathResultText');
const pathActionBtn = document.getElementById('pathActionBtn');

const classesList = document.getElementById('classesList');
const liveStatus = document.getElementById('liveStatus');
const liveStatusText = document.getElementById('liveStatusText');
const callNowBtn = document.getElementById('callNowBtn');
const whatsappBtn = document.getElementById('whatsappBtn');
const tzDisplay = document.getElementById('tzDisplay');
const contactLocationDd = document.getElementById('contactLocationDd');

const bookingForm = document.getElementById('bookingForm');
const sessionTypePills = document.getElementById('sessionTypePills');
const videoPlatformWrap = document.getElementById('videoPlatformWrap');
const platformPills = document.getElementById('platformPills');
const dayStrip = document.getElementById('dayStrip');
const slotGrid = document.getElementById('slotGrid');
const levelPills = document.getElementById('levelPills');
const nameInput = document.getElementById('nameInput');
const contactInput = document.getElementById('contactInput');
const noteInput = document.getElementById('noteInput');
const formNote = document.getElementById('formNote');

const bookingConfirmation = document.getElementById('bookingConfirmation');
const doneSummary = document.getElementById('doneSummary');
const doneWhen = document.getElementById('doneWhen');
const doneSub = document.getElementById('doneSub');
const gcalLink = document.getElementById('gcalLink');
const icsDownloadBtn = document.getElementById('icsDownloadBtn');
const confirmWhatsappBtn = document.getElementById('confirmWhatsappBtn');
const resetBookingBtn = document.getElementById('resetBookingBtn');

// Admin DOM
const adminSyncBadge = document.getElementById('adminSyncBadge');
const adminGate = document.getElementById('adminGate');
const adminDashboard = document.getElementById('adminDashboard');
const adminLoginForm = document.getElementById('adminLoginForm');
const adminPasscodeInput = document.getElementById('adminPasscodeInput');
const adminAuthError = document.getElementById('adminAuthError');
const adminTabs = document.getElementById('adminTabs');
const themePicker = document.getElementById('themePicker');
const layoutPicker = document.getElementById('layoutPicker');
const sectionsManager = document.getElementById('sectionsManager');
const blocksManager = document.getElementById('blocksManager');
const addVideoForm = document.getElementById('addVideoForm');
const adminVideosList = document.getElementById('adminVideosList');
const adminVideoCount = document.getElementById('adminVideoCount');
const addClassForm = document.getElementById('addClassForm');
const adminClassesList = document.getElementById('adminClassesList');
const adminPhoneInput = document.getElementById('adminPhoneInput');
const adminEmailInput = document.getElementById('adminEmailInput');
const adminSetupAlert = document.getElementById('adminSetupAlert');
const adminLocationInput = document.getElementById('adminLocationInput');
const adminTricityInput = document.getElementById('adminTricityInput');
const adminHeadlineInput = document.getElementById('adminHeadlineInput');
const adminHoursTable = document.getElementById('adminHoursTable');
const saveAdminAllBtn = document.getElementById('saveAdminAllBtn');
const adminSaveStatus = document.getElementById('adminSaveStatus');
const adminInboxList = document.getElementById('adminInboxList');
const inboxCount = document.getElementById('inboxCount');
const syncYoutubeBtn = document.getElementById('syncYoutubeBtn');
const syncYoutubeStatus = document.getElementById('syncYoutubeStatus');
const exportEnrollmentsCsvBtn = document.getElementById('exportEnrollmentsCsvBtn');
const exportInboxCsvBtn = document.getElementById('exportInboxCsvBtn');

// AI Studio DOM
const aiQuotaBadge = document.getElementById('aiQuotaBadge');
const quotaPips = document.getElementById('quotaPips');
const aiPromptSuggestions = document.getElementById('aiPromptSuggestions');
const aiDesignForm = document.getElementById('aiDesignForm');
const aiPromptInput = document.getElementById('aiPromptInput');
const runAiDesignBtn = document.getElementById('runAiDesignBtn');
const resetAiDesignBtn = document.getElementById('resetAiDesignBtn');
const aiDesignStatus = document.getElementById('aiDesignStatus');
const aiHistoryList = document.getElementById('aiHistoryList');

// Courses & Modal DOM
const navCourses = document.getElementById('navCourses');
const coursesHeading = document.getElementById('coursesHeading');
const coursesGrid = document.getElementById('coursesGrid');
const courseModal = document.getElementById('courseModal');
const courseModalBackdrop = document.getElementById('courseModalBackdrop');
const closeCourseModalBtn = document.getElementById('closeCourseModalBtn');
const courseModalMeta = document.getElementById('courseModalMeta');
const courseModalTitle = document.getElementById('courseModalTitle');
const courseVideoMount = document.getElementById('courseVideoMount');
const courseLessonTitle = document.getElementById('courseLessonTitle');
const courseLessonMeta = document.getElementById('courseLessonMeta');
const coursePaywall = document.getElementById('coursePaywall');
const paywallHeading = document.getElementById('paywallHeading');
const paywallDesc = document.getElementById('paywallDesc');
const redeemCodeForm = document.getElementById('redeemCodeForm');
const redeemCodeInput = document.getElementById('redeemCodeInput');
const redeemStatus = document.getElementById('redeemStatus');
const courseEnrollForm = document.getElementById('courseEnrollForm');
const enrollStepLabel = document.getElementById('enrollStepLabel');
const enrollNameInput = document.getElementById('enrollNameInput');
const enrollContactInput = document.getElementById('enrollContactInput');
const enrollStatus = document.getElementById('enrollStatus');
const razorpayBuyBtn = document.getElementById('razorpayBuyBtn');
const upiPayLinkBtn = document.getElementById('upiPayLinkBtn');
const coursePayLinkBtn = document.getElementById('coursePayLinkBtn');
const courseAccessBadge = document.getElementById('courseAccessBadge');
const courseCurriculumList = document.getElementById('courseCurriculumList');
const courseProgressText = document.getElementById('courseProgressText');
const courseProgressFill = document.getElementById('courseProgressFill');
const markLessonDoneBtn = document.getElementById('markLessonDoneBtn');
const lessonSheetBox = document.getElementById('lessonSheetBox');
const lessonSheetPre = document.getElementById('lessonSheetPre');
const lessonSheetDownload = document.getElementById('lessonSheetDownload');
const toggleRecoverCodeBtn = document.getElementById('toggleRecoverCodeBtn');
const recoverCodeForm = document.getElementById('recoverCodeForm');
const recoverContactInput = document.getElementById('recoverContactInput');
const recoverLast4Input = document.getElementById('recoverLast4Input');
const recoverStatus = document.getElementById('recoverStatus');
const enrollCouponInput = document.getElementById('enrollCouponInput');
const applyCouponBtn = document.getElementById('applyCouponBtn');
const couponStatus = document.getElementById('couponStatus');

// Admin Payments & Sales DOM
const razorpayStatusBadge = document.getElementById('razorpayStatusBadge');
const salesSummary = document.getElementById('salesSummary');
const razorpayKeysForm = document.getElementById('razorpayKeysForm');
const rzpKeyIdInput = document.getElementById('rzpKeyIdInput');
const rzpKeySecretInput = document.getElementById('rzpKeySecretInput');
const clearRzpKeysBtn = document.getElementById('clearRzpKeysBtn');
const rzpKeysMsg = document.getElementById('rzpKeysMsg');
const upiConfigForm = document.getElementById('upiConfigForm');
const adminUpiInput = document.getElementById('adminUpiInput');
const addCouponForm = document.getElementById('addCouponForm');
const newCouponCode = document.getElementById('newCouponCode');
const newCouponPercent = document.getElementById('newCouponPercent');
const newCouponFlat = document.getElementById('newCouponFlat');
const adminCouponsList = document.getElementById('adminCouponsList');

// Admin Courses DOM
const uploadLessonForm = document.getElementById('uploadLessonForm');
const lessonCourseSelect = document.getElementById('lessonCourseSelect');
const lessonTitleInput = document.getElementById('lessonTitleInput');
const lessonDurationInput = document.getElementById('lessonDurationInput');
const lessonAccessSelect = document.getElementById('lessonAccessSelect');
const lessonFileInput = document.getElementById('lessonFileInput');
const lessonYoutubeInput = document.getElementById('lessonYoutubeInput');
const lessonExternalUrlInput = document.getElementById('lessonExternalUrlInput');
const lessonSheetFileInput = document.getElementById('lessonSheetFileInput');
const lessonTabSheetInput = document.getElementById('lessonTabSheetInput');
const uploadLessonBtn = document.getElementById('uploadLessonBtn');
const uploadProgressWrap = document.getElementById('uploadProgressWrap');
const uploadProgressBar = document.getElementById('uploadProgressBar');
const uploadLessonStatus = document.getElementById('uploadLessonStatus');
const createCourseForm = document.getElementById('createCourseForm');
const adminCoursesList = document.getElementById('adminCoursesList');
const generateCodeForm = document.getElementById('generateCodeForm');
const codeCourseSelect = document.getElementById('codeCourseSelect');
const codeStudentInput = document.getElementById('codeStudentInput');
const adminCourseCodesList = document.getElementById('adminCourseCodesList');
const adminCourseEnrollmentsList = document.getElementById('adminCourseEnrollmentsList');

let activeCourseModalData = null;
let activeCourseLessonId = '';

/* ---------- Helpers ---------- */
function thumbUrl(id) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

function watchUrl(video) {
  return video.isShort
    ? `https://www.youtube.com/shorts/${video.id}`
    : `https://www.youtube.com/watch?v=${video.id}`;
}

function extractYouTubeId(input) {
  const trimmed = String(input || '').trim();
  const match = trimmed.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
  if (match) return match[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return trimmed;
}

function sanitizePhone(raw) {
  return (raw || '').replace(/[^\d+]/g, '');
}

/* ---------- Public Rendering ---------- */
const BLOCK_CONTROLS = [
  { key: 'heroPhoto', label: 'Hero Studio Photo', hint: 'Main acoustic + electric guitar image in Hero' },
  { key: 'heroProofBar', label: 'Hero Stats Bar', hint: '1.1K+ Subscribers · 93 Covers · 97.7K+ Views' },
  { key: 'tricityNote', label: 'Tricity Reach Note', hint: 'Mohali / Chandigarh / Studio Guitars callout' },
  { key: 'tabDrawer', label: 'Guitar Tab Snippet Button', hint: 'Show Tab Snippet drawer under video player' },
  { key: 'looperDrawer', label: 'Video Loop / Speed Tool', hint: '0.5x / 0.75x / 1x speed & A-B riff looper' },
  { key: 'tunerDrawer', label: 'Guitar Tuner & Mic Pitch Detector', hint: '6-string reference pegs & mic cents needle' },
  { key: 'metronomeDrawer', label: 'Studio Metronome', hint: 'BPM slider, Tap Tempo & time-signature LEDs' },
  { key: 'fretboardLab', label: 'Fretboard Lab (Chords / Songbook / Sargam)', hint: 'Chords, Desi Songbook & PKK Raga Sargam trainer' },
  { key: 'coursesTrustRow', label: 'Course Trust Strip', hint: 'Free Lesson 1 / Sec 70 / WhatsApp guarantees' },
  { key: 'pathFinder', label: 'Find Your Guitar Path Quiz', hint: 'Interactive 3-goal beginner/advanced finder' },
  { key: 'comboBundle', label: 'All-Access Combo Bundle Card', hint: 'Discounted multi-course bundle offer' },
  { key: 'testimonials', label: 'Student & Parent Testimonials', hint: 'Mohali & Chandigarh learner quote cards' },
  { key: 'buyerGuide', label: 'First-Guitar Buyer Guide', hint: 'Age size & India budget picker inside FAQ' },
  { key: 'faqSection', label: 'Quick Answers FAQ Block', hint: 'Fees, trials & Pracheen Kala Kendra Q&A' },
  { key: 'floatingDock', label: 'Floating Search & Quick-Jump Dock', hint: 'Bottom glass search & quick shortcut bar' },
  { key: 'ambientParticles', label: 'Ambient Stage Sparks / Particles', hint: 'Subtle warm falling sparks canvas background' },
];

function applyThemeAndLayout() {
  let visitorTheme = '';
  try {
    visitorTheme = localStorage.getItem(VISITOR_THEME_KEY) || '';
  } catch {
    visitorTheme = '';
  }
  const activeTheme = visitorTheme || siteState.theme || 'amber-studio';
  rootEl.setAttribute('data-theme', activeTheme);
  rootEl.setAttribute('data-layout', siteState.layout || 'studio-split');

  [publicThemeSwitch, mobileThemeSwitch].forEach((container) => {
    if (!container) return;
    container.querySelectorAll('[data-public-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-public-theme') === activeTheme);
    });
  });

  const aiDesign = siteState.aiDesign || {};
  rootEl.setAttribute('data-font-pairing', aiDesign.fontPairing || 'editorial-serif');

  const managedVars = [
    '--bg',
    '--bg-tint',
    '--surface',
    '--text',
    '--text-muted',
    '--accent',
    '--accent-hover',
    '--btn-on-accent',
    '--tab-color',
    '--radius',
  ];
  managedVars.forEach((varName) => rootEl.style.removeProperty(varName));

  if (!visitorTheme && aiDesign.enabled && aiDesign.customVars) {
    Object.entries(aiDesign.customVars).forEach(([varName, val]) => {
      if (managedVars.includes(varName) && typeof val === 'string') {
        rootEl.style.setProperty(varName, val);
      }
    });
  }

  // Dynamic section ordering based on layout overrides or user order
  let order = [...(siteState.sectionOrder || ['listen', 'courses', 'classes', 'contact'])];
  if (!order.includes('courses')) order.splice(1, 0, 'courses');
  if (siteState.layout === 'teacher-first') {
    order = ['classes', 'courses', 'listen', 'contact'];
  } else if (siteState.layout === 'booking-forward') {
    order = ['contact', 'courses', 'listen', 'classes'];
  }

  const hidden = new Set(siteState.hiddenSections || []);
  order.forEach((key) => {
    const el = sectionsMount.querySelector(`[data-section="${key}"]`);
    if (el) {
      el.hidden = hidden.has(key);
      sectionsMount.appendChild(el);
    }
  });

  // Deletable / toggleable blocks
  const deleted = siteState.deletedBlocks || {};
  const heroProofBarEl = document.getElementById('heroProofBar');
  const coursesTrustRowEl = document.getElementById('coursesTrustRow');
  const pathFinderEl = document.getElementById('pathFinder');
  const testimonialsBlockEl = document.getElementById('testimonialsBlock');
  const buyerGuideCardEl = document.getElementById('buyerGuideCard');
  const faqEl = document.getElementById('faq');
  const particlesEl = document.getElementById('studioParticles');
  const dockEl = document.getElementById('studioDock');

  heroVisual.hidden = Boolean(deleted.heroPhoto);
  if (heroProofBarEl) heroProofBarEl.hidden = Boolean(deleted.heroProofBar);
  heroTricityNote.hidden = Boolean(deleted.tricityNote);
  toggleTabBtn.hidden = Boolean(deleted.tabDrawer);
  if (deleted.tabDrawer) tabDrawer.hidden = true;
  const looperBtnEl = document.getElementById('toggleLooperBtn');
  const looperBoxEl = document.getElementById('looperDrawer');
  if (looperBtnEl) looperBtnEl.hidden = Boolean(deleted.looperDrawer);
  if (deleted.looperDrawer && looperBoxEl) looperBoxEl.hidden = true;
  if (toggleTunerBtn) toggleTunerBtn.hidden = Boolean(deleted.tunerDrawer);
  if (deleted.tunerDrawer && tunerDrawer) {
    tunerDrawer.hidden = true;
    if (typeof stopTunerLoop === 'function') stopTunerLoop();
    if (typeof stopMicTuner === 'function') stopMicTuner();
  }
  const metroBtnEl = document.getElementById('toggleMetronomeBtn');
  const metroBoxEl = document.getElementById('metronomeDrawer');
  if (metroBtnEl) metroBtnEl.hidden = Boolean(deleted.metronomeDrawer);
  if (deleted.metronomeDrawer && metroBoxEl) {
    metroBoxEl.hidden = true;
    if (typeof stopMetronome === 'function') stopMetronome();
  }
  if (toggleChordBtn) toggleChordBtn.hidden = Boolean(deleted.fretboardLab);
  if (deleted.fretboardLab && chordDrawer) chordDrawer.hidden = true;
  if (coursesTrustRowEl) coursesTrustRowEl.hidden = Boolean(deleted.coursesTrustRow);
  if (pathFinderEl) pathFinderEl.hidden = Boolean(deleted.pathFinder);
  if (testimonialsBlockEl) testimonialsBlockEl.hidden = Boolean(deleted.testimonials);
  if (buyerGuideCardEl) buyerGuideCardEl.hidden = Boolean(deleted.buyerGuide);
  if (faqEl) faqEl.hidden = Boolean(deleted.faqSection);
  if (particlesEl) particlesEl.hidden = Boolean(deleted.ambientParticles);
  if (dockEl && window.location.hash !== '#admin') {
    dockEl.hidden = Boolean(deleted.floatingDock);
  }
}

function applyCopyAndLanguage() {
  const p = siteState.profile || FALLBACK_SITE.profile;
  const isPa = activeLang === 'pa';

  navListen.textContent = isPa ? PA_COPY.navListen : 'Listen';
  if (navCourses) navCourses.textContent = isPa ? 'ਕੋਰਸ' : 'Courses';
  navClasses.textContent = isPa ? PA_COPY.navClasses : 'Classes';
  navContact.textContent = isPa ? PA_COPY.navContact : 'Book Call';
  langToggleBtn.textContent = isPa ? 'EN' : 'ਪੰਜਾਬੀ';
  mobileLangBtn.textContent = isPa ? 'Switch to English' : 'Switch to ਪੰਜਾਬੀ';

  heroEyebrow.textContent = isPa ? PA_COPY.eyebrow : p.eyebrow;
  heroHeadline.textContent = isPa ? PA_COPY.headline : p.headline;
  heroLead.textContent = isPa ? PA_COPY.lead : p.lead;
  heroTricityNote.textContent = isPa ? PA_COPY.tricityNote : p.tricityNote;
  const heroPrimaryText = heroPrimaryCta?.querySelector('.btn-label');
  const heroSecondaryText = heroSecondaryCta?.querySelector('.btn-label');
  if (heroPrimaryText) heroPrimaryText.textContent = isPa ? PA_COPY.ctaPrimary : 'Book a Trial Class';
  else heroPrimaryCta.textContent = isPa ? PA_COPY.ctaPrimary : 'Book a Trial Class';
  if (heroSecondaryText) heroSecondaryText.textContent = isPa ? PA_COPY.ctaSecondary : 'Watch Covers';
  else heroSecondaryCta.textContent = isPa ? PA_COPY.ctaSecondary : 'Watch Covers';

  listenHeading.textContent = isPa ? PA_COPY.listenHeading : 'Selected Performances';
  const coursesHeadEl = document.getElementById('coursesHeading');
  if (coursesHeadEl) coursesHeadEl.textContent = isPa ? PA_COPY.coursesHeading : 'Structured Guitar Courses';
  const coursesSubEl = document.getElementById('coursesSub');
  if (coursesSubEl) coursesSubEl.textContent = isPa ? PA_COPY.coursesSub : 'Self-paced beginner and advanced video lessons recorded by Davinder: watch Lesson 1 free, then unlock the full course.';
  const trust1Label = document.querySelector('#trustItem1 .trust-label');
  const trust2Label = document.querySelector('#trustItem2 .trust-label');
  const trust3Label = document.querySelector('#trustItem3 .trust-label');
  if (trust1Label) trust1Label.textContent = isPa ? PA_COPY.trust1 : 'Free Lesson 1 Preview';
  if (trust2Label) trust2Label.textContent = isPa ? PA_COPY.trust2 : 'Includes Free Sec 70 / Zoom Check-In Class';
  if (trust3Label) trust3Label.textContent = isPa ? PA_COPY.trust3 : 'Practice Tabs & Direct WhatsApp Support';
  const pathSubEl = document.getElementById('pathSub');
  const pathTitleEl = document.getElementById('pathTitle');
  const faqHeadEl = document.getElementById('faqHeading');
  const buyerSumEl = document.getElementById('buyerGuideSummary');
  const contactSubEl = document.getElementById('contactSub');
  if (pathSubEl) pathSubEl.textContent = isPa ? PA_COPY.pathSub : 'Not sure where to start?';
  if (pathTitleEl) pathTitleEl.textContent = isPa ? PA_COPY.pathTitle : 'Find Your Guitar Path';
  const paPathMap = {
    beginner: ['Starting from Zero', 'ਬਿਲਕੁਲ ਸ਼ੁਰੂ ਤੋਂ'],
    fingerstyle: ['Bollywood & Fingerstyle', 'ਬਾਲੀਵੁੱਡ ਤੇ ਫਿੰਗਰਸਟਾਈਲ'],
    advanced: ['Rock Solos & Grade Exams', 'ਰਾਕ ਸੋਲੋ ਤੇ ਗ੍ਰੇਡ ਇਮਤਿਹਾਨ'],
  };
  document.querySelectorAll('#pathPills [data-path]').forEach((b) => {
    const pair = paPathMap[b.getAttribute('data-path')];
    if (pair) b.textContent = isPa ? pair[1] : pair[0];
  });
  const bAgeLbl = document.getElementById('buyerAgeLabel');
  const bBudLbl = document.getElementById('buyerBudgetLabel');
  if (bAgeLbl) bAgeLbl.textContent = isPa ? 'ਵਿਦਿਆਰਥੀ ਦੀ ਉਮਰ / ਸਾਈਜ਼' : 'Student Age / Size';
  if (bBudLbl) bBudLbl.textContent = isPa ? 'ਬਜਟ ਰੇਂਜ (ਭਾਰਤ)' : 'Budget Range (India)';
  const paAgeMap = { kids: ['Ages 6-11 (36"-38")', 'ਉਮਰ 6-11 (36"-38")'], adult: ['Teens & Adults (39"-41")', 'ਨੌਜਵਾਨ ਤੇ ਬਾਲਗ (39"-41")'] };
  document.querySelectorAll('#buyerAgePills [data-buyer-age]').forEach((b) => {
    const pair = paAgeMap[b.getAttribute('data-buyer-age')];
    if (pair) b.textContent = isPa ? pair[1] : pair[0];
  });
  if (faqHeadEl) faqHeadEl.textContent = isPa ? PA_COPY.faqHeading : 'Quick Answers: Fees, Trials & First Guitar Guide';
  if (buyerSumEl) buyerSumEl.textContent = isPa ? PA_COPY.buyerGuideSummary : 'Buying Your First Guitar? Check Age Size & Honest Budget Guide';
  if (contactSubEl) contactSubEl.textContent = isPa ? PA_COPY.contactSub : 'Pick an open time slot from Davinder’s schedule for a quick intro call, a Sector 70 Mohali house class trial, or private 1-on-1 tuition.';
  [1, 2, 3, 4].forEach((n) => {
    const qEl = document.getElementById(`faqQ${n}`);
    const aEl = document.getElementById(`faqA${n}`);
    if (qEl && qEl.dataset.en === undefined) qEl.dataset.en = qEl.textContent;
    if (aEl && aEl.dataset.en === undefined) aEl.dataset.en = aEl.textContent;
    if (qEl) qEl.textContent = isPa ? PA_COPY[`faqQ${n}`] : qEl.dataset.en;
    if (aEl) aEl.textContent = isPa ? PA_COPY[`faqA${n}`] : aEl.dataset.en;
  });
  classesHeading.textContent = isPa ? PA_COPY.classesHeading : 'Experience & Classes';
  contactHeading.textContent = isPa ? PA_COPY.contactHeading : 'Book a Call or Trial Class';
  if (confirmBookingBtn) confirmBookingBtn.textContent = isPa ? PA_COPY.confirmBtn : 'Confirm Slot';
  contactLocationDd.textContent = p.locationText || FALLBACK_SITE.profile.locationText;
  if (typeof renderPathResult === 'function') renderPathResult();
  if (typeof renderBuyerGuide === 'function') renderBuyerGuide();
}

function loadVideo(id, autoplay = false) {
  const videos = siteState.videos || [];
  const video = videos.find((v) => v.id === id) || videos[0];
  if (!video) {
    videoFrame.innerHTML = '<div class="slot-empty">No videos added yet.</div>';
    currentTitle.textContent = 'No video selected';
    currentMeta.textContent = '';
    return;
  }

  activeId = video.id;
  if (typeof resetLooperState === 'function') resetLooperState();
  currentTitle.textContent = video.title;
  currentMeta.textContent = `${(video.categories || []).join(' · ')} · ${video.duration || ''}`;
  youtubeOutLink.href = watchUrl(video);
  tabInfo.textContent = video.tuning || 'Standard (E A D G B E)';
  tabCode.textContent = video.tab || '// No tab snippet saved for this cover yet.';

  if (autoplay) {
    videoFrame.innerHTML = `
      <iframe
        id="ytStageIframe"
        src="https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&enablejsapi=1"
        title="${video.title.replace(/"/g, '&quot;')}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>
    `;
    if (typeof attachYtPlayer === 'function') attachYtPlayer();
  } else {
    videoFrame.innerHTML = `
      <button type="button" class="poster-btn" id="posterBtn" aria-label="Play ${video.title.replace(/"/g, '&quot;')}">
        <img src="${thumbUrl(video.id)}" alt="${video.title.replace(/"/g, '&quot;')}" />
        <span class="poster-play" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </span>
      </button>
    `;
    document.getElementById('posterBtn').addEventListener('click', () => loadVideo(video.id, true));
  }
  renderPlaylist();
}

function renderPlaylist() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = (siteState.videos || []).filter((v) => {
    const matchCat = activeFilter === 'all' || (v.categories || []).includes(activeFilter);
    const matchSearch = !q || v.title.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const isPaginatedLayout = siteState.layout === 'editorial-grid';
  const itemsToShow = isPaginatedLayout ? filtered.slice(0, visibleVideoLimit) : filtered;

  if (itemsToShow.length === 0) {
    playlist.innerHTML = '<div class="slot-empty">No covers match this filter.</div>';
    playlistMoreWrap.hidden = true;
    return;
  }

  playlist.innerHTML = itemsToShow
    .map((video) => {
      const isActive = video.id === activeId;
      const active = isActive ? ' is-active' : '';
      const eq = isActive
        ? '<span class="eq-bars" aria-hidden="true"><span></span><span></span><span></span></span>'
        : '';
      return `
        <button type="button" class="track-row${active}" data-id="${escHtml(video.id)}">
          <img src="${escHtml(thumbUrl(video.id))}" alt="" class="track-thumb" loading="lazy" />
          <span class="track-info">
            <span class="track-title-wrap">${eq}<span class="track-title">${escHtml(video.title)}</span></span>
            <span class="track-meta">${escHtml((video.categories || []).join(' · '))} · ${escHtml(video.duration || '')}</span>
          </span>
        </button>
      `;
    })
    .join('');

  playlist.querySelectorAll('.track-row').forEach((row) => {
    row.addEventListener('click', () => loadVideo(row.getAttribute('data-id'), true));
  });

  playlistMoreWrap.hidden = !(isPaginatedLayout && filtered.length > visibleVideoLimit);
}

function renderClasses() {
  const items = siteState.classes || [];
  classesList.innerHTML = items
    .map(
      (item) => `
      <article class="exp-item">
        <div class="exp-head">
          <h3>${escHtml(item.title)}</h3>
          <span class="exp-meta">${escHtml(item.meta)}</span>
        </div>
        <p class="exp-role">${escHtml(item.role)}</p>
        <p class="exp-desc">${escHtml(item.desc)}</p>
      </article>
    `
    )
    .join('');
  observeReveals();
}

/* ---------- IST Availability & Slot Engine ---------- */
function getISTParts(dateObj) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const map = {};
  fmt.formatToParts(dateObj).forEach((p) => {
    map[p.type] = p.value;
  });
  const hour = Number(map.hour === '24' ? 0 : map.hour);
  const minute = Number(map.minute);
  const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    dayOfWeek: dayMap[map.weekday],
    hour,
    minute,
    totalMinutes: hour * 60 + minute,
    isoDate: `${map.year}-${map.month}-${map.day}`,
  };
}

function parseMinutes(hhmm) {
  const [h, m] = String(hhmm || '17:00').split(':').map(Number);
  return h * 60 + m;
}

function format12Hour(totalMinutes) {
  const h24 = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

function buildUpcomingDays() {
  const now = new Date();
  const istNow = getISTParts(now);
  const step = siteState.slotStepMinutes || 30;
  const days = [];

  for (let offset = 0; offset < 7; offset += 1) {
    const target = new Date(now.getTime() + offset * 86400000);
    const parts = getISTParts(target);
    const windowCfg = (siteState.weeklyHours || {})[parts.dayOfWeek];
    const slots = [];

    if (windowCfg && windowCfg.enabled) {
      const startMin = parseMinutes(windowCfg.start);
      const endMin = parseMinutes(windowCfg.end);
      for (let m = startMin; m + step <= endMin; m += step) {
        if (offset === 0 && m <= istNow.totalMinutes + 15) continue;
        slots.push({
          minutes: m,
          label: format12Hour(m),
          hhmm: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`,
        });
      }
    }

    const monthName = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      month: 'short',
    }).format(target);
    const fullLabel = `${DAY_NAMES[parts.dayOfWeek]}, ${parts.day} ${monthName} ${parts.year}`;
    const reserved = new Set(
      (siteState.reservedSlots || [])
        .filter((r) => r.dayLabel === fullLabel)
        .map((r) => r.slotLabel)
    );
    const openSlots = slots.filter((s) => !reserved.has(s.label));

    days.push({
      offset,
      dayOfWeek: parts.dayOfWeek,
      shortDay: offset === 0 ? 'Today' : DAY_SHORT[parts.dayOfWeek],
      fullLabel,
      parts,
      slots: openSlots,
    });
  }

  upcomingDays = days;
  const firstOpen = upcomingDays.findIndex((d) => d.slots.length > 0);
  selectedDayIndex = firstOpen !== -1 ? firstOpen : 0;
  const activeDay = upcomingDays[selectedDayIndex];
  selectedSlotTime = activeDay && activeDay.slots[0] ? activeDay.slots[0].hhmm : '';
}

function updateLiveCallStatus() {
  const istNow = getISTParts(new Date());
  const todayWindow = (siteState.weeklyHours || {})[istNow.dayOfWeek];
  let isOpenNow = false;

  if (todayWindow && todayWindow.enabled) {
    const startMin = parseMinutes(todayWindow.start);
    const endMin = parseMinutes(todayWindow.end);
    if (istNow.totalMinutes >= startMin && istNow.totalMinutes < endMin) {
      isOpenNow = true;
      liveStatus.classList.add('is-open');
      liveStatusText.textContent = `Call hours today: ${format12Hour(startMin)} – ${format12Hour(endMin)} IST (Open now)`;
    }
  }

  if (!isOpenNow) {
    liveStatus.classList.remove('is-open');
    const nextDay = upcomingDays.find((d) => d.slots.length > 0);
    liveStatusText.textContent = nextDay
      ? `Next call hours: ${nextDay.shortDay} from ${nextDay.slots[0].label} IST`
      : 'No active call hours configured';
  }

  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  tzDisplay.textContent =
    localTz && localTz !== 'Asia/Kolkata'
      ? `India Standard Time (IST) · Your browser: ${localTz}`
      : 'India Standard Time (IST / Asia/Kolkata)';

  const cleanPhone = sanitizePhone(siteState.profile?.phone);
  const isPa = activeLang === 'pa';
  if (cleanPhone.length >= 10) {
    callNowBtn.href = `tel:${cleanPhone}`;
    callNowBtn.textContent = isPa ? 'ਦਵਿੰਦਰ ਨੂੰ ਕਾਲ ਕਰੋ' : 'Call Davinder Now';
    const waDigits = cleanPhone.replace(/^\+/, '');
    const waGreeting = isPa
      ? 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਦਵਿੰਦਰ ਸਰ, ਮੈਂ Future Guitarist ਵੈੱਬਸਾਈਟ ਤੋਂ ਗਿਟਾਰ ਕਲਾਸਾਂ/ਫੀਸ ਬਾਰੇ ਪੁੱਛਣਾ ਚਾਹੁੰਦਾ ਹਾਂ।'
      : 'Sat Sri Akal / Hi Davinder Sir, I visited Future Guitarist and would like to ask about Sector 70 / Online guitar classes.';
    whatsappBtn.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(waGreeting)}`;
    whatsappBtn.textContent = isPa ? PA_COPY.whatsappFallback : 'WhatsApp Inquiry ↗';
  } else {
    callNowBtn.href = '#schedulerCard';
    callNowBtn.textContent = isPa ? 'ਕਾਲ ਸਲਾਟ ਬੁੱਕ ਕਰੋ →' : 'Reserve a Call Slot →';
    whatsappBtn.href = siteState.profile?.youtubeUrl || 'https://www.youtube.com/@Futureguitarist';
    whatsappBtn.textContent = 'YouTube @Futureguitarist ↗';
  }
}

function renderDayStrip() {
  dayStrip.innerHTML = upcomingDays
    .map((day, idx) => {
      const disabled = day.slots.length === 0 ? 'disabled' : '';
      const active = idx === selectedDayIndex ? ' active' : '';
      return `
        <button type="button" class="day-pill${active}" data-day-idx="${idx}" ${disabled}>
          <span>${day.shortDay}</span>
          <span>${day.parts.day}</span>
        </button>
      `;
    })
    .join('');

  dayStrip.querySelectorAll('.day-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDayIndex = Number(btn.getAttribute('data-day-idx'));
      const day = upcomingDays[selectedDayIndex];
      selectedSlotTime = day.slots[0] ? day.slots[0].hhmm : '';
      renderDayStrip();
      renderSlotGrid();
    });
  });
}

function renderSlotGrid() {
  const day = upcomingDays[selectedDayIndex];
  if (!day || day.slots.length === 0) {
    const cleanPhone = sanitizePhone(siteState.profile?.phone).replace(/^\+/, '');
    const waHref =
      cleanPhone.length >= 10
        ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent('Hi Davinder Sir, I would like to book a guitar trial class.')}`
        : escHtml(siteState.profile?.youtubeUrl || 'https://www.youtube.com/@Futureguitarist');
    const waLabel = activeLang === 'pa' ? PA_COPY.whatsappFallback : 'Message Davinder on WhatsApp ↗';
    slotGrid.innerHTML = `<div class="slot-empty">No open slots on this day. <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="link-btn">${escHtml(waLabel)}</a></div>`;
    return;
  }

  slotGrid.innerHTML = day.slots
    .map((slot) => {
      const active = slot.hhmm === selectedSlotTime ? ' active' : '';
      return `<button type="button" class="slot-pill${active}" data-slot="${slot.hhmm}">${slot.label}</button>`;
    })
    .join('');

  slotGrid.querySelectorAll('.slot-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSlotTime = btn.getAttribute('data-slot');
      renderSlotGrid();
    });
  });
}

function formatUTCStamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function getBookingTimestamps(dayParts, hhmm, durationMin) {
  const [hh, mm] = hhmm.split(':').map(Number);
  const startUtcMs = Date.UTC(dayParts.year, dayParts.month - 1, dayParts.day, hh, mm) - 330 * 60000;
  return {
    start: new Date(startUtcMs),
    end: new Date(startUtcMs + durationMin * 60000),
  };
}

function renderPublicSite() {
  applyThemeAndLayout();
  applyCopyAndLanguage();
  renderCourses();
  renderClasses();
  loadVideo(activeId || siteState.videos?.[0]?.id, false);
  buildUpcomingDays();
  renderDayStrip();
  renderSlotGrid();
  updateLiveCallStatus();
}

const COURSE_PROGRESS_KEY = 'fgCourseProgress';

function getCourseProgressMap() {
  try {
    return JSON.parse(localStorage.getItem(COURSE_PROGRESS_KEY) || '{}');
  } catch {
    return {};
  }
}

function getCourseCompletedSet(courseId) {
  const map = getCourseProgressMap();
  return new Set(Array.isArray(map[courseId]) ? map[courseId] : []);
}

function setLessonCompleted(courseId, lessonId, completed) {
  try {
    const map = getCourseProgressMap();
    const set = new Set(Array.isArray(map[courseId]) ? map[courseId] : []);
    if (completed) set.add(lessonId);
    else set.delete(lessonId);
    map[courseId] = [...set];
    localStorage.setItem(COURSE_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function downloadCsvFile(filename, headers, rows) {
  const escapeCell = (val) => {
    const s = String(val ?? '').replace(/\r?\n/g, ' ');
    return `"${s.replace(/"/g, '""')}"`;
  };
  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ---------- Courses & Paid Video Modal ---------- */
function getCourseTokens() {
  try {
    return JSON.parse(localStorage.getItem(COURSE_TOKENS_KEY) || '{}');
  } catch {
    return {};
  }
}

function getOrCreateDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = (crypto.randomUUID && crypto.randomUUID()) || `dev-${Date.now()}-${Math.random().toString(16).slice(2)}`;
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return 'dev-session';
  }
}

function saveCourseToken(courseId, token) {
  try {
    const tokens = getCourseTokens();
    tokens[courseId] = token;
    localStorage.setItem(COURSE_TOKENS_KEY, JSON.stringify(tokens));
  } catch {
    // ignore storage errors
  }
}

function formatPriceInr(priceInr) {
  const num = Number(priceInr || 0);
  return num <= 0 ? 'Free' : `₹${num.toLocaleString('en-IN')}`;
}

function renderCourses() {
  if (!coursesGrid) return;
  const courses = siteState.courses || [];
  const tokens = getCourseTokens();

  if (courses.length === 0) {
    coursesGrid.innerHTML = '<div class="slot-empty">No courses published yet. Add one in Studio Admin.</div>';
    return;
  }

  const cardsHtml = courses
    .map((course) => {
      const lessons = course.lessons || [];
      const isFree = Number(course.priceInr || 0) <= 0;
      const hasToken = Boolean(tokens[course.id]);
      const priceLabel = hasToken && !isFree ? 'Unlocked' : formatPriceInr(course.priceInr);
      const previewItems = lessons
        .slice(0, 4)
        .map((lesson) => {
          const isFreeLesson = isFree || hasToken || Boolean(lesson.isFreePreview);
          const lockIcon = isFreeLesson
            ? '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><polygon points="10,8.5 16,12 10,15.5" fill="currentColor"/></svg>'
            : '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
          return `
            <li>
              <span>${lesson.title}</span>
              <span class="lesson-state-label${isFreeLesson ? ' is-free' : ''}">
                ${lockIcon}${isFreeLesson ? (hasToken && !isFree ? 'Unlocked' : 'Free Preview') : 'Paid'}
              </span>
            </li>
          `;
        })
        .join('');

      const freeCount = lessons.filter((l) => l.isFreePreview).length;
      const bonusLabel = isFree
        ? `${freeCount} free`
        : Number(course.priceInr || 0) >= 1500
          ? '+ 2 Free Sec 70 / Zoom Classes'
          : '+ 1 Free Sec 70 / Zoom Class';

      const completedSet = getCourseCompletedSet(course.id);
      const completedCount = lessons.filter((l) => completedSet.has(l.id)).length;
      const pctDone = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

      return `
        <article class="course-card">
          <div class="course-card-top">
            <span class="course-level">${course.level || 'Course'} &middot; ${lessons.length} lessons${completedCount > 0 ? ` &middot; ${pctDone}% done` : ''}</span>
            <span class="course-price">${priceLabel}</span>
          </div>
          <h3>${course.title}</h3>
          <p class="course-summary">${course.summary || ''}</p>
          <ul class="course-preview-list">${previewItems}</ul>
          <div class="course-card-foot">
            <button type="button" class="btn btn-primary btn-sm" data-open-course="${course.id}">
              ${hasToken || isFree ? 'Watch Course' : 'Preview & Unlock'}
            </button>
            <span class="caption-meta">${bonusLabel}</span>
          </div>
        </article>
      `;
    })
    .join('');

  const bundle = siteState.bundleOffer;
  const paidCourses = courses.filter((c) => Number(c.priceInr || 0) > 0);
  const allPaidUnlocked = paidCourses.length > 0 && paidCourses.every((c) => Boolean(tokens[c.id]));
  const hideBundle = Boolean(siteState.deletedBlocks?.comboBundle);
  const bundleHtml =
    bundle && !allPaidUnlocked && !hideBundle
      ? `
        <article class="course-card course-card-bundle">
          <div class="course-card-top">
            <span class="course-level">All-Access Combo &middot; ${bundle.courseCount} Courses</span>
            <span class="course-price"><s class="compare-price">${formatPriceInr(bundle.compareAtInr)}</s> ${formatPriceInr(bundle.priceInr)}</span>
          </div>
          <h3>${escHtml(bundle.title)}</h3>
          <p class="course-summary">${escHtml(bundle.summary)}</p>
          <div class="course-card-foot">
            <button type="button" class="btn btn-primary btn-sm" data-open-course="combo-all">
              Unlock Bundle (${formatPriceInr(bundle.priceInr)})
            </button>
            <span class="caption-meta">+ 2 Free Sec 70 / Zoom Classes</span>
          </div>
        </article>
      `
      : '';

  coursesGrid.innerHTML = cardsHtml + bundleHtml;

  coursesGrid.querySelectorAll('[data-open-course]').forEach((btn) => {
    btn.addEventListener('click', () => openCourseModal(btn.getAttribute('data-open-course')));
  });
  coursesGrid.querySelectorAll('.course-card').forEach((card) => {
    card.addEventListener('pointermove', (ev) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${Math.round(ev.clientX - rect.left)}px`);
      card.style.setProperty('--my', `${Math.round(ev.clientY - rect.top)}px`);
    });
  });
  observeReveals();
}

async function openCourseModal(courseId) {
  if (courseId === 'combo-all' && siteState.bundleOffer) {
    const b = siteState.bundleOffer;
    const bundleCourse = {
      ...b,
      lessons: [
        {
          id: 'combo-preview',
          title: `Complete Access: All ${b.courseCount} Courses`,
          duration: 'Full Library',
          isFreePreview: false,
          locked: true,
        },
      ],
    };
    activeCourseModalData = { course: bundleCourse, unlocked: false, token: '', studentLabel: '', coupon: null };
    activeCourseLessonId = 'combo-preview';
    redeemStatus.textContent = '';
    enrollStatus.textContent = '';
    if (enrollCouponInput) enrollCouponInput.value = '';
    if (couponStatus) couponStatus.textContent = '';
    renderCourseModal();
    courseModal.hidden = false;
    document.body.style.overflow = 'hidden';
    return;
  }

  let course = (siteState.courses || []).find((c) => c.id === courseId);
  if (!course) return;

  const tokens = getCourseTokens();
  const token = tokens[courseId] || '';
  let unlocked = Number(course.priceInr || 0) <= 0;
  let studentLabel = '';

  if (serverOnline && token) {
    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(courseId)}`, {
        headers: { 'X-Course-Token': token },
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        course = data.course;
        unlocked = Boolean(data.unlocked);
        studentLabel = data.studentLabel || '';
        if (!unlocked) {
          try {
            const nextTokens = getCourseTokens();
            delete nextTokens[courseId];
            localStorage.setItem(COURSE_TOKENS_KEY, JSON.stringify(nextTokens));
          } catch {
            // ignore
          }
          renderCourses();
        }
      }
    } catch {
      // keep redacted course
    }
  }

  activeCourseModalData = { course, unlocked, token, studentLabel, coupon: null };
  activeCourseLessonId = course.lessons?.[0]?.id || '';
  redeemStatus.textContent = '';
  enrollStatus.textContent = '';
  if (enrollCouponInput) enrollCouponInput.value = '';
  if (couponStatus) couponStatus.textContent = '';
  renderCourseModal();

  courseModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeCourseModal() {
  courseModal.hidden = true;
  courseVideoMount.innerHTML = '';
  document.body.style.overflow = '';
}

function renderCourseModal() {
  if (!activeCourseModalData) return;
  const { course, unlocked, token, studentLabel } = activeCourseModalData;
  const lessons = course.lessons || [];
  const lesson = lessons.find((l) => l.id === activeCourseLessonId) || lessons[0];

  courseModalMeta.textContent = `${course.level} · ${lessons.length} lessons · ${formatPriceInr(course.priceInr)}`;
  courseModalTitle.textContent = course.title;
  courseAccessBadge.textContent = unlocked ? 'Full Access' : 'Preview Mode';

  const completedSet = getCourseCompletedSet(course.id);
  const completedCount = lessons.filter((l) => completedSet.has(l.id)).length;
  const pctDone = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;
  if (courseProgressText) courseProgressText.textContent = `${completedCount} of ${lessons.length} completed (${pctDone}%)`;
  if (courseProgressFill) courseProgressFill.style.width = `${pctDone}%`;

  if (course.paymentLink) {
    coursePayLinkBtn.href = course.paymentLink;
    coursePayLinkBtn.hidden = false;
  } else {
    coursePayLinkBtn.hidden = true;
  }

  const activePriceInr = activeCourseModalData.coupon?.finalPriceInr ?? Number(course.priceInr || 0);
  const upiId = (siteState.profile?.upiId || '').trim();
  if (upiId && activePriceInr > 0) {
    const upiParams = new URLSearchParams({
      pa: upiId,
      pn: 'Davinder Singh',
      am: String(Number(activePriceInr)),
      cu: 'INR',
      tn: `${course.title} (Future Guitarist)`,
    });
    upiPayLinkBtn.href = `upi://pay?${upiParams.toString()}`;
    upiPayLinkBtn.hidden = false;
  } else {
    upiPayLinkBtn.hidden = true;
  }

  if (siteState.razorpayEnabled && activePriceInr > 0) {
    razorpayBuyBtn.hidden = false;
    razorpayBuyBtn.textContent = `Pay ${formatPriceInr(activePriceInr)} Instantly`;
  } else {
    razorpayBuyBtn.hidden = true;
  }

  enrollStepLabel.textContent = activeCourseModalData.coupon
    ? `Enroll & Pay (${formatPriceInr(activePriceInr)} · ${activeCourseModalData.coupon.code})`
    : `Enroll & Pay (${formatPriceInr(activePriceInr)})`;
  paywallHeading.textContent = `Unlock "${course.title}"`;
  paywallDesc.textContent = `Full course access for ${formatPriceInr(activePriceInr)}. Pay via UPI / Razorpay or enter an access code from Davinder.`;

  if (!lesson) {
    courseVideoMount.innerHTML = '<div class="slot-empty">No lessons uploaded to this course yet.</div>';
    courseLessonTitle.textContent = 'Coming Soon';
    courseLessonMeta.textContent = '';
    coursePaywall.hidden = true;
  } else {
    activeCourseLessonId = lesson.id;
    courseLessonTitle.textContent = lesson.title;
    courseLessonMeta.textContent = `${lesson.duration || ''} · ${lesson.isFreePreview ? 'Free Preview' : unlocked ? 'Unlocked' : 'Paid Lesson'}`;

    const isLocked = lesson.locked && !unlocked;
    const hasAccessToLesson = !isLocked;
    if (markLessonDoneBtn) {
      markLessonDoneBtn.hidden = !hasAccessToLesson;
      const isDone = completedSet.has(lesson.id);
      markLessonDoneBtn.textContent = isDone ? 'Completed' : 'Mark Completed';
      markLessonDoneBtn.classList.toggle('active', isDone);
    }
    if (lessonSheetBox) {
      const sheetText = String(lesson.tabSheet || '').trim();
      const hasSheetFile = Boolean(lesson.sheetFile);
      if (hasAccessToLesson && (sheetText || hasSheetFile)) {
        lessonSheetBox.hidden = false;
        if (lessonSheetPre) {
          lessonSheetPre.hidden = !sheetText;
          lessonSheetPre.textContent = sheetText;
        }
        if (lessonSheetDownload) {
          if (hasSheetFile) {
            lessonSheetDownload.hidden = false;
            lessonSheetDownload.href = `/api/courses/sheet/${encodeURIComponent(course.id)}/${encodeURIComponent(lesson.id)}?token=${encodeURIComponent(token || '')}`;
          } else {
            lessonSheetDownload.hidden = true;
          }
        }
      } else {
        lessonSheetBox.hidden = true;
      }
    }

    if (isLocked) {
      courseVideoMount.innerHTML = `
        <div class="locked-frame">
          <h4>Lesson Locked</h4>
          <p>This lesson is part of ${escHtml(course.title)} (${formatPriceInr(course.priceInr)}). Enter your access code or request enrollment below.</p>
        </div>
      `;
      coursePaywall.hidden = false;
    } else {
      coursePaywall.hidden = true;
      const watermarkHtml =
        unlocked && studentLabel
          ? `<div class="video-watermark" aria-hidden="true">${escHtml(studentLabel)} · Future Guitarist</div>`
          : '';
      if (lesson.sourceType === 'upload' && lesson.videoFile) {
        const streamSrc = `/api/courses/stream/${encodeURIComponent(course.id)}/${encodeURIComponent(lesson.id)}?token=${encodeURIComponent(token || '')}`;
        courseVideoMount.innerHTML = `
          <video
            id="activeCourseVideoEl"
            controls
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            oncontextmenu="return false;"
            playsinline
            preload="metadata"
            src="${streamSrc}"
          ></video>
          ${watermarkHtml}
        `;
      } else if ((lesson.sourceType === 'hls' || lesson.sourceType === 'url') && lesson.videoUrl) {
        courseVideoMount.innerHTML = `
          <video
            id="activeCourseVideoEl"
            controls
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            oncontextmenu="return false;"
            playsinline
            preload="metadata"
            src="${escHtml(lesson.videoUrl)}"
          ></video>
          ${watermarkHtml}
        `;
      } else if (lesson.youtubeId) {
        courseVideoMount.innerHTML = `
          <iframe
            src="https://www.youtube-nocookie.com/embed/${escHtml(lesson.youtubeId)}?rel=0"
            title="${escHtml(lesson.title)}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
          ${watermarkHtml}
        `;
      } else {
        courseVideoMount.innerHTML = '<div class="slot-empty">Lesson video missing.</div>';
      }
      const videoEl = document.getElementById('activeCourseVideoEl');
      if (videoEl) {
        videoEl.addEventListener('ended', () => {
          setLessonCompleted(course.id, lesson.id, true);
          renderCourseModal();
          renderCourses();
        });
      }
    }
  }

  courseCurriculumList.innerHTML = lessons
    .map((item) => {
      const isActive = item.id === activeCourseLessonId ? ' is-active' : '';
      const isDone = completedSet.has(item.id);
      const statusTxt = item.isFreePreview
        ? 'Free'
        : unlocked || !item.locked
          ? 'Unlocked'
          : 'Locked';
      return `
        <button type="button" class="lesson-row${isActive}${isDone ? ' is-done' : ''}" data-lesson-id="${escHtml(item.id)}">
          <span>
            <span class="lesson-row-title">${isDone ? '[Done] ' : ''}${escHtml(item.title)}</span>
            <span class="lesson-row-meta">${escHtml(item.duration || '')} · ${statusTxt}${item.sheetFile || item.tabSheet ? ' · Tab/Sheet' : ''}</span>
          </span>
        </button>
      `;
    })
    .join('');

  courseCurriculumList.querySelectorAll('[data-lesson-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCourseLessonId = btn.getAttribute('data-lesson-id');
      renderCourseModal();
    });
  });
}

if (closeCourseModalBtn) closeCourseModalBtn.addEventListener('click', closeCourseModal);
if (courseModalBackdrop) courseModalBackdrop.addEventListener('click', closeCourseModal);

if (markLessonDoneBtn) {
  markLessonDoneBtn.addEventListener('click', () => {
    if (!activeCourseModalData || !activeCourseLessonId) return;
    const cid = activeCourseModalData.course.id;
    const set = getCourseCompletedSet(cid);
    const nextDone = !set.has(activeCourseLessonId);
    setLessonCompleted(cid, activeCourseLessonId, nextDone);
    renderCourseModal();
    renderCourses();
    if (nextDone && typeof pulseStudioSpark === 'function') pulseStudioSpark();
  });
}

if (toggleRecoverCodeBtn && recoverCodeForm) {
  toggleRecoverCodeBtn.addEventListener('click', () => {
    recoverCodeForm.hidden = !recoverCodeForm.hidden;
    if (recoverStatus) recoverStatus.textContent = '';
  });
}

if (recoverCodeForm) {
  recoverCodeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeCourseModalData || !serverOnline) return;
    const contact = recoverContactInput.value.trim();
    const paymentRefLast4 = recoverLast4Input.value.trim();
    if (!contact || paymentRefLast4.length < 4) return;
    recoverStatus.textContent = 'Checking records...';
    try {
      const res = await fetch('/api/courses/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: activeCourseModalData.course.id,
          contact,
          paymentRefLast4,
          deviceId: getOrCreateDeviceId(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        recoverStatus.textContent = data.error || 'Recovery failed.';
        return;
      }
      saveCourseToken(activeCourseModalData.course.id, data.courseToken);
      activeCourseModalData = {
        course: data.course,
        unlocked: true,
        token: data.courseToken,
        studentLabel: data.studentLabel || data.accessCode,
      };
      recoverCodeForm.reset();
      recoverStatus.textContent = `Recovered code ${data.accessCode}. Course unlocked!`;
      renderCourses();
      renderCourseModal();
    } catch {
      recoverStatus.textContent = 'Network error during code recovery.';
    }
  });
}

if (redeemCodeForm) {
  redeemCodeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeCourseModalData) return;
    const code = redeemCodeInput.value.trim().toUpperCase();
    if (!code) return;
    if (!serverOnline) {
      redeemStatus.textContent = 'Server must be running to verify access codes.';
      return;
    }

    redeemStatus.textContent = 'Checking code...';
    try {
      const res = await fetch('/api/courses/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: activeCourseModalData.course.id,
          code,
          deviceId: getOrCreateDeviceId(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        redeemStatus.textContent = data.error || 'Invalid code.';
        return;
      }
      saveCourseToken(activeCourseModalData.course.id, data.courseToken);
      activeCourseModalData = {
        course: data.course,
        unlocked: true,
        token: data.courseToken,
        studentLabel: data.studentLabel || code,
      };
      redeemCodeInput.value = '';
      redeemStatus.textContent = 'Course unlocked!';
      if (typeof pulseStudioSpark === 'function') pulseStudioSpark();
      renderCourses();
      renderCourseModal();
    } catch {
      redeemStatus.textContent = 'Network error checking code.';
    }
  });
}

if (applyCouponBtn && enrollCouponInput) {
  applyCouponBtn.addEventListener('click', async () => {
    if (!activeCourseModalData || !serverOnline) return;
    const rawCode = enrollCouponInput.value.trim().toUpperCase();
    if (!rawCode) {
      activeCourseModalData.coupon = null;
      if (couponStatus) couponStatus.textContent = '';
      renderCourseModal();
      return;
    }
    if (couponStatus) couponStatus.textContent = 'Checking coupon...';
    try {
      const res = await fetch('/api/courses/coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: activeCourseModalData.course.id, couponCode: rawCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        activeCourseModalData.coupon = null;
        if (couponStatus) couponStatus.textContent = data.error || 'Invalid coupon.';
        renderCourseModal();
        return;
      }
      activeCourseModalData.coupon = {
        code: data.code,
        discountInr: data.discountInr,
        finalPriceInr: data.finalPriceInr,
      };
      if (couponStatus) {
        couponStatus.textContent = `Applied ${data.code}: ${formatPriceInr(data.discountInr)} off -> ${formatPriceInr(data.finalPriceInr)}`;
      }
      renderCourseModal();
    } catch {
      if (couponStatus) couponStatus.textContent = 'Could not validate coupon.';
    }
  });
}

if (courseEnrollForm) {
  courseEnrollForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeCourseModalData) return;
    const name = enrollNameInput.value.trim();
    const contact = enrollContactInput.value.trim();
    if (!name || !contact) {
      enrollStatus.textContent = 'Enter your name and phone/WhatsApp.';
      return;
    }

    const course = activeCourseModalData.course;
    const finalPrice = activeCourseModalData.coupon?.finalPriceInr ?? course.priceInr;
    const couponCode = activeCourseModalData.coupon?.code || '';
    if (serverOnline) {
      await fetch('/api/courses/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: course.id,
          name,
          contact,
          couponCode,
          paymentMethod: course.paymentLink ? 'Razorpay Link' : 'UPI / Cash Mohali',
        }),
      });
    }

    const cleanPhone = sanitizePhone(siteState.profile?.phone).replace(/^\+/, '');
    const waText = encodeURIComponent(
      `Hi Davinder Sir, I want to unlock the course "${course.title}" (${formatPriceInr(finalPrice)}${couponCode ? ` with coupon ${couponCode}` : ''}).\nName: ${name}\nContact: ${contact}`
    );
    const waUrl = cleanPhone.length >= 10 ? `https://wa.me/${cleanPhone}?text=${waText}` : `https://wa.me/?text=${waText}`;

    enrollStatus.innerHTML = `Request sent! <a href="${waUrl}" target="_blank" rel="noopener noreferrer">Message Davinder on WhatsApp &nearr;</a> for your unlock code.`;
    courseEnrollForm.reset();
  });
}

function loadRazorpaySdk() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Could not load Razorpay checkout.'));
    document.head.appendChild(script);
  });
}

if (razorpayBuyBtn) {
  razorpayBuyBtn.addEventListener('click', async () => {
    if (!activeCourseModalData) return;
    const name = enrollNameInput.value.trim();
    const contact = enrollContactInput.value.trim();
    if (!name || !contact) {
      enrollStatus.textContent = 'Enter your name and phone/WhatsApp first.';
      return;
    }

    const course = activeCourseModalData.course;
    razorpayBuyBtn.disabled = true;
    enrollStatus.textContent = 'Opening Razorpay checkout...';

    try {
      const couponCode = activeCourseModalData.coupon?.code || '';
      await loadRazorpaySdk();
      const orderRes = await fetch('/api/courses/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: course.id, name, contact, couponCode }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || 'Could not start checkout.');
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency,
        name: 'Future Guitarist · Davinder Singh',
        description: course.title,
        order_id: orderData.orderId,
        prefill: {
          name,
          contact: contact.includes('@') ? '' : contact,
          email: contact.includes('@') ? contact : '',
        },
        handler: async (response) => {
          enrollStatus.textContent = 'Verifying payment...';
          const verifyRes = await fetch('/api/courses/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              courseId: course.id,
              couponCode,
              name,
              contact,
              deviceId: getOrCreateDeviceId(),
              ...response,
            }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            enrollStatus.textContent = verifyData.error || 'Payment verification failed.';
            return;
          }
          if (verifyData.unlockedAll && Array.isArray(verifyData.allCourses)) {
            verifyData.allCourses.forEach((c) => saveCourseToken(c.id, verifyData.courseToken));
            siteState.courses = verifyData.allCourses;
          } else {
            saveCourseToken(course.id, verifyData.courseToken);
          }
          activeCourseModalData = {
            course: verifyData.course,
            unlocked: true,
            token: verifyData.courseToken,
            studentLabel: verifyData.studentLabel,
          };
          enrollStatus.textContent = `Paid & Unlocked! Save your code: ${verifyData.accessCode}`;
          if (typeof pulseStudioSpark === 'function') pulseStudioSpark();
          renderCourses();
          renderCourseModal();
        },
      });
      rzp.open();
    } catch (err) {
      enrollStatus.textContent = err.message || 'Payment checkout failed.';
    } finally {
      razorpayBuyBtn.disabled = false;
    }
  });
}

/* ---------- Data Sync (Backend API + SSE + Static Fallback) ---------- */
async function fetchPublicSite() {
  try {
    const res = await fetch('/api/site', { cache: 'no-store' });
    if (res.ok) {
      siteState = await res.json();
      serverOnline = true;
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(siteState));
      return;
    }
  } catch {
    // Fallback to static JSON or localStorage
  }

  try {
    const cached = localStorage.getItem(LOCAL_CACHE_KEY);
    if (cached) {
      siteState = JSON.parse(cached);
      return;
    }
    const res = await fetch('data/siteData.json', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      const { inquiries, ...pub } = json;
      siteState = pub;
    }
  } catch {
    // Use built-in FALLBACK_SITE
  }
}

function connectLiveStream() {
  if (!serverOnline || typeof EventSource === 'undefined') return;
  const es = new EventSource('/api/live-stream');
  es.addEventListener('site-update', (event) => {
    try {
      siteState = JSON.parse(event.data);
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(siteState));
      renderPublicSite();
    } catch {
      // ignore malformed payload
    }
  });
}

/* ---------- Booking Submission ---------- */
bookingForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const day = upcomingDays[selectedDayIndex];
  const slot = day ? day.slots.find((s) => s.hhmm === selectedSlotTime) : null;
  const name = nameInput.value.trim();
  const contact = contactInput.value.trim();
  const note = noteInput.value.trim();

  if (!day || !slot) {
    formNote.textContent = activeLang === 'pa' ? PA_COPY.errNoSlot : 'Please select an available day and time slot.';
    return;
  }
  if (!name || !contact) {
    formNote.textContent = activeLang === 'pa' ? PA_COPY.errNoName : 'Please enter your name and phone/WhatsApp number.';
    return;
  }

  formNote.textContent = '';
  const sessionDisplay = selectedIsOnline
    ? `${selectedSessionType.replace(/\s*\(.*?\)/, '')} (${selectedPlatform})`
    : selectedSessionType;
  const locationText = selectedIsOnline
    ? `Online via ${selectedPlatform}`
    : 'Sector 70, Mohali (Future Guitarist Studio)';

  const payload = {
    sessionType: sessionDisplay,
    dayLabel: day.fullLabel,
    slotLabel: slot.label,
    duration: selectedDuration,
    level: selectedLevel,
    name,
    contact,
    note: selectedIsOnline ? `[${selectedPlatform}] ${note}`.trim() : note,
  };

  if (serverOnline) {
    try {
      const bookRes = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!bookRes.ok) {
        const errData = await bookRes.json().catch(() => ({}));
        formNote.textContent = errData.error || 'Could not reserve that slot. Pick another time.';
        await fetchPublicSite();
        buildUpcomingDays();
        renderDayStrip();
        renderSlotGrid();
        return;
      }
      siteState.reservedSlots = [
        ...(siteState.reservedSlots || []),
        { dayLabel: day.fullLabel, slotLabel: slot.label },
      ];
      buildUpcomingDays();
      renderDayStrip();
      renderSlotGrid();
    } catch {
      // still allow calendar/WhatsApp handoff if connection drops temporarily
    }
  }

  const { start, end } = getBookingTimestamps(day.parts, slot.hhmm, selectedDuration);
  const title = `${sessionDisplay} · Sh. Davinder Singh (Future Guitarist)`;
  const details = `Student: ${name} (${contact})\nLevel: ${selectedLevel}${note ? `\nGoal: ${note}` : ''}\nFormat: ${locationText}`;
  const location = locationText;

  const gcalParams = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${formatUTCStamp(start)}/${formatUTCStamp(end)}`,
    details,
    location,
  });

  doneSummary.textContent = sessionDisplay;
  doneWhen.textContent = `${day.fullLabel} · ${slot.label} IST (${selectedDuration} min)`;
  doneSub.textContent = `Reserved for ${name} (${selectedLevel})${selectedIsOnline ? ` via ${selectedPlatform}` : ''}. Save your calendar invite or send on WhatsApp.`;
  gcalLink.href = `https://calendar.google.com/calendar/render?${gcalParams.toString()}`;

  const cleanPhone = sanitizePhone(siteState.profile?.phone).replace(/^\+/, '');
  const waMsg = encodeURIComponent(
    `Hi Davinder Sir, I booked "${sessionDisplay}" for ${day.fullLabel} at ${slot.label} IST.\nName: ${name}\nContact: ${contact}\nLevel: ${selectedLevel}${note ? `\nGoal: ${note}` : ''}`
  );
  confirmWhatsappBtn.href =
    cleanPhone.length >= 10 ? `https://wa.me/${cleanPhone}?text=${waMsg}` : `https://wa.me/?text=${waMsg}`;

  lastBooking = { day, start, end, title, details, location };
  bookingForm.hidden = true;
  bookingConfirmation.hidden = false;
});

icsDownloadBtn.addEventListener('click', () => {
  if (!lastBooking) return;
  const esc = (str) => str.replace(/\n/g, '\\n').replace(/,/g, '\\,');
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Future Guitarist//Guitar Booking//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@futureguitarist`,
    `DTSTAMP:${formatUTCStamp(new Date())}`,
    `DTSTART:${formatUTCStamp(lastBooking.start)}`,
    `DTEND:${formatUTCStamp(lastBooking.end)}`,
    `SUMMARY:${esc(lastBooking.title)}`,
    `DESCRIPTION:${esc(lastBooking.details)}`,
    `LOCATION:${esc(lastBooking.location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `davinder-guitar-${lastBooking.day.parts.isoDate}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

resetBookingBtn.addEventListener('click', () => {
  bookingConfirmation.hidden = true;
  bookingForm.hidden = false;
});

/* ---------- Qaabil-Style Studio Admin Dashboard (#admin) ---------- */
function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || '';
}

async function persistSiteUpdate(patch) {
  siteState = { ...siteState, ...patch };
  localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(siteState));
  renderPublicSite();
  renderAdminAll();

  if (serverOnline && getToken()) {
    try {
      const res = await fetch('/api/site', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        adminSyncBadge.textContent = 'Saved & Live';
        return true;
      }
    } catch {
      // fallback
    }
  }
  adminSyncBadge.textContent = 'Saved on Device';
  return false;
}

async function loadAdminFull() {
  adminSyncBadge.textContent = serverOnline ? 'Online & Live' : 'Offline Mode';
  if (serverOnline && getToken()) {
    try {
      const res = await fetch('/api/admin/site', {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        adminFullData = await res.json();
        const { inquiries, ...pub } = adminFullData;
        siteState = pub;
        return true;
      }
      if (res.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        return false;
      }
    } catch {
      // fallback
    }
  }
  adminFullData = { ...siteState, inquiries: adminFullData?.inquiries || [] };
  return Boolean(getToken());
}

function renderAdminAppearance() {
  themePicker.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-theme-choice') === siteState.theme);
  });
  layoutPicker.querySelectorAll('[data-layout-choice]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-layout-choice') === siteState.layout);
  });

  const order = siteState.sectionOrder || ['listen', 'courses', 'classes', 'contact'];
  const hidden = new Set(siteState.hiddenSections || []);
  const labels = {
    listen: 'Listen / Videos',
    courses: 'Paid Courses',
    classes: 'Classes & Credentials',
    contact: 'Booking & Call Scheduler',
  };

  sectionsManager.innerHTML = order
    .map((key, idx) => {
      const isHidden = hidden.has(key);
      return `
        <div class="admin-item-row">
          <div class="admin-item-meta">
            <strong>${labels[key] || key}</strong>
            <small>${isHidden ? 'Hidden from public site' : 'Visible'}</small>
          </div>
          <div class="admin-row-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-move="${key}:up" ${idx === 0 ? 'disabled' : ''}>Up</button>
            <button type="button" class="btn btn-secondary btn-sm" data-move="${key}:down" ${idx === order.length - 1 ? 'disabled' : ''}>Down</button>
            <button type="button" class="btn btn-secondary btn-sm" data-toggle-section="${key}">${isHidden ? 'Restore' : 'Hide'}</button>
          </div>
        </div>
      `;
    })
    .join('');

  const deleted = siteState.deletedBlocks || {};
  blocksManager.innerHTML = BLOCK_CONTROLS.map((ctrl) => {
    const isHidden = Boolean(deleted[ctrl.key]);
    return `
      <div class="admin-item-row">
        <div class="admin-item-meta">
          <strong>${escHtml(ctrl.label)}</strong>
          <small>${escHtml(ctrl.hint)} · ${isHidden ? 'Hidden from public site' : 'Visible'}</small>
        </div>
        <div class="admin-row-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-block-toggle="${escHtml(ctrl.key)}">${isHidden ? 'Show' : 'Hide'}</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderAdminVideos() {
  const videos = siteState.videos || [];
  adminVideoCount.textContent = String(videos.length);
  adminVideosList.innerHTML = videos
    .map(
      (v) => `
      <div class="admin-item-row">
        <div class="admin-item-meta">
          <strong>${v.title}</strong>
          <small>${(v.categories || []).join(' · ')} · ${v.duration || ''} · ID: ${v.id}</small>
        </div>
        <div class="admin-row-actions">
          <button type="button" class="btn btn-danger btn-sm" data-del-video="${v.id}">Delete</button>
        </div>
      </div>
    `
    )
    .join('');
}

function renderAdminClasses() {
  const classes = siteState.classes || [];
  adminClassesList.innerHTML = classes
    .map(
      (c) => `
      <div class="admin-item-row">
        <div class="admin-item-meta">
          <strong>${c.title}</strong>
          <small>${c.meta} · ${c.role}</small>
        </div>
        <div class="admin-row-actions">
          <button type="button" class="btn btn-danger btn-sm" data-del-class="${c.id}">Delete</button>
        </div>
      </div>
    `
    )
    .join('');
}

function renderAdminHoursAndProfile() {
  const p = siteState.profile || {};
  adminPhoneInput.value = p.phone || '';
  if (adminEmailInput) adminEmailInput.value = p.email || '';
  adminLocationInput.value = p.locationText || '';
  adminTricityInput.value = p.tricityNote || '';
  adminHeadlineInput.value = p.headline || '';
  if (adminSetupAlert) {
    const missingContact = !(p.phone || '').trim();
    const missingPay = !siteState.razorpayEnabled && !(p.upiId || '').trim();
    adminSetupAlert.hidden = !(missingContact || missingPay);
  }

  const order = [1, 2, 3, 4, 5, 6, 0];
  adminHoursTable.innerHTML = order
    .map((dayIdx) => {
      const cfg = (siteState.weeklyHours || {})[dayIdx] || { enabled: false, start: '17:00', end: '20:00' };
      return `
        <div class="hours-row" data-admin-day="${dayIdx}">
          <label class="toggle-chip">
            <input type="checkbox" class="adm-h-enabled" ${cfg.enabled ? 'checked' : ''} />
            <span>${DAY_SHORT[dayIdx]}</span>
          </label>
          <input type="time" class="adm-h-start" value="${cfg.start}" ${cfg.enabled ? '' : 'disabled'} />
          <input type="time" class="adm-h-end" value="${cfg.end}" ${cfg.enabled ? '' : 'disabled'} />
        </div>
      `;
    })
    .join('');

  adminHoursTable.querySelectorAll('.adm-h-enabled').forEach((cb) => {
    cb.addEventListener('change', () => {
      const row = cb.closest('.hours-row');
      row.querySelector('.adm-h-start').disabled = !cb.checked;
      row.querySelector('.adm-h-end').disabled = !cb.checked;
    });
  });
}

function renderAdminInbox() {
  const inquiries = adminFullData?.inquiries || [];
  inboxCount.textContent = String(inquiries.length);
  if (inquiries.length === 0) {
    adminInboxList.innerHTML = '<div class="slot-empty">No student booking inquiries yet.</div>';
    return;
  }
  adminInboxList.innerHTML = inquiries
    .map((item) => {
      const tel = sanitizePhone(item.contact);
      const waDigits = tel.replace(/^\+/, '');
      const status = item.status || 'new';
      const callLink = tel.length >= 10 ? `<a href="tel:${escHtml(tel)}" class="btn btn-secondary btn-sm">Call</a>` : '';
      const waLink =
        waDigits.length >= 10
          ? `<a href="https://wa.me/${escHtml(waDigits)}?text=${encodeURIComponent(`Hi ${item.name || ''}, following up from Future Guitarist (Sector 70 Mohali) regarding your ${item.sessionType || 'guitar class'}.`)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">WhatsApp</a>`
          : '';
      return `
      <div class="admin-item-row">
        <div class="admin-item-meta">
          <strong>${escHtml(item.name)} · ${escHtml(item.sessionType)}</strong>
          <small>${escHtml(item.dayLabel)} at ${escHtml(item.slotLabel)} IST · ${escHtml(item.contact)} · ${escHtml(item.level)}</small>
          ${item.note ? `<small>${escHtml(item.note)}</small>` : ''}
        </div>
        <div class="admin-row-actions">
          <select class="lead-status-select" data-lead-status="${escHtml(item.id)}" aria-label="Lead status">
            <option value="new"${status === 'new' ? ' selected' : ''}>New</option>
            <option value="contacted"${status === 'contacted' ? ' selected' : ''}>Contacted</option>
            <option value="trial-done"${status === 'trial-done' ? ' selected' : ''}>Trial Done</option>
            <option value="enrolled"${status === 'enrolled' ? ' selected' : ''}>Enrolled</option>
          </select>
          ${callLink}
          ${waLink}
          <button type="button" class="btn btn-danger btn-sm" data-del-inquiry="${escHtml(item.id)}">Delete</button>
        </div>
      </div>
    `;
    })
    .join('');
}

function renderAdminAiStudio() {
  const quota = adminFullData?.aiQuota || { maxPrompts: 4, usedPrompts: 0, history: [] };
  const remaining = Math.max(0, (quota.maxPrompts || 4) - (quota.usedPrompts || 0));
  aiQuotaBadge.textContent = `${remaining}/${quota.maxPrompts || 4}`;

  const pips = [];
  for (let i = 0; i < (quota.maxPrompts || 4); i += 1) {
    const usedClass = i < (quota.usedPrompts || 0) ? ' is-used' : '';
    pips.push(`<span class="quota-pip${usedClass}"></span>`);
  }
  pips.push(`<span class="quota-label">${remaining} of ${quota.maxPrompts || 4} left</span>`);
  quotaPips.innerHTML = pips.join('');

  runAiDesignBtn.disabled = remaining === 0;
  aiPromptInput.disabled = remaining === 0;
  runAiDesignBtn.textContent =
    remaining > 0 ? `Apply Custom Look (${remaining} left)` : '4/4 Used';

  const history = quota.history || [];
  if (history.length === 0) {
    aiHistoryList.innerHTML = '<div class="slot-empty">No custom looks saved yet.</div>';
  } else {
    aiHistoryList.innerHTML = history
      .map(
        (item) => `
        <div class="admin-item-row">
          <div class="admin-item-meta">
            <strong>${item.summary}</strong>
            <small>Prompt: "${item.prompt}" · ${item.theme} / ${item.layout}</small>
          </div>
          <div class="admin-row-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-restore-ai="${item.id}">Re-apply</button>
          </div>
        </div>
      `
      )
      .join('');
  }
}

function renderAdminCourses() {
  const courses = adminFullData?.courses || siteState.courses || [];
  const optionsHtml = courses
    .map((c) => `<option value="${c.id}">${c.title} (${formatPriceInr(c.priceInr)})</option>`)
    .join('');

  if (lessonCourseSelect) lessonCourseSelect.innerHTML = optionsHtml;
  if (codeCourseSelect) {
    codeCourseSelect.innerHTML = `${optionsHtml}<option value="combo-all">All Courses Bundle (All Access)</option>`;
  }

  const coupons = adminFullData?.coupons || [];
  if (adminCouponsList) {
    adminCouponsList.innerHTML =
      coupons.length === 0
        ? '<div class="slot-empty">No promo coupons created yet.</div>'
        : coupons
            .map((cp) => {
              const disc = Number(cp.discountPercent || 0) > 0 ? `${cp.discountPercent}% off` : `₹${cp.discountInr || 0} off`;
              return `
                <div class="admin-item-row">
                  <div class="admin-item-meta">
                    <strong>${escHtml(cp.code)} · ${escHtml(disc)}</strong>
                  </div>
                  <div class="admin-row-actions">
                    <button type="button" class="btn btn-danger btn-sm" data-del-coupon="${escHtml(cp.code)}">Delete</button>
                  </div>
                </div>
              `;
            })
            .join('');
  }

  const rzpStatus = adminFullData?.razorpayStatus || { configured: false, maskedKeyId: '' };
  if (razorpayStatusBadge) {
    razorpayStatusBadge.textContent = rzpStatus.configured
      ? `Razorpay Active (${rzpStatus.maskedKeyId})`
      : 'Direct UPI Mode';
  }
  if (adminUpiInput) {
    adminUpiInput.value = siteState.profile?.upiId || '';
  }

  const allEnrollments = adminFullData?.courseEnrollments || [];
  const paidOrApproved = allEnrollments.filter((e) => e.status === 'paid' || e.status === 'approved');
  const refundedList = allEnrollments.filter((e) => e.status === 'refunded');
  const totalRevenue = paidOrApproved.reduce((sum, e) => sum + Number(e.priceInr || 0), 0);
  const refundedRevenue = refundedList.reduce((sum, e) => sum + Number(e.priceInr || 0), 0);
  const pendingCount = allEnrollments.filter((e) => e.status === 'pending').length;
  if (salesSummary) {
    salesSummary.innerHTML = `
      <div class="sales-stat">
        <span>Net Sales</span>
        <strong>${paidOrApproved.length}</strong>
      </div>
      <div class="sales-stat">
        <span>Net Revenue</span>
        <strong>₹${totalRevenue.toLocaleString('en-IN')}</strong>
      </div>
      <div class="sales-stat">
        <span>Refunded</span>
        <strong>${refundedList.length} (₹${refundedRevenue.toLocaleString('en-IN')})</strong>
      </div>
      <div class="sales-stat">
        <span>Pending Requests</span>
        <strong>${pendingCount}</strong>
      </div>
    `;
  }

  if (adminCoursesList) {
    adminCoursesList.innerHTML = courses
      .map(
        (course) => `
        <div class="admin-course-card">
          <div class="admin-course-head">
            <div>
              <strong>${course.title}</strong>
              <small>${course.level} · ${formatPriceInr(course.priceInr)} · ${(course.lessons || []).length} lessons</small>
            </div>
            <div class="admin-row-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-edit-course-price="${course.id}">
                Edit Price
              </button>
              <button type="button" class="btn btn-danger btn-sm" data-del-course="${course.id}">
                Delete Course
              </button>
            </div>
          </div>
          ${(course.lessons || [])
            .map(
              (lesson) => `
              <div class="admin-lesson-mini">
                <span>${lesson.title} · <strong>${lesson.isFreePreview ? 'Free Preview' : 'Paid'}</strong> (${lesson.sourceType === 'upload' ? 'Uploaded Video' : 'YouTube'})</span>
                <div class="admin-row-actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-toggle-lesson="${course.id}:${lesson.id}">
                    ${lesson.isFreePreview ? 'Make Paid' : 'Make Free'}
                  </button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-lesson="${course.id}:${lesson.id}">
                    Delete
                  </button>
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      `
      )
      .join('');
  }

  const codes = adminFullData?.courseCodes || [];
  if (adminCourseCodesList) {
    adminCourseCodesList.innerHTML =
      codes.length === 0
        ? '<div class="slot-empty">No student unlock codes generated yet.</div>'
        : codes
            .map((c) => {
              const course = courses.find((x) => x.id === c.courseId);
              const usedDevices = Array.isArray(c.redemptions) ? c.redemptions.length : 0;
              const maxDevices = c.maxDevices || 2;
              return `
                <div class="admin-item-row">
                  <div class="admin-item-meta">
                    <strong>${escHtml(c.code)} · ${escHtml(c.studentName || 'Student')}</strong>
                    <small>${escHtml(course ? course.title : c.courseId)} · ${usedDevices}/${maxDevices} devices</small>
                  </div>
                  <div class="admin-row-actions">
                    <button type="button" class="btn btn-danger btn-sm" data-del-code="${escHtml(c.code)}">Revoke</button>
                  </div>
                </div>
              `;
            })
            .join('');
  }

  const enrollments = adminFullData?.courseEnrollments || [];
  if (adminCourseEnrollmentsList) {
    adminCourseEnrollmentsList.innerHTML =
      enrollments.length === 0
        ? '<div class="slot-empty">No course enrollment requests yet.</div>'
        : enrollments
            .map((e) => {
              const statusText =
                e.status === 'refunded'
                  ? `Refunded · ${e.refundId || 'manual-refund'}`
                  : e.status === 'paid' || e.status === 'approved'
                    ? `${e.status === 'paid' ? 'Paid' : 'Approved'} · Code: ${e.accessCode}`
                    : 'Pending';
              const orderMeta = e.razorpayOrderId ? ` · Order: ${e.razorpayOrderId}` : '';
              const payMeta = e.razorpayPaymentId ? ` · Pay: ${e.razorpayPaymentId}` : '';
              const dateMeta = e.createdAt ? ` · ${String(e.createdAt).slice(0, 10)}` : '';
              return `
              <div class="admin-item-row">
                <div class="admin-item-meta">
                  <strong>${escHtml(e.name)} · ${escHtml(e.courseTitle)} (${formatPriceInr(e.priceInr)})</strong>
                  <small>${escHtml(e.contact)} · ${escHtml(e.paymentMethod)}${escHtml(orderMeta)}${escHtml(payMeta)}${escHtml(dateMeta)} · ${escHtml(statusText)}</small>
                </div>
                <div class="admin-row-actions">
                  ${
                    e.status === 'pending'
                      ? `<button type="button" class="btn btn-primary btn-sm" data-approve-enroll="${escHtml(e.id)}:${escHtml(e.courseId)}:${escHtml(String(e.name || '').replace(/:/g, ''))}">Approve &amp; Code</button>`
                      : ''
                  }
                  ${
                    e.status === 'paid' || e.status === 'approved'
                      ? `<button type="button" class="btn btn-secondary btn-sm" data-refund-enroll="${escHtml(e.id)}">Refund &amp; Revoke</button>`
                      : ''
                  }
                  <button type="button" class="btn btn-danger btn-sm" data-del-enroll="${escHtml(e.id)}">Delete</button>
                </div>
              </div>
            `;
            })
            .join('');
  }
}

function renderAdminAll() {
  renderAdminAppearance();
  renderAdminAiStudio();
  renderAdminCourses();
  renderAdminVideos();
  renderAdminClasses();
  renderAdminHoursAndProfile();
  renderAdminInbox();
}

async function handleRoute() {
  const isAdminRoute = window.location.hash === '#admin';
  publicMain.hidden = isAdminRoute;
  const siteFooter = document.querySelector('.footer');
  if (siteFooter) siteFooter.hidden = isAdminRoute;
  const dockEl = document.getElementById('studioDock');
  if (dockEl) dockEl.hidden = isAdminRoute || Boolean(siteState.deletedBlocks?.floatingDock);
  adminView.hidden = !isAdminRoute;

  if (isAdminRoute) {
    const authed = await loadAdminFull();
    adminGate.hidden = authed;
    adminDashboard.hidden = !authed;
    if (authed) renderAdminAll();
  } else if (serverOnline) {
    await fetchPublicSite();
    renderPublicSite();
  }
}

window.addEventListener('hashchange', handleRoute);

adminLoginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const passcode = adminPasscodeInput.value.trim();
  adminAuthError.textContent = '';

  if (serverOnline) {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      if (!res.ok) {
        adminAuthError.textContent = 'Invalid passcode.';
        return;
      }
      const data = await res.json();
      sessionStorage.setItem(TOKEN_KEY, data.token);
      await handleRoute();
      return;
    } catch {
      // fallback below
    }
  }

  adminAuthError.textContent = serverOnline
    ? 'Invalid passcode.'
    : 'Start the Node server (node server.js) to unlock Control Desk securely.';
});

adminTabs.addEventListener('click', (event) => {
  const btn = event.target.closest('.admin-tab');
  if (!btn) return;
  const target = btn.getAttribute('data-admin-tab');
  adminTabs.querySelectorAll('.admin-tab').forEach((b) => b.classList.toggle('active', b === btn));
  adminDashboard.querySelectorAll('.admin-pane').forEach((pane) => {
    pane.hidden = pane.getAttribute('data-admin-pane') !== target;
  });
});

themePicker.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-theme-choice]');
  if (!btn) return;
  try {
    localStorage.removeItem(VISITOR_THEME_KEY);
  } catch {
    // ignore
  }
  persistSiteUpdate({
    theme: btn.getAttribute('data-theme-choice'),
    aiDesign: { ...(siteState.aiDesign || {}), enabled: false, customVars: {} },
  });
});

aiPromptSuggestions.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-prompt]');
  if (!btn || aiPromptInput.disabled) return;
  aiPromptInput.value = btn.getAttribute('data-prompt');
});

aiDesignForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const prompt = aiPromptInput.value.trim();
  if (!prompt) return;
  if (!serverOnline || !getToken()) {
    aiDesignStatus.textContent = 'Node server must be running to invoke Gemini API.';
    return;
  }

  runAiDesignBtn.disabled = true;
  runAiDesignBtn.textContent = 'Designing with Gemini...';
  aiDesignStatus.textContent = '';

  try {
    const res = await fetch('/api/ai/design', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ prompt }),
    });
    const data = await res.json();
    if (!res.ok) {
      aiDesignStatus.textContent = data.error || 'AI redesign failed.';
      renderAdminAiStudio();
      return;
    }

    adminFullData = data.site;
    const { inquiries, aiQuota, geminiKeyStatus, ...pub } = data.site;
    siteState = pub;
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(siteState));
    renderPublicSite();
    renderAdminAll();
    aiPromptInput.value = '';
    aiDesignStatus.textContent = 'AI redesign applied & synced live!';
  } catch (err) {
    aiDesignStatus.textContent = err.message || 'Network error calling Gemini.';
    renderAdminAiStudio();
  }
});

async function restoreAiSnapshot(payload) {
  if (!serverOnline || !getToken()) return;
  const res = await fetch('/api/ai/restore', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (res.ok) {
    adminFullData = data.site;
    const { inquiries, aiQuota, geminiKeyStatus, ...pub } = data.site;
    siteState = pub;
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(siteState));
    renderPublicSite();
    renderAdminAll();
    aiDesignStatus.textContent = payload.reset ? 'Reset to clean theme defaults.' : 'Saved AI design applied.';
  }
}

resetAiDesignBtn.addEventListener('click', () => restoreAiSnapshot({ reset: true }));

aiHistoryList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-restore-ai]');
  if (!btn) return;
  restoreAiSnapshot({ historyId: btn.getAttribute('data-restore-ai') });
});

layoutPicker.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-layout-choice]');
  if (!btn) return;
  const layout = btn.getAttribute('data-layout-choice');
  let order = ['listen', 'courses', 'classes', 'contact'];
  if (layout === 'teacher-first') order = ['classes', 'courses', 'listen', 'contact'];
  if (layout === 'booking-forward') order = ['contact', 'courses', 'listen', 'classes'];
  persistSiteUpdate({ layout, sectionOrder: order });
});

/* ---------- Admin Course & Video Upload Handlers ---------- */
async function saveCoursesToServer(nextCourses) {
  if (serverOnline && getToken()) {
    const res = await fetch('/api/admin/courses/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ courses: nextCourses }),
    });
    const data = await res.json();
    if (res.ok) {
      adminFullData = data.site;
      const { inquiries, aiQuota, geminiKeyStatus, courseCodes, courseEnrollments, ...pub } = data.site;
      siteState = pub;
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(siteState));
      renderPublicSite();
      renderAdminAll();
      return;
    }
  }
  await persistSiteUpdate({ courses: nextCourses });
}

function uploadVideoFileWithProgress(file) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/upload-video');
    xhr.setRequestHeader('Authorization', `Bearer ${getToken()}`);
    xhr.setRequestHeader('X-Filename', file.name);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && uploadProgressBar) {
        const pct = Math.round((ev.loaded / ev.total) * 100);
        uploadProgressBar.style.width = `${pct}%`;
      }
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(new Error(data.error || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error('Upload response parse error'));
      }
    };
    xhr.onerror = () => reject(new Error('Network error uploading video'));
    xhr.send(file);
  });
}

async function uploadSheetFile(file) {
  const res = await fetch('/api/admin/upload-sheet', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getToken()}`,
      'X-Filename': file.name,
      'Content-Type': 'application/octet-stream',
    },
    body: file,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Sheet upload failed.');
  return data;
}

if (uploadLessonForm) {
  uploadLessonForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const courseId = lessonCourseSelect.value;
    const title = lessonTitleInput.value.trim();
    const duration = lessonDurationInput.value.trim() || '4:30';
    const isFreePreview = lessonAccessSelect.value === 'free';
    const file = lessonFileInput.files[0];
    const ytInput = lessonYoutubeInput.value.trim();
    const externalUrl = lessonExternalUrlInput ? lessonExternalUrlInput.value.trim() : '';
    const sheetFile = lessonSheetFileInput ? lessonSheetFileInput.files[0] : null;
    const tabSheet = lessonTabSheetInput ? lessonTabSheetInput.value.trim() : '';

    if (!courseId || !title) return;
    if (!file && !ytInput && !externalUrl) {
      uploadLessonStatus.textContent = 'Select a video file, YouTube URL, or external HLS/MP4 stream URL.';
      return;
    }

    uploadLessonBtn.disabled = true;
    uploadLessonStatus.textContent = '';

    try {
      let lessonPayload = {
        id: `lesson-${Date.now()}`,
        title,
        duration,
        isFreePreview,
        sourceType: 'youtube',
        youtubeId: '',
        videoFile: '',
        videoUrl: '',
        sheetFile: '',
        tabSheet,
      };

      if (file) {
        if (!serverOnline || !getToken()) {
          throw new Error('Node server must be running to upload video files.');
        }
        uploadProgressWrap.hidden = false;
        uploadProgressBar.style.width = '5%';
        uploadLessonStatus.textContent = `Uploading ${file.name}...`;
        const uploaded = await uploadVideoFileWithProgress(file);
        lessonPayload.sourceType = 'upload';
        lessonPayload.videoFile = uploaded.videoFile;
      } else if (externalUrl) {
        lessonPayload.sourceType = /\.m3u8(\?|$)/i.test(externalUrl) ? 'hls' : 'url';
        lessonPayload.videoUrl = externalUrl;
      } else {
        lessonPayload.youtubeId = extractYouTubeId(ytInput);
      }

      if (sheetFile) {
        if (!serverOnline || !getToken()) {
          throw new Error('Node server must be running to upload practice sheets.');
        }
        uploadLessonStatus.textContent = `Uploading practice sheet ${sheetFile.name}...`;
        const uploadedSheet = await uploadSheetFile(sheetFile);
        lessonPayload.sheetFile = uploadedSheet.sheetFile;
      }

      const courses = structuredClone(adminFullData?.courses || siteState.courses || []);
      const targetCourse = courses.find((c) => c.id === courseId);
      if (!targetCourse) throw new Error('Selected course not found.');
      targetCourse.lessons = [...(targetCourse.lessons || []), lessonPayload];

      await saveCoursesToServer(courses);
      uploadLessonForm.reset();
      uploadLessonStatus.textContent = `Added "${title}" to ${targetCourse.title}.`;
    } catch (err) {
      uploadLessonStatus.textContent = err.message || 'Could not add lesson.';
    } finally {
      uploadLessonBtn.disabled = false;
      setTimeout(() => {
        uploadProgressWrap.hidden = true;
        uploadProgressBar.style.width = '0%';
      }, 600);
    }
  });
}

if (createCourseForm) {
  createCourseForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const title = document.getElementById('newCourseTitle').value.trim();
    const level = document.getElementById('newCourseLevel').value;
    const priceInr = Math.max(0, Number(document.getElementById('newCoursePrice').value || 0));
    const paymentLink = document.getElementById('newCoursePayLink').value.trim();
    const summary = document.getElementById('newCourseSummary').value.trim();
    if (!title || !summary) return;

    const courses = structuredClone(adminFullData?.courses || siteState.courses || []);
    courses.push({
      id: `course-${Date.now()}`,
      title,
      level,
      priceInr,
      paymentLink,
      summary,
      lessons: [],
    });
    createCourseForm.reset();
    await saveCoursesToServer(courses);
  });
}

if (adminCoursesList) {
  adminCoursesList.addEventListener('click', async (event) => {
    const delCourseBtn = event.target.closest('[data-del-course]');
    if (delCourseBtn) {
      const cid = delCourseBtn.getAttribute('data-del-course');
      const courses = (adminFullData?.courses || siteState.courses || []).filter((c) => c.id !== cid);
      await saveCoursesToServer(courses);
      return;
    }

    const editPriceBtn = event.target.closest('[data-edit-course-price]');
    if (editPriceBtn) {
      const cid = editPriceBtn.getAttribute('data-edit-course-price');
      const courses = structuredClone(adminFullData?.courses || siteState.courses || []);
      const target = courses.find((c) => c.id === cid);
      if (!target) return;
      const nextRaw = window.prompt(`Enter new price in INR for "${target.title}" (0 = Free):`, String(target.priceInr || 0));
      if (nextRaw === null) return;
      const nextPrice = Math.max(0, Number(nextRaw));
      if (Number.isNaN(nextPrice)) return;
      target.priceInr = nextPrice;
      await saveCoursesToServer(courses);
      return;
    }

    const toggleLessonBtn = event.target.closest('[data-toggle-lesson]');
    if (toggleLessonBtn) {
      const [cid, lid] = toggleLessonBtn.getAttribute('data-toggle-lesson').split(':');
      const courses = structuredClone(adminFullData?.courses || siteState.courses || []);
      const course = courses.find((c) => c.id === cid);
      const lesson = course ? (course.lessons || []).find((l) => l.id === lid) : null;
      if (!lesson) return;
      lesson.isFreePreview = !lesson.isFreePreview;
      await saveCoursesToServer(courses);
      return;
    }

    const delLessonBtn = event.target.closest('[data-del-lesson]');
    if (delLessonBtn) {
      const [cid, lid] = delLessonBtn.getAttribute('data-del-lesson').split(':');
      const courses = structuredClone(adminFullData?.courses || siteState.courses || []);
      const course = courses.find((c) => c.id === cid);
      if (!course) return;
      course.lessons = (course.lessons || []).filter((l) => l.id !== lid);
      await saveCoursesToServer(courses);
    }
  });
}

if (razorpayKeysForm) {
  razorpayKeysForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!serverOnline || !getToken()) return;
    const keyId = rzpKeyIdInput.value.trim();
    const keySecret = rzpKeySecretInput.value.trim();
    if (!keyId || !keySecret) {
      rzpKeysMsg.textContent = 'Enter both Key ID and Key Secret.';
      return;
    }
    const res = await fetch('/api/admin/razorpay-keys', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ keyId, keySecret }),
    });
    const data = await res.json();
    if (res.ok && adminFullData) {
      adminFullData.razorpayStatus = data.razorpayStatus;
      siteState.razorpayEnabled = data.razorpayStatus.configured;
      rzpKeyIdInput.value = '';
      rzpKeySecretInput.value = '';
      rzpKeysMsg.textContent = 'Razorpay keys saved.';
      renderAdminCourses();
    }
  });
}

if (clearRzpKeysBtn) {
  clearRzpKeysBtn.addEventListener('click', async () => {
    if (!serverOnline || !getToken()) return;
    const res = await fetch('/api/admin/razorpay-keys', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ keyId: '', keySecret: '' }),
    });
    const data = await res.json();
    if (res.ok && adminFullData) {
      adminFullData.razorpayStatus = data.razorpayStatus;
      siteState.razorpayEnabled = false;
      rzpKeysMsg.textContent = 'Razorpay keys cleared.';
      renderAdminCourses();
    }
  });
}

if (upiConfigForm) {
  upiConfigForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const upiId = adminUpiInput.value.trim();
    await persistSiteUpdate({
      profile: { ...(siteState.profile || {}), upiId },
    });
    rzpKeysMsg.textContent = upiId ? `UPI ID saved (${upiId}).` : 'UPI ID cleared.';
  });
}

async function saveCouponsToServer(nextCoupons) {
  if (!serverOnline || !getToken()) return;
  const res = await fetch('/api/admin/coupons/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ coupons: nextCoupons }),
  });
  const data = await res.json();
  if (res.ok && adminFullData) {
    adminFullData.coupons = data.coupons;
    renderAdminCourses();
  }
}

if (addCouponForm) {
  addCouponForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const code = (newCouponCode.value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const discountPercent = Math.max(0, Math.min(90, Number(newCouponPercent.value || 0)));
    const discountInr = Math.max(0, Number(newCouponFlat.value || 0));
    if (!code || (discountPercent === 0 && discountInr === 0)) return;
    const current = (adminFullData?.coupons || []).filter((c) => c.code !== code);
    current.unshift({ code, discountPercent, discountInr, active: true });
    addCouponForm.reset();
    await saveCouponsToServer(current);
  });
}

if (adminCouponsList) {
  adminCouponsList.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-del-coupon]');
    if (!btn) return;
    const code = btn.getAttribute('data-del-coupon');
    const next = (adminFullData?.coupons || []).filter((c) => c.code !== code);
    await saveCouponsToServer(next);
  });
}

if (generateCodeForm) {
  generateCodeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!serverOnline || !getToken()) return;
    const courseId = codeCourseSelect.value;
    const studentName = codeStudentInput.value.trim() || 'Student';
    const res = await fetch('/api/admin/course-code', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ courseId, studentName }),
    });
    const data = await res.json();
    if (res.ok && adminFullData) {
      adminFullData.courseCodes = data.courseCodes;
      codeStudentInput.value = '';
      renderAdminCourses();
    }
  });
}

if (adminCourseCodesList) {
  adminCourseCodesList.addEventListener('click', async (event) => {
    const delBtn = event.target.closest('[data-del-code]');
    if (!delBtn || !serverOnline || !getToken()) return;
    const code = delBtn.getAttribute('data-del-code');
    const res = await fetch(`/api/admin/course-code/${encodeURIComponent(code)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await res.json();
    if (res.ok && adminFullData) {
      adminFullData.courseCodes = data.courseCodes;
      renderAdminCourses();
    }
  });
}

if (adminCourseEnrollmentsList) {
  adminCourseEnrollmentsList.addEventListener('click', async (event) => {
    const approveBtn = event.target.closest('[data-approve-enroll]');
    if (approveBtn && serverOnline && getToken()) {
      const [enrollmentId, courseId, studentName] = approveBtn.getAttribute('data-approve-enroll').split(':');
      const res = await fetch('/api/admin/course-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ courseId, studentName, enrollmentId }),
      });
      const data = await res.json();
      if (res.ok && adminFullData) {
        adminFullData.courseCodes = data.courseCodes;
        adminFullData.courseEnrollments = data.courseEnrollments;
        renderAdminCourses();
      }
      return;
    }

    const refundBtn = event.target.closest('[data-refund-enroll]');
    if (refundBtn && serverOnline && getToken()) {
      const enrollmentId = refundBtn.getAttribute('data-refund-enroll');
      if (!window.confirm('Mark this enrollment as refunded and immediately revoke student course access?')) {
        return;
      }
      refundBtn.disabled = true;
      try {
        const res = await fetch('/api/admin/refund', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({ enrollmentId }),
        });
        const data = await res.json();
        if (!res.ok) {
          window.alert(data.error || 'Refund failed.');
          refundBtn.disabled = false;
          return;
        }
        if (adminFullData) {
          adminFullData.courseEnrollments = data.courseEnrollments;
          adminFullData.courseCodes = data.courseCodes;
          renderAdminCourses();
        }
      } catch (_err) {
        window.alert('Network error processing refund.');
        refundBtn.disabled = false;
      }
      return;
    }

    const delBtn = event.target.closest('[data-del-enroll]');
    if (delBtn && serverOnline && getToken()) {
      const id = delBtn.getAttribute('data-del-enroll');
      const res = await fetch(`/api/admin/course-enrollment/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      if (res.ok && adminFullData) {
        adminFullData.courseEnrollments = data.courseEnrollments;
        renderAdminCourses();
      }
    }
  });
}

sectionsManager.addEventListener('click', (event) => {
  const moveBtn = event.target.closest('[data-move]');
  if (moveBtn) {
    const [key, dir] = moveBtn.getAttribute('data-move').split(':');
    const order = [...(siteState.sectionOrder || ['listen', 'classes', 'contact'])];
    const idx = order.indexOf(key);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (idx >= 0 && swapIdx >= 0 && swapIdx < order.length) {
      [order[idx], order[swapIdx]] = [order[swapIdx], order[idx]];
      persistSiteUpdate({ sectionOrder: order });
    }
    return;
  }

  const toggleBtn = event.target.closest('[data-toggle-section]');
  if (toggleBtn) {
    const key = toggleBtn.getAttribute('data-toggle-section');
    const hidden = new Set(siteState.hiddenSections || []);
    if (hidden.has(key)) hidden.delete(key);
    else hidden.add(key);
    persistSiteUpdate({ hiddenSections: [...hidden] });
  }
});

blocksManager.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-block-toggle]');
  if (!btn) return;
  const blockKey = btn.getAttribute('data-block-toggle');
  const curr = Boolean((siteState.deletedBlocks || {})[blockKey]);
  const nextDeleted = { ...(siteState.deletedBlocks || {}), [blockKey]: !curr };
  persistSiteUpdate({ deletedBlocks: nextDeleted });
});

const resetBlocksBtn = document.getElementById('resetBlocksBtn');
if (resetBlocksBtn) {
  resetBlocksBtn.addEventListener('click', () => {
    persistSiteUpdate({ deletedBlocks: {} });
  });
}

addVideoForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const id = extractYouTubeId(document.getElementById('newVideoUrl').value);
  const title = document.getElementById('newVideoTitle').value.trim();
  const duration = document.getElementById('newVideoDuration').value.trim() || '2:30';
  const category = document.getElementById('newVideoCategory').value;
  const tab = document.getElementById('newVideoTab').value.trim();
  if (!id || !title) return;

  const nextVideos = [
    {
      id,
      title,
      duration,
      categories: [category],
      tuning: 'Standard (E A D G B E)',
      tab: tab || '',
    },
    ...(siteState.videos || []),
  ];
  addVideoForm.reset();
  persistSiteUpdate({ videos: nextVideos });
});

adminVideosList.addEventListener('click', (event) => {
  const delBtn = event.target.closest('[data-del-video]');
  if (!delBtn) return;
  const id = delBtn.getAttribute('data-del-video');
  const nextVideos = (siteState.videos || []).filter((v) => v.id !== id);
  persistSiteUpdate({ videos: nextVideos });
});

addClassForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = document.getElementById('newClassTitle').value.trim();
  const meta = document.getElementById('newClassMeta').value.trim();
  const role = document.getElementById('newClassRole').value.trim();
  const desc = document.getElementById('newClassDesc').value.trim();
  if (!title || !meta || !role || !desc) return;

  const nextClasses = [
    ...(siteState.classes || []),
    { id: `class-${Date.now()}`, title, meta, role, desc },
  ];
  addClassForm.reset();
  persistSiteUpdate({ classes: nextClasses });
});

adminClassesList.addEventListener('click', (event) => {
  const delBtn = event.target.closest('[data-del-class]');
  if (!delBtn) return;
  const id = delBtn.getAttribute('data-del-class');
  const nextClasses = (siteState.classes || []).filter((c) => c.id !== id);
  persistSiteUpdate({ classes: nextClasses });
});

saveAdminAllBtn.addEventListener('click', async () => {
  const updatedHours = {};
  adminHoursTable.querySelectorAll('[data-admin-day]').forEach((row) => {
    const dayIdx = Number(row.getAttribute('data-admin-day'));
    updatedHours[dayIdx] = {
      enabled: row.querySelector('.adm-h-enabled').checked,
      start: row.querySelector('.adm-h-start').value || '17:00',
      end: row.querySelector('.adm-h-end').value || '20:00',
    };
  });

  const nextProfile = {
    ...(siteState.profile || {}),
    phone: adminPhoneInput.value.trim(),
    email: adminEmailInput ? adminEmailInput.value.trim() : (siteState.profile?.email || ''),
    locationText: adminLocationInput.value.trim(),
    tricityNote: adminTricityInput.value.trim(),
    headline: adminHeadlineInput.value.trim(),
  };

  await persistSiteUpdate({ weeklyHours: updatedHours, profile: nextProfile });
  adminSaveStatus.textContent = 'Published live.';
});

adminInboxList.addEventListener('change', async (event) => {
  const sel = event.target.closest('[data-lead-status]');
  if (!sel || !serverOnline || !getToken()) return;
  const id = sel.getAttribute('data-lead-status');
  const status = sel.value;
  await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ status }),
  });
  if (adminFullData) {
    adminFullData.inquiries = (adminFullData.inquiries || []).map((i) =>
      i.id === id ? { ...i, status } : i
    );
  }
});

adminInboxList.addEventListener('click', async (event) => {
  const delBtn = event.target.closest('[data-del-inquiry]');
  if (!delBtn) return;
  const id = delBtn.getAttribute('data-del-inquiry');
  if (serverOnline && getToken()) {
    await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    });
  }
  if (adminFullData) {
    adminFullData.inquiries = (adminFullData.inquiries || []).filter((i) => i.id !== id);
  }
  renderAdminInbox();
});

if (syncYoutubeBtn) {
  syncYoutubeBtn.addEventListener('click', async () => {
    if (!serverOnline || !getToken()) return;
    syncYoutubeBtn.disabled = true;
    if (syncYoutubeStatus) syncYoutubeStatus.textContent = 'Checking @Futureguitarist feed...';
    try {
      const res = await fetch('/api/admin/sync-youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: '{}',
      });
      const data = await res.json();
      if (!res.ok) {
        if (syncYoutubeStatus) syncYoutubeStatus.textContent = data.error || 'Could not sync YouTube feed.';
      } else {
        siteState.videos = data.videos;
        renderAdminVideos();
        renderPlaylist();
        if (syncYoutubeStatus) {
          syncYoutubeStatus.textContent =
            data.addedCount > 0
              ? `Synced ${data.addedCount} new video(s) from YouTube!`
              : 'All latest videos are already synced.';
        }
      }
    } catch {
      if (syncYoutubeStatus) syncYoutubeStatus.textContent = 'Network error checking YouTube RSS.';
    } finally {
      syncYoutubeBtn.disabled = false;
    }
  });
}

if (exportEnrollmentsCsvBtn) {
  exportEnrollmentsCsvBtn.addEventListener('click', () => {
    const list = adminFullData?.courseEnrollments || [];
    downloadCsvFile(
      `future-guitarist-sales-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Date', 'Student Name', 'Contact', 'Course', 'Amount INR', 'Method', 'Order ID', 'Payment ID', 'Access Code', 'Status', 'Refund ID'],
      list.map((e) => [
        e.createdAt || '',
        e.name || '',
        e.contact || '',
        e.courseTitle || e.courseId || '',
        e.priceInr || 0,
        e.paymentMethod || '',
        e.razorpayOrderId || '',
        e.razorpayPaymentId || '',
        e.accessCode || '',
        e.status || '',
        e.refundId || '',
      ])
    );
  });
}

if (exportInboxCsvBtn) {
  exportInboxCsvBtn.addEventListener('click', () => {
    const list = adminFullData?.inquiries || [];
    downloadCsvFile(
      `future-guitarist-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Created', 'Name', 'Contact', 'Session Type', 'Day', 'Slot IST', 'Duration', 'Level', 'Status', 'Note'],
      list.map((i) => [
        i.createdAt || '',
        i.name || '',
        i.contact || '',
        i.sessionType || '',
        i.dayLabel || '',
        i.slotLabel || '',
        i.duration || 30,
        i.level || '',
        i.status || 'new',
        i.note || '',
      ])
    );
  });
}

const downloadBackupBtn = document.getElementById('downloadBackupBtn');
if (downloadBackupBtn) {
  downloadBackupBtn.addEventListener('click', async () => {
    if (!serverOnline || !getToken()) return;
    const res = await fetch('/api/admin/backup', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `future-guitarist-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
}

/* ---------- Public Controls ---------- */
const PATH_RECOMMENDATIONS = {
  beginner: {
    html: '<strong>Recommended:</strong> Beginner Guitar Foundation (₹999): master posture, open chords, and your first full Bollywood &amp; acoustic songs in weeks.',
    paHtml: '<strong>ਸਿਫ਼ਾਰਸ਼:</strong> Beginner Guitar Foundation (₹999): ਸਹੀ ਪਕੜ, ਓਪਨ ਕਾਰਡਜ਼ ਤੇ ਪਹਿਲੇ ਬਾਲੀਵੁੱਡ/ਪੰਜਾਬੀ ਗੀਤ ਕਦਮ-ਦਰ-ਕਦਮ ਸਿੱਖੋ।',
    btnLabel: 'Watch Lesson 1 Free →',
    paBtnLabel: 'ਪਹਿਲਾ ਸਬਕ ਮੁਫ਼ਤ ਦੇਖੋ →',
    action: 'course',
    courseId: 'beginner-guitar',
  },
  fingerstyle: {
    html: '<strong>Recommended:</strong> Pair a 1-on-1 Trial (Sector 70 Mohali / Zoom) with <em>Advanced Fingerstyle &amp; Electric Lead</em> to build melody + bass independence.',
    paHtml: '<strong>ਸਿਫ਼ਾਰਸ਼:</strong> 1-on-1 ਟ੍ਰਾਇਲ (ਸੈਕਟਰ 70 ਮੋਹਾਲੀ / Zoom) ਤੇ <em>Advanced Fingerstyle</em> ਨਾਲ ਧੁਨ ਅਤੇ ਬੇਸ ਇਕੱਠੇ ਵਜਾਉਣਾ ਸਿੱਖੋ।',
    btnLabel: 'Book 1-on-1 Trial →',
    paBtnLabel: '1-on-1 ਟ੍ਰਾਇਲ ਬੁੱਕ ਕਰੋ →',
    action: 'contact',
    level: 'Intermediate',
  },
  advanced: {
    html: '<strong>Recommended:</strong> Advanced Fingerstyle &amp; Electric Lead (₹1,999): bends, vibrato, iconic rock solos, and Pracheen Kala Kendra grade readiness.',
    paHtml: '<strong>ਸਿਫ਼ਾਰਸ਼:</strong> Advanced Fingerstyle &amp; Electric Lead (₹1,999): ਸੋਲੋਜ਼, ਵਾਇਬ੍ਰੈਟੋ ਅਤੇ ਪ੍ਰਾਚੀਨ ਕਲਾ ਕੇਂਦਰ ਗ੍ਰੇਡ ਇਮਤਿਹਾਨ ਤਿਆਰੀ।',
    btnLabel: 'Preview Advanced Course →',
    paBtnLabel: 'ਐਡਵਾਂਸਡ ਕੋਰਸ ਦੇਖੋ →',
    action: 'course',
    courseId: 'advanced-guitar',
  },
};

let activePathKey = 'beginner';
function renderPathResult() {
  if (!pathResultText || !pathActionBtn) return;
  const rec = PATH_RECOMMENDATIONS[activePathKey];
  if (!rec) return;
  const isPa = activeLang === 'pa';
  pathResultText.innerHTML = isPa ? rec.paHtml : rec.html;
  pathActionBtn.textContent = isPa ? rec.paBtnLabel : rec.btnLabel;
}

if (pathPills && pathResultText && pathActionBtn) {
  pathPills.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-path]');
    if (!btn) return;
    const key = btn.getAttribute('data-path');
    if (!PATH_RECOMMENDATIONS[key]) return;
    activePathKey = key;
    pathPills.querySelectorAll('[data-path]').forEach((b) => b.classList.toggle('active', b === btn));
    renderPathResult();
    const resultRow = document.getElementById('pathResult');
    if (resultRow) {
      resultRow.classList.remove('is-swapping');
      void resultRow.offsetWidth;
      resultRow.classList.add('is-swapping');
    }
  });

  pathActionBtn.addEventListener('click', () => {
    const rec = PATH_RECOMMENDATIONS[activePathKey];
    if (!rec) return;
    if (rec.action === 'course') {
      const targetCourse =
        (siteState.courses || []).find((c) => c.id === rec.courseId) || (siteState.courses || [])[0];
      if (targetCourse) openCourseModal(targetCourse.id);
    } else {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

filterBar.addEventListener('click', (event) => {
  const btn = event.target.closest('.filter-btn');
  if (!btn) return;
  activeFilter = btn.getAttribute('data-filter');
  visibleVideoLimit = 6;
  filterBar.querySelectorAll('.filter-btn').forEach((b) => {
    const selected = b === btn;
    b.classList.toggle('active', selected);
    b.setAttribute('aria-selected', String(selected));
  });
  renderPlaylist();
});

videoSearchInput.addEventListener('input', (event) => {
  searchQuery = event.target.value;
  renderPlaylist();
});

loadMoreVideosBtn.addEventListener('click', () => {
  visibleVideoLimit += 6;
  renderPlaylist();
});

toggleTabBtn.addEventListener('click', () => {
  const willOpen = tabDrawer.hidden;
  tabDrawer.hidden = !willOpen;
  toggleTabBtn.setAttribute('aria-expanded', String(willOpen));
  toggleTabBtn.textContent = willOpen ? 'Hide Tab Snippet' : 'Show Tab Snippet';
});

// Zero-dependency acoustic Web Audio guitar tuner + Mic Pitch Detector
const tunerMicBtn = document.getElementById('tunerMicBtn');
const tunerMicMeter = document.getElementById('tunerMicMeter');
const micDetectedNote = document.getElementById('micDetectedNote');
const micDetectedFreq = document.getElementById('micDetectedFreq');
const micCentsNeedle = document.getElementById('micCentsNeedle');
const micCentsLabel = document.getElementById('micCentsLabel');

const STANDARD_GUITAR_NOTES = [
  { note: '6 · E2', freq: 82.41 },
  { note: '5 · A2', freq: 110.0 },
  { note: '4 · D3', freq: 146.83 },
  { note: '3 · G3', freq: 196.0 },
  { note: '2 · B3', freq: 246.94 },
  { note: '1 · e4', freq: 329.63 },
];

let tunerCtx = null;
let tunerLoopId = null;
let micStream = null;
let micRafId = null;
let micAnalyser = null;

function stopMicTuner() {
  if (micRafId) {
    cancelAnimationFrame(micRafId);
    micRafId = null;
  }
  if (micStream) {
    micStream.getTracks().forEach((t) => t.stop());
    micStream = null;
  }
  micAnalyser = null;
  if (tunerMicBtn) {
    tunerMicBtn.textContent = 'Mic Tune (Off)';
    tunerMicBtn.classList.remove('active');
  }
  if (tunerMicMeter) tunerMicMeter.hidden = true;
}

function autoCorrelatePitch(buf, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buf.length; i += 1) {
    rms += buf[i] * buf[i];
  }
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.012) return -1;

  let r1 = 0;
  let r2 = buf.length - 1;
  const thres = 0.2;
  for (let i = 0; i < buf.length / 2; i += 1) {
    if (Math.abs(buf[i]) < thres) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < buf.length / 2; i += 1) {
    if (Math.abs(buf[buf.length - i]) < thres) {
      r2 = buf.length - i;
      break;
    }
  }
  const sliced = buf.slice(r1, r2);
  const len = sliced.length;
  if (len < 32) return -1;

  const c = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    let sum = 0;
    for (let j = 0; j < len - i; j += 1) {
      sum += sliced[j] * sliced[j + i];
    }
    c[i] = sum;
  }
  let d = 0;
  while (d + 1 < len && c[d] > c[d + 1]) d += 1;
  let maxVal = -1;
  let maxPos = -1;
  for (let i = d; i < len; i += 1) {
    if (c[i] > maxVal) {
      maxVal = c[i];
      maxPos = i;
    }
  }
  if (maxPos <= 0 || maxVal <= 0) return -1;
  return sampleRate / maxPos;
}

async function startMicTuner() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (tunerStatus) tunerStatus.textContent = 'Microphone access is unavailable in this browser.';
    return;
  }
  stopTunerLoop();
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!tunerCtx) tunerCtx = new AudioCtx();
    if (tunerCtx.state === 'suspended') await tunerCtx.resume();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const src = tunerCtx.createMediaStreamSource(micStream);
    micAnalyser = tunerCtx.createAnalyser();
    micAnalyser.fftSize = 2048;
    src.connect(micAnalyser);

    const buf = new Float32Array(micAnalyser.fftSize);
    if (tunerMicBtn) {
      tunerMicBtn.textContent = 'Mic Tune (Live)';
      tunerMicBtn.classList.add('active');
    }
    if (tunerMicMeter) tunerMicMeter.hidden = false;
    if (tunerStatus) tunerStatus.textContent = 'Pluck any open string clearly near your mic';

    const tick = () => {
      if (!micAnalyser) return;
      micAnalyser.getFloatTimeDomainData(buf);
      const hz = autoCorrelatePitch(buf, tunerCtx.sampleRate);
      if (hz >= 65 && hz <= 440) {
        let nearest = STANDARD_GUITAR_NOTES[0];
        let minDiff = Infinity;
        STANDARD_GUITAR_NOTES.forEach((s) => {
          const diff = Math.abs(1200 * Math.log2(hz / s.freq));
          if (diff < minDiff) {
            minDiff = diff;
            nearest = s;
          }
        });
        const cents = Math.round(1200 * Math.log2(hz / nearest.freq));
        const clamped = Math.max(-50, Math.min(50, cents));
        const pct = 50 + clamped;
        const inTune = Math.abs(cents) <= 5;
        if (micDetectedNote) micDetectedNote.textContent = nearest.note;
        if (micDetectedFreq) micDetectedFreq.textContent = `${hz.toFixed(1)} Hz (Target ${nearest.freq} Hz)`;
        if (micCentsNeedle) {
          micCentsNeedle.style.left = `${pct}%`;
          micCentsNeedle.classList.toggle('is-in-tune', inTune);
        }
        if (micCentsLabel) {
          micCentsLabel.textContent = inTune ? 'In Tune' : `${cents > 0 ? `+${cents}` : cents} cents`;
          micCentsLabel.classList.toggle('is-in-tune', inTune);
        }
      }
      micRafId = requestAnimationFrame(tick);
    };
    tick();
  } catch {
    stopMicTuner();
    if (tunerStatus) tunerStatus.textContent = 'Microphone permission denied. Tap any string below for reference pitch.';
  }
}

if (tunerMicBtn) {
  tunerMicBtn.addEventListener('click', () => {
    if (micStream) stopMicTuner();
    else startMicTuner();
  });
}

function stopTunerLoop() {
  if (tunerLoopId) {
    clearInterval(tunerLoopId);
    tunerLoopId = null;
  }
  if (tunerPegs) {
    tunerPegs.querySelectorAll('.tuner-peg').forEach((p) => p.classList.remove('is-ringing'));
  }
  if (tunerStopBtn) tunerStopBtn.hidden = true;
}

function pluckGuitarTone(freq) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!tunerCtx) tunerCtx = new AudioCtx();
  if (tunerCtx.state === 'suspended') tunerCtx.resume();

  const now = tunerCtx.currentTime;
  const master = tunerCtx.createGain();
  master.gain.setValueAtTime(0.001, now);
  master.gain.exponentialRampToValueAtTime(0.28, now + 0.015);
  master.gain.exponentialRampToValueAtTime(0.0008, now + 2.3);
  master.connect(tunerCtx.destination);

  const filter = tunerCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 6, now);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.4, now + 1.8);
  filter.connect(master);

  [1, 2, 3].forEach((mult, idx) => {
    const osc = tunerCtx.createOscillator();
    osc.type = idx === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq * mult, now);
    const g = tunerCtx.createGain();
    g.gain.setValueAtTime(idx === 0 ? 0.7 : 0.22 / mult, now);
    osc.connect(g);
    g.connect(filter);
    osc.start(now);
    osc.stop(now + 2.4);
  });
}

if (toggleTunerBtn && tunerDrawer) {
  toggleTunerBtn.addEventListener('click', () => {
    const willOpen = tunerDrawer.hidden;
    tunerDrawer.hidden = !willOpen;
    toggleTunerBtn.setAttribute('aria-expanded', String(willOpen));
    toggleTunerBtn.textContent = willOpen ? 'Hide Tuner' : 'Guitar Tuner';
    if (!willOpen) {
      stopTunerLoop();
      stopMicTuner();
    }
  });
}

if (tunerPegs) {
  tunerPegs.addEventListener('click', (event) => {
    const peg = event.target.closest('.tuner-peg');
    if (!peg) return;
    const freq = Number(peg.getAttribute('data-freq'));
    const note = peg.getAttribute('data-note') || '';
    const wasActive = peg.classList.contains('is-ringing');
    stopTunerLoop();
    if (wasActive) {
      if (tunerStatus) tunerStatus.textContent = 'Tap a string to hear its reference pitch (Standard E A D G B E)';
      return;
    }
    peg.classList.add('is-ringing');
    if (tunerStatus) tunerStatus.textContent = `Ringing ${note} (${freq} Hz) · Match your string pitch`;
    if (tunerStopBtn) tunerStopBtn.hidden = false;
    pluckGuitarTone(freq);
    tunerLoopId = setInterval(() => pluckGuitarTone(freq), 2500);
  });
}

if (tunerStopBtn) {
  tunerStopBtn.addEventListener('click', () => {
    stopTunerLoop();
    if (tunerStatus) tunerStatus.textContent = 'Tap a string to hear its reference pitch (Standard E A D G B E)';
  });
}

// Studio Metronome (Web Audio lookahead scheduler + Tap Tempo)
const toggleMetronomeBtn = document.getElementById('toggleMetronomeBtn');
const metronomeDrawer = document.getElementById('metronomeDrawer');
const metroBpmVal = document.getElementById('metroBpmVal');
const metroBpmSlider = document.getElementById('metroBpmSlider');
const metroMinusBtn = document.getElementById('metroMinusBtn');
const metroPlusBtn = document.getElementById('metroPlusBtn');
const metroTapBtn = document.getElementById('metroTapBtn');
const metroToggleBtn = document.getElementById('metroToggleBtn');
const metroSigPills = document.getElementById('metroSigPills');
const metroLeds = document.getElementById('metroLeds');

let metroBpm = 92;
let metroBeats = 4;
let metroRunning = false;
let metroTimerId = null;
let metroBeatIndex = 0;
let metroTaps = [];

function renderMetroLeds(activeBeat = -1) {
  if (!metroLeds) return;
  metroLeds.innerHTML = Array.from({ length: metroBeats }, (_, idx) => {
    const isAccent = idx === 0 ? ' is-accent' : '';
    const isActive = idx === activeBeat ? ' is-lit' : '';
    return `<span class="metro-led${isAccent}${isActive}"></span>`;
  }).join('');
}

function setMetroBpm(next) {
  metroBpm = Math.max(40, Math.min(220, Math.round(next)));
  if (metroBpmVal) metroBpmVal.textContent = String(metroBpm);
  if (metroBpmSlider) metroBpmSlider.value = String(metroBpm);
}

function playMetroClick(isAccent) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!tunerCtx) tunerCtx = new AudioCtx();
  if (tunerCtx.state === 'suspended') tunerCtx.resume();
  const now = tunerCtx.currentTime;
  const osc = tunerCtx.createOscillator();
  const gain = tunerCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(isAccent ? 1240 : 880, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(isAccent ? 0.34 : 0.2, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);
  osc.connect(gain);
  gain.connect(tunerCtx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

function stopMetronome() {
  metroRunning = false;
  if (metroTimerId) {
    clearTimeout(metroTimerId);
    metroTimerId = null;
  }
  metroBeatIndex = 0;
  if (metroToggleBtn) metroToggleBtn.textContent = 'Start Beat';
  renderMetroLeds(-1);
}

function stepMetronome() {
  if (!metroRunning) return;
  const currentBeat = metroBeatIndex % metroBeats;
  playMetroClick(currentBeat === 0);
  renderMetroLeds(currentBeat);
  metroBeatIndex += 1;
  const intervalMs = Math.round(60000 / metroBpm);
  metroTimerId = setTimeout(stepMetronome, intervalMs);
}

if (toggleMetronomeBtn && metronomeDrawer) {
  renderMetroLeds(-1);
  toggleMetronomeBtn.addEventListener('click', () => {
    const willOpen = metronomeDrawer.hidden;
    metronomeDrawer.hidden = !willOpen;
    toggleMetronomeBtn.setAttribute('aria-expanded', String(willOpen));
    toggleMetronomeBtn.textContent = willOpen ? 'Hide Metronome' : 'Metronome';
    if (!willOpen) stopMetronome();
  });
}

if (metroBpmSlider) {
  metroBpmSlider.addEventListener('input', () => setMetroBpm(Number(metroBpmSlider.value)));
}
if (metroMinusBtn) metroMinusBtn.addEventListener('click', () => setMetroBpm(metroBpm - 2));
if (metroPlusBtn) metroPlusBtn.addEventListener('click', () => setMetroBpm(metroBpm + 2));

if (metroTapBtn) {
  metroTapBtn.addEventListener('click', () => {
    const now = performance.now();
    metroTaps = metroTaps.filter((t) => now - t < 2500);
    metroTaps.push(now);
    if (metroTaps.length >= 2) {
      const diffs = [];
      for (let i = 1; i < metroTaps.length; i += 1) {
        diffs.push(metroTaps[i] - metroTaps[i - 1]);
      }
      const avgMs = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      if (avgMs > 200) setMetroBpm(60000 / avgMs);
    }
  });
}

if (metroSigPills) {
  metroSigPills.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-beats]');
    if (!btn) return;
    metroBeats = Number(btn.getAttribute('data-beats')) || 4;
    metroBeatIndex = 0;
    metroSigPills.querySelectorAll('[data-beats]').forEach((b) => b.classList.toggle('active', b === btn));
    renderMetroLeds(-1);
  });
}

if (metroToggleBtn) {
  metroToggleBtn.addEventListener('click', () => {
    if (metroRunning) {
      stopMetronome();
    } else {
      metroRunning = true;
      metroBeatIndex = 0;
      metroToggleBtn.textContent = 'Stop Beat';
      stepMetronome();
    }
  });
}

// Interactive SVG Chord Fretboard + Acoustic Strum Synth
const toggleChordBtn = document.getElementById('toggleChordBtn');
const chordDrawer = document.getElementById('chordDrawer');
const chordTitleEl = document.getElementById('chordTitle');
const chordPills = document.getElementById('chordPills');
const fretboardStage = document.getElementById('fretboardStage');
const strumChordBtn = document.getElementById('strumChordBtn');

const OPEN_STRING_FREQS = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];
const CHORD_LIBRARY = {
  Em: { title: 'Em · E Minor (Open Acoustic)', frets: [0, 2, 2, 0, 0, 0], fingers: ['', '2', '3', '', '', ''] },
  Am: { title: 'Am · A Minor (Dil To Bachcha Hai Ji)', frets: [-1, 0, 2, 2, 1, 0], fingers: ['', '', '2', '3', '1', ''] },
  C: { title: 'C · C Major (Pehle Bhi Main)', frets: [-1, 3, 2, 0, 1, 0], fingers: ['', '3', '2', '', '1', ''] },
  G: { title: 'G · G Major (Open Strumming)', frets: [3, 2, 0, 0, 0, 3], fingers: ['2', '1', '', '', '', '3'] },
  D: { title: 'D · D Major (Bright Acoustic)', frets: [-1, -1, 0, 2, 3, 2], fingers: ['', '', '', '1', '3', '2'] },
  F: { title: 'F · F Major (First Full Barre)', frets: [1, 3, 3, 2, 1, 1], fingers: ['1', '3', '4', '2', '1', '1'], barre: 1 },
  Bm: { title: 'Bm · B Minor (Bollywood Ballad Barre)', frets: [-1, 2, 4, 4, 3, 2], fingers: ['', '1', '3', '4', '2', '1'], barre: 2 },
  B: { title: 'B · B Major (Radiohead Creep Turn)', frets: [-1, 2, 4, 4, 4, 2], fingers: ['', '1', '2', '3', '4', '1'], barre: 2 },
  Cm: { title: 'Cm · C Minor (Haunting Borrowed IV)', frets: [-1, 3, 5, 5, 4, 3], fingers: ['', '1', '3', '4', '2', '1'], barre: 3 },
};
let activeChordKey = 'Em';

function renderChordDiagram(key) {
  const cfg = CHORD_LIBRARY[key];
  if (!cfg || !fretboardStage) return;
  activeChordKey = key;
  if (chordTitleEl) chordTitleEl.textContent = cfg.title;

  const strNames = ['E', 'A', 'D', 'G', 'B', 'e'];
  const yRows = [26, 46, 66, 86, 106, 126];
  const fretX = [60, 145, 230, 315, 400, 485];

  const stringLines = yRows
    .map((y, idx) => {
      const thick = (2.6 - idx * 0.32).toFixed(2);
      const name = strNames[idx];
      const fretVal = cfg.frets[idx];
      const marker = fretVal === -1 ? '×' : fretVal === 0 ? '○' : '';
      const markerColor = fretVal === -1 ? '#9e978c' : 'var(--accent)';
      return `
        <text x="14" y="${y + 4}" fill="var(--text-dim)" font-size="11" font-weight="600">${name}</text>
        <text x="40" y="${y + 4}" fill="${markerColor}" font-size="12" font-weight="700" text-anchor="middle">${marker}</text>
        <line class="fret-string" data-str="${idx}" x1="60" y1="${y}" x2="485" y2="${y}" stroke="rgba(220,210,195,0.42)" stroke-width="${thick}" />
      `;
    })
    .join('');

  const fretLines = fretX
    .map((x, idx) => {
      const w = idx === 0 ? 5 : 1.5;
      const col = idx === 0 ? 'var(--text)' : 'rgba(220,210,195,0.22)';
      const num = idx > 0 ? `<text x="${x - 42}" y="148" fill="var(--text-dim)" font-size="10" text-anchor="middle">Fret ${idx}</text>` : '';
      return `<line x1="${x}" y1="20" x2="${x}" y2="132" stroke="${col}" stroke-width="${w}" />${num}`;
    })
    .join('');

  const barreSvg = cfg.barre
    ? `<rect x="${fretX[cfg.barre] - 50}" y="${cfg.frets[0] > 0 ? 18 : 38}" width="16" height="${cfg.frets[0] > 0 ? 116 : 96}" rx="8" fill="color-mix(in srgb, var(--accent) 45%, transparent)" stroke="var(--accent)" stroke-width="1.5" />`
    : '';

  const dotsSvg = cfg.frets
    .map((fret, idx) => {
      if (fret <= 0) return '';
      const cx = fretX[fret] - 42;
      const cy = yRows[idx];
      const finger = cfg.fingers[idx] || '';
      return `
        <circle class="fret-dot" data-str="${idx}" cx="${cx}" cy="${cy}" r="10.5" fill="var(--accent)" />
        <text x="${cx}" y="${cy + 3.5}" fill="var(--btn-on-accent)" font-size="10.5" font-weight="700" text-anchor="middle">${finger}</text>
      `;
    })
    .join('');

  fretboardStage.innerHTML = `
    <svg class="fretboard-svg" viewBox="0 0 510 156" role="img" aria-label="${cfg.title}">
      <rect x="60" y="20" width="425" height="112" rx="4" fill="rgba(42,26,18,0.45)" />
      ${fretLines}
      ${stringLines}
      ${barreSvg}
      ${dotsSvg}
    </svg>
  `;
}

function pulseFretString(strIdx) {
  if (!fretboardStage) return;
  fretboardStage.querySelectorAll(`[data-str="${strIdx}"]`).forEach((el) => {
    const cls = el.classList.contains('fret-string') ? 'is-vibrating' : 'is-plucked';
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 460);
  });
}

function strumActiveChord() {
  const cfg = CHORD_LIBRARY[activeChordKey];
  if (!cfg) return;
  let step = 0;
  cfg.frets.forEach((fret, strIdx) => {
    if (fret < 0) return;
    const freq = OPEN_STRING_FREQS[strIdx] * Math.pow(2, fret / 12);
    setTimeout(() => {
      pluckGuitarTone(freq);
      pulseFretString(strIdx);
    }, step * 36);
    step += 1;
  });
}

if (toggleChordBtn && chordDrawer) {
  const labModeTabs = document.getElementById('labModeTabs');
  const labPaneChords = document.getElementById('labPaneChords');
  const labPaneSongbook = document.getElementById('labPaneSongbook');
  const labPaneSargam = document.getElementById('labPaneSargam');
  const songbookPills = document.getElementById('songbookPills');
  const songbookStrum = document.getElementById('songbookStrum');
  const songbookCapo = document.getElementById('songbookCapo');
  const songbookChordChips = document.getElementById('songbookChordChips');
  const syncSongBpmBtn = document.getElementById('syncSongBpmBtn');
  const learnSongbookBtn = document.getElementById('learnSongbookBtn');
  const sargamThaatPills = document.getElementById('sargamThaatPills');
  const playSargamBtn = document.getElementById('playSargamBtn');

  const SONGBOOK_TRACKS = {
    punjabi: {
      label: 'Punjabi Pop Groove',
      title: 'Punjabi Acoustic Progression (Capo Fret 2)',
      capo: 'Capo: Fret 2',
      strum: 'Strum: D · D U · U D U',
      bpm: 96,
      chords: ['Am', 'F', 'G', 'Em'],
    },
    pehle: {
      label: 'Pehle Bhi Main',
      title: 'Pehle Bhi Main (Acoustic Chords)',
      capo: 'Capo: None',
      strum: 'Strum: D · D U · U D U',
      bpm: 88,
      chords: ['Em', 'D', 'C', 'Bm'],
    },
    gulabi: {
      label: 'Gulabi Aankhen',
      title: 'Gulabi Aankhen (Rock / Unplugged)',
      capo: 'Capo: None',
      strum: 'Strum: D U D U · D U',
      bpm: 112,
      chords: ['Am', 'G', 'F', 'Em'],
    },
    dilto: {
      label: 'Dil To Bachcha Hai Ji',
      title: 'Dil To Bachcha Hai Ji (Unplugged)',
      capo: 'Capo: Fret 1',
      strum: 'Strum: D · U D U · D',
      bpm: 84,
      chords: ['Am', 'D', 'G', 'C'],
    },
    creep: {
      label: 'Radiohead · Creep',
      title: 'Radiohead · Creep (Alt-Rock Progression)',
      capo: 'Capo: None',
      strum: 'Arpeggio: E-A-D-G-B-G · Dynamic Mute',
      bpm: 92,
      chords: ['G', 'B', 'C', 'Cm'],
    },
  };

  const SARGAM_THAATS = {
    bilawal: {
      title: 'Raga Bilawal · Shuddha Swaras (C Scale)',
      notes: [
        { swara: 'Sa', strIdx: 4, fret: 1, root: true },
        { swara: 'Re', strIdx: 4, fret: 3 },
        { swara: 'Ga', strIdx: 5, fret: 0 },
        { swara: 'Ma', strIdx: 5, fret: 1 },
        { swara: 'Pa', strIdx: 5, fret: 3 },
        { swara: 'Dha', strIdx: 5, fret: 5 },
        { swara: 'Ni', strIdx: 5, fret: 7 },
        { swara: "Sa'", strIdx: 5, fret: 8, root: true },
      ],
    },
    yaman: {
      title: 'Raga Yaman (Kalyan) · Tivra Ma (PKK Exam Favorite)',
      notes: [
        { swara: 'Sa', strIdx: 4, fret: 1, root: true },
        { swara: 'Re', strIdx: 4, fret: 3 },
        { swara: 'Ga', strIdx: 5, fret: 0 },
        { swara: "Ma'", strIdx: 5, fret: 2 },
        { swara: 'Pa', strIdx: 5, fret: 3 },
        { swara: 'Dha', strIdx: 5, fret: 5 },
        { swara: 'Ni', strIdx: 5, fret: 7 },
        { swara: "Sa'", strIdx: 5, fret: 8, root: true },
      ],
    },
    bhairavi: {
      title: 'Raga Bhairavi · Komal Re, Ga, Dha, Ni',
      notes: [
        { swara: 'Sa', strIdx: 4, fret: 1, root: true },
        { swara: 're', strIdx: 4, fret: 2 },
        { swara: 'ga', strIdx: 4, fret: 4 },
        { swara: 'Ma', strIdx: 5, fret: 1 },
        { swara: 'Pa', strIdx: 5, fret: 3 },
        { swara: 'dha', strIdx: 5, fret: 4 },
        { swara: 'ni', strIdx: 5, fret: 6 },
        { swara: "Sa'", strIdx: 5, fret: 8, root: true },
      ],
    },
  };

  let activeLabMode = 'chords';
  let activeSongKey = 'punjabi';
  let activeThaatKey = 'bilawal';

  function renderSongbookCard() {
    const song = SONGBOOK_TRACKS[activeSongKey];
    if (!song) return;
    if (songbookPills && !songbookPills.innerHTML) {
      songbookPills.innerHTML = Object.entries(SONGBOOK_TRACKS)
        .map(
          ([k, s]) =>
            `<button type="button" class="filter-btn${k === activeSongKey ? ' active' : ''}" data-song-key="${k}">${s.label}</button>`
        )
        .join('');
    }
    if (songbookStrum) songbookStrum.textContent = song.strum;
    if (songbookCapo) songbookCapo.textContent = `${song.capo} · ${song.bpm} BPM`;
    if (syncSongBpmBtn) syncSongBpmBtn.textContent = `Sync ${song.bpm} BPM`;
    if (songbookChordChips) {
      songbookChordChips.innerHTML = song.chords
        .map(
          (ch, idx) =>
            `<button type="button" class="filter-btn${idx === 0 ? ' active' : ''}" data-song-chord="${ch}">${ch}</button>`
        )
        .join('');
    }
    renderChordDiagram(song.chords[0]);
    if (chordTitleEl) chordTitleEl.textContent = song.title;
  }

  function renderSargamFretboard(activeIdx = -1) {
    const thaat = SARGAM_THAATS[activeThaatKey];
    if (!thaat || !fretboardStage) return;
    if (chordTitleEl) chordTitleEl.textContent = thaat.title;

    const fretX = [56, 114, 172, 230, 288, 346, 404, 462, 520];
    const strY = [26, 46, 66, 86, 106, 126];
    const strNames = ['E', 'A', 'D', 'G', 'B', 'e'];

    const stringsSvg = strY
      .map(
        (y, idx) => `
        <text x="14" y="${y + 4}" fill="var(--text-dim)" font-size="11" font-weight="600">${strNames[idx]}</text>
        <line class="fret-string" data-str="${idx}" x1="56" y1="${y}" x2="520" y2="${y}" stroke="rgba(220,210,195,${idx >= 4 ? '0.68' : '0.3'})" stroke-width="${(2.5 - idx * 0.3).toFixed(2)}" />
      `
      )
      .join('');

    const fretsSvg = fretX
      .map((x, idx) => {
        const w = idx === 0 ? 5 : 1.5;
        const col = idx === 0 ? 'var(--text)' : 'rgba(220,210,195,0.22)';
        const label = idx > 0 ? `<text x="${x - 29}" y="148" fill="var(--text-dim)" font-size="10" text-anchor="middle">${idx}</text>` : '';
        return `<line x1="${x}" y1="20" x2="${x}" y2="132" stroke="${col}" stroke-width="${w}" />${label}`;
      })
      .join('');

    const nodesSvg = thaat.notes
      .map((n, idx) => {
        const cx = n.fret === 0 ? 40 : fretX[n.fret] - 29;
        const cy = strY[n.strIdx];
        const freq = (OPEN_STRING_FREQS[n.strIdx] * Math.pow(2, n.fret / 12)).toFixed(2);
        const isLit = idx === activeIdx;
        const fill = isLit ? '#22c55e' : n.root ? 'var(--accent)' : 'var(--text)';
        const textFill = isLit ? '#ffffff' : 'var(--btn-on-accent)';
        return `
          <g class="sargam-node" data-note-freq="${freq}" data-note-idx="${idx}" style="cursor:pointer">
            <circle cx="${cx}" cy="${cy}" r="11.5" fill="${fill}" />
            <text x="${cx}" y="${cy + 3.5}" fill="${textFill}" font-size="10" font-weight="700" text-anchor="middle">${n.swara}</text>
          </g>
        `;
      })
      .join('');

    fretboardStage.innerHTML = `
      <svg class="fretboard-svg" viewBox="0 0 540 156" role="img" aria-label="${escHtml(thaat.title)}">
        <rect x="56" y="20" width="464" height="112" rx="4" fill="rgba(42,26,18,0.45)" />
        ${fretsSvg}
        ${stringsSvg}
        ${nodesSvg}
      </svg>
    `;
  }

  function setLabMode(mode) {
    activeLabMode = mode;
    if (labModeTabs) {
      labModeTabs.querySelectorAll('[data-lab-mode]').forEach((b) => {
        const sel = b.getAttribute('data-lab-mode') === mode;
        b.classList.toggle('active', sel);
        b.setAttribute('aria-selected', String(sel));
      });
    }
    if (labPaneChords) labPaneChords.hidden = mode !== 'chords';
    if (labPaneSongbook) labPaneSongbook.hidden = mode !== 'songbook';
    if (labPaneSargam) labPaneSargam.hidden = mode !== 'sargam';
    if (strumChordBtn) strumChordBtn.hidden = mode === 'sargam';
    if (playSargamBtn) playSargamBtn.hidden = mode !== 'sargam';

    if (mode === 'chords') renderChordDiagram(activeChordKey);
    else if (mode === 'songbook') renderSongbookCard();
    else renderSargamFretboard(-1);
  }

  renderChordDiagram(activeChordKey);
  toggleChordBtn.addEventListener('click', () => {
    const willOpen = chordDrawer.hidden;
    chordDrawer.hidden = !willOpen;
    toggleChordBtn.setAttribute('aria-expanded', String(willOpen));
    toggleChordBtn.textContent = willOpen ? 'Hide Fretboard Lab' : 'Fretboard Lab';
  });

  if (labModeTabs) {
    labModeTabs.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-lab-mode]');
      if (!btn) return;
      setLabMode(btn.getAttribute('data-lab-mode'));
    });
  }

  if (songbookPills) {
    songbookPills.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-song-key]');
      if (!btn) return;
      activeSongKey = btn.getAttribute('data-song-key');
      songbookPills.querySelectorAll('[data-song-key]').forEach((b) => b.classList.toggle('active', b === btn));
      renderSongbookCard();
      strumActiveChord();
    });
  }

  if (songbookChordChips) {
    songbookChordChips.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-song-chord]');
      if (!btn) return;
      const ch = btn.getAttribute('data-song-chord');
      songbookChordChips.querySelectorAll('[data-song-chord]').forEach((b) => b.classList.toggle('active', b === btn));
      renderChordDiagram(ch);
      if (chordTitleEl) chordTitleEl.textContent = `${SONGBOOK_TRACKS[activeSongKey].title} · ${ch}`;
      strumActiveChord();
    });
  }

  if (syncSongBpmBtn) {
    syncSongBpmBtn.addEventListener('click', () => {
      const song = SONGBOOK_TRACKS[activeSongKey];
      if (!song) return;
      setMetroBpm(song.bpm);
      if (metronomeDrawer && toggleMetronomeBtn) {
        metronomeDrawer.hidden = false;
        toggleMetronomeBtn.setAttribute('aria-expanded', 'true');
        toggleMetronomeBtn.textContent = 'Hide Metronome';
      }
      if (!metroRunning && metroToggleBtn) metroToggleBtn.click();
    });
  }

  if (learnSongbookBtn) {
    learnSongbookBtn.addEventListener('click', () => {
      const song = SONGBOOK_TRACKS[activeSongKey];
      if (song && noteInput) noteInput.value = `Want to learn songbook track: ${song.title}`;
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => nameInput?.focus(), 350);
    });
  }

  if (sargamThaatPills) {
    sargamThaatPills.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-thaat]');
      if (!btn) return;
      activeThaatKey = btn.getAttribute('data-thaat');
      sargamThaatPills.querySelectorAll('[data-thaat]').forEach((b) => b.classList.toggle('active', b === btn));
      renderSargamFretboard(-1);
    });
  }

  if (fretboardStage) {
    fretboardStage.addEventListener('click', (event) => {
      const node = event.target.closest('.sargam-node');
      if (!node || activeLabMode !== 'sargam') return;
      const freq = Number(node.getAttribute('data-note-freq'));
      const idx = Number(node.getAttribute('data-note-idx'));
      if (freq > 0) {
        renderSargamFretboard(idx);
        pluckGuitarTone(freq);
        setTimeout(() => {
          if (activeLabMode === 'sargam') renderSargamFretboard(-1);
        }, 420);
      }
    });
  }

  if (playSargamBtn) {
    playSargamBtn.addEventListener('click', () => {
      const thaat = SARGAM_THAATS[activeThaatKey];
      if (!thaat) return;
      thaat.notes.forEach((n, idx) => {
        const freq = OPEN_STRING_FREQS[n.strIdx] * Math.pow(2, n.fret / 12);
        setTimeout(() => {
          if (activeLabMode !== 'sargam') return;
          renderSargamFretboard(idx);
          pluckGuitarTone(freq);
          if (idx === thaat.notes.length - 1) {
            setTimeout(() => {
              if (activeLabMode === 'sargam') renderSargamFretboard(-1);
            }, 450);
          }
        }, idx * 290);
      });
    });
  }
}

// First Guitar Buyer Guide Helper (Students & Parents)
const buyerAgePills = document.getElementById('buyerAgePills');
const buyerBudgetPills = document.getElementById('buyerBudgetPills');
const buyerResultText = document.getElementById('buyerResultText');
const buyerAskBtn = document.getElementById('buyerAskBtn');

let buyerAgeKey = 'kids';
let buyerBudgetKey = 'starter';

const BUYER_RECOMMENDATIONS = {
  'kids:starter': {
    en: '<strong>Pick 38-inch Short Scale Acoustic (~₹4,200–₹6,000):</strong> Lighter string tension for young fingers (e.g. Kadence Frontier / Vault EA20 38"). Come to Trial #1 empty-handed and test Davinder’s studio guitars first!',
    pa: '<strong>38-ਇੰਚ ਸ਼ਾਰਟ ਸਕੇਲ ਅਕੌਸਟਿਕ (~₹4,200–₹6,000):</strong> ਬੱਚਿਆਂ ਦੀਆਂ ਉਂਗਲਾਂ ਲਈ ਹਲਕੀ ਟੈਂਸ਼ਨ (ਜਿਵੇਂ Kadence/Vault 38")। ਪਹਿਲੀ ਟ੍ਰਾਇਲ ਕਲਾਸ ਲਈ ਬਿਨਾਂ ਗਿਟਾਰ ਆਓ, ਸਟੂਡੀਓ ਵਿੱਚ ਗਿਟਾਰ ਮੌਜੂਦ ਹਨ!',
  },
  'kids:value': {
    en: '<strong>Pick 38-inch or Yamaha FS100C / F280 (~₹7,500–₹10,500):</strong> Clean fretboard action, zero fret buzz, and lasts through Pracheen Kala Kendra junior diplomas.',
    pa: '<strong>38-ਇੰਚ ਜਾਂ Yamaha FS100C / F280 (~₹7,500–₹10,500):</strong> ਸਾਫ਼ ਫ੍ਰੈੱਟਬੋਰਡ ਅਤੇ ਪ੍ਰਾਚੀਨ ਕਲਾ ਕੇਂਦਰ ਡਿਪਲੋਮੇ ਤੱਕ ਵਧੀਆ ਸਾਥ।',
  },
  'kids:electric': {
    en: '<strong>3/4 Short-Scale Strat or Ibanez GRGM Mikro (~₹13,000+):</strong> Great for kids inspired by rock solos. Book a 15-min call before ordering an amp!',
    pa: '<strong>3/4 ਸ਼ਾਰਟ-ਸਕੇਲ Strat ਜਾਂ Ibanez Mikro (~₹13,000+):</strong> ਰਾਕ ਸੋਲੋਜ਼ ਸਿੱਖਣ ਵਾਲੇ ਬੱਚਿਆਂ ਲਈ ਵਧੀਆ। ਖਰੀਦਣ ਤੋਂ ਪਹਿਲਾਂ ਕਾਲ ਕਰੋ।',
  },
  'adult:starter': {
    en: '<strong>Pick 40-inch Cutaway Acoustic (~₹4,500–₹6,500):</strong> Solid starter tone with easy upper-fret reach (Juarez/Kadence). Have Davinder inspect neck action on your first studio visit.',
    pa: '<strong>40-ਇੰਚ ਕਟਅਵੇ ਅਕੌਸਟਿਕ (~₹4,500–₹6,500):</strong> ਸ਼ੁਰੂਆਤੀ ਅਭਿਆਸ ਲਈ ਵਧੀਆ ਆਵਾਜ਼। ਪਹਿਲੀ ਕਲਾਸ ਵਿੱਚ ਦਵਿੰਦਰ ਸਰ ਤੋਂ ਗਿਟਾਰ ਚੈੱਕ ਕਰਵਾਓ।',
  },
  'adult:value': {
    en: '<strong>Pick Yamaha F280 / F310 or Cort AD810 (~₹7,500–₹11,000):</strong> Sector 70 studio top choice in India for warm acoustic chords, fingerstyle clarity, and lasting tuning stability.',
    pa: '<strong>Yamaha F280 / F310 ਜਾਂ Cort AD810 (~₹7,500–₹11,000):</strong> ਅਕੌਸਟਿਕ ਤੇ ਫਿੰਗਰਸਟਾਈਲ ਲਈ ਸਭ ਤੋਂ ਭਰੋਸੇਮੰਦ ਭਾਰਤੀ ਚੋਣ।',
  },
  'adult:electric': {
    en: '<strong>Pick Yamaha Pacifica 012 / Squier Sonic + 10W Practice Amp (~₹18,000 combo):</strong> Versatile HSS/SSS pickup tone for Bollywood rock solos and Metallica covers.',
    pa: '<strong>Yamaha Pacifica 012 / Squier Sonic + 10W ਐਂਪ:</strong> ਬਾਲੀਵੁੱਡ ਰਾਕ ਅਤੇ ਇਲੈਕਟ੍ਰਿਕ ਸੋਲੋਜ਼ ਲਈ ਸ਼ਾਨਦਾਰ।',
  },
};

function renderBuyerGuide() {
  if (!buyerResultText) return;
  const item = BUYER_RECOMMENDATIONS[`${buyerAgeKey}:${buyerBudgetKey}`];
  if (!item) return;
  buyerResultText.innerHTML = activeLang === 'pa' ? item.pa : item.en;
  if (buyerAskBtn) {
    buyerAskBtn.textContent = activeLang === 'pa' ? 'ਖਰੀਦਣ ਤੋਂ ਪਹਿਲਾਂ ਦਵਿੰਦਰ ਸਰ ਨੂੰ ਪੁੱਛੋ →' : 'Ask Davinder Before Buying →';
  }
}

renderBuyerGuide();

if (buyerAgePills) {
  buyerAgePills.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-buyer-age]');
    if (!btn) return;
    buyerAgeKey = btn.getAttribute('data-buyer-age');
    buyerAgePills.querySelectorAll('[data-buyer-age]').forEach((b) => b.classList.toggle('active', b === btn));
    renderBuyerGuide();
  });
}

if (buyerBudgetPills) {
  buyerBudgetPills.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-buyer-budget]');
    if (!btn) return;
    buyerBudgetKey = btn.getAttribute('data-buyer-budget');
    buyerBudgetPills.querySelectorAll('[data-buyer-budget]').forEach((b) => b.classList.toggle('active', b === btn));
    renderBuyerGuide();
  });
}

if (buyerAskBtn) {
  buyerAskBtn.addEventListener('click', () => {
    if (noteInput) {
      noteInput.value = `Need guitar buying advice (${buyerAgeKey === 'kids' ? 'Kids 6-11' : 'Teen/Adult'}, budget: ${buyerBudgetKey})`;
    }
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => nameInput?.focus(), 350);
  });
}

if (chordPills) {
  chordPills.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-chord]');
    if (!btn) return;
    const key = btn.getAttribute('data-chord');
    chordPills.querySelectorAll('[data-chord]').forEach((b) => b.classList.toggle('active', b === btn));
    renderChordDiagram(key);
    strumActiveChord();
  });
}

if (strumChordBtn) {
  strumChordBtn.addEventListener('click', strumActiveChord);
}

learnThisSongBtn.addEventListener('click', () => {
  const video = (siteState.videos || []).find((v) => v.id === activeId);
  if (video) noteInput.value = `Want to learn: ${video.title}`;
  document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => nameInput.focus(), 350);
});

sessionTypePills.addEventListener('click', (event) => {
  const btn = event.target.closest('.type-pill');
  if (!btn) return;
  selectedSessionType = btn.getAttribute('data-type');
  selectedDuration = Number(btn.getAttribute('data-duration'));
  selectedIsOnline = btn.getAttribute('data-online') === 'true';
  videoPlatformWrap.hidden = !selectedIsOnline;
  sessionTypePills.querySelectorAll('.type-pill').forEach((b) => b.classList.toggle('active', b === btn));
});

platformPills.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-platform]');
  if (!btn) return;
  selectedPlatform = btn.getAttribute('data-platform');
  platformPills.querySelectorAll('[data-platform]').forEach((b) => b.classList.toggle('active', b === btn));
});

levelPills.addEventListener('click', (event) => {
  const btn = event.target.closest('.level-pill');
  if (!btn) return;
  selectedLevel = btn.getAttribute('data-level');
  levelPills.querySelectorAll('.level-pill').forEach((b) => b.classList.toggle('active', b === btn));
});

function setPublicTheme(themeName) {
  try {
    localStorage.setItem(VISITOR_THEME_KEY, themeName);
  } catch {
    // ignore storage errors
  }
  applyThemeAndLayout();
}

[publicThemeSwitch, mobileThemeSwitch].forEach((container) => {
  if (!container) return;
  container.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-public-theme]');
    if (!btn) return;
    setPublicTheme(btn.getAttribute('data-public-theme'));
  });
});

function toggleLanguage() {
  activeLang = activeLang === 'en' ? 'pa' : 'en';
  try {
    localStorage.setItem(LANG_KEY, activeLang);
  } catch {
    // ignore storage errors
  }
  applyCopyAndLanguage();
  renderSlotGrid();
}

// Legal Policies Modal (Razorpay & Compliance)
const legalModal = document.getElementById('legalModal');
const legalModalBackdrop = document.getElementById('legalModalBackdrop');
const closeLegalModalBtn = document.getElementById('closeLegalModalBtn');
const legalModalTitle = document.getElementById('legalModalTitle');
const legalModalBody = document.getElementById('legalModalBody');

const LEGAL_COPY = {
  terms: {
    title: 'Terms of Service',
    html: '<p>Course access is licensed for personal practice on up to 2 browser devices per student code. Sharing, re-uploading, or redistributing private course videos or PDF tabs is prohibited.</p><h4>Classes & Scheduling</h4><p>Sector 70 Mohali home studio and online Zoom/Meet slots must be booked using genuine contact details. Rescheduling requires at least 4 hours notice in IST.</p>',
  },
  privacy: {
    title: 'Privacy Policy',
    html: '<p>Student and parent names, phone/WhatsApp numbers, and skill goals are collected solely to schedule guitar trial sessions, share Google Meet/Zoom links, or deliver purchased course access codes.</p><p>Exact studio house details in Sector 70, Mohali are shared privately upon confirmed booking. Contact details are never sold or shared with third-party marketers.</p>',
  },
  refunds: {
    title: 'Refund & Cancellation Policy',
    html: '<p>Every paid course includes a free Lesson 1 preview before purchase. If you face technical issues or are dissatisfied within 7 days of purchasing a course (before downloading tabs or completing live bonus classes), contact Davinder via WhatsApp or phone for a review or full refund within 5 to 7 business days via the original payment method.</p>',
  },
};

function openLegalModal(kind) {
  const doc = LEGAL_COPY[kind];
  if (!doc || !legalModal) return;
  legalModalTitle.textContent = doc.title;
  legalModalBody.innerHTML = doc.html;
  legalModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLegalModal() {
  if (!legalModal) return;
  legalModal.hidden = true;
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-legal]').forEach((btn) => {
  btn.addEventListener('click', () => openLegalModal(btn.getAttribute('data-legal')));
});
if (legalModalBackdrop) legalModalBackdrop.addEventListener('click', closeLegalModal);
if (closeLegalModalBtn) closeLegalModalBtn.addEventListener('click', closeLegalModal);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && legalModal && !legalModal.hidden) closeLegalModal();
});

langToggleBtn.addEventListener('click', toggleLanguage);
mobileLangBtn.addEventListener('click', () => {
  toggleLanguage();
  mobileDrawer.hidden = true;
});

menuBtn.addEventListener('click', () => {
  const open = !mobileDrawer.hidden;
  mobileDrawer.hidden = open;
  menuBtn.setAttribute('aria-expanded', String(!open));
});

mobileDrawer.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    mobileDrawer.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  });
});

// Scroll Reveal Observer
let revealObserver = null;
function observeReveals() {
  const targets = document.querySelectorAll(
    '#sectionsMount .section-header, #sectionsMount .path-finder, #sectionsMount .course-card, #sectionsMount .exp-item, #sectionsMount .scheduler-card, #sectionsMount .classes-photo'
  );
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
  }

  targets.forEach((el, idx) => {
    if (!el.classList.contains('reveal-el')) {
      el.classList.add('reveal-el');
      el.style.setProperty('--reveal-delay', `${(idx % 4) * 55}ms`);
    }
    if (!el.classList.contains('is-visible')) {
      revealObserver.observe(el);
    }
  });
}

// Ambient Stage Dust / Snow Particles Canvas (default off on mobile for battery & smoothness)
let particlesActive = window.innerWidth > 680;
let sparkBoostUntil = 0;
function pulseStudioSpark() {
  sparkBoostUntil = performance.now() + 1400;
}

function initStudioParticles() {
  const canvas = document.getElementById('studioParticles');
  if (!canvas || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (!particlesActive) canvas.style.opacity = '0';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const flakes = Array.from({ length: 34 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.9 + Math.random() * 1.9,
    vy: 0.18 + Math.random() * 0.42,
    vx: (Math.random() - 0.5) * 0.28,
    alpha: 0.22 + Math.random() * 0.5,
  }));

  function frame() {
    ctx.clearRect(0, 0, w, h);
    if (particlesActive) {
      const boosting = performance.now() < sparkBoostUntil;
      const mult = boosting ? 2.6 : 1;
      const theme = document.documentElement.getAttribute('data-theme');
      const isRain = theme === 'obsidian-rain';
      const isLight = theme === 'warm-parchment' || theme === 'rosewood-forest';
      const baseRgb = boosting
        ? isRain
          ? '143, 180, 217'
          : '223, 166, 66'
        : isRain
          ? '172, 198, 228'
          : isLight
            ? '120, 82, 42'
            : '240, 232, 220';
      flakes.forEach((f) => {
        if (isRain) {
          f.y += (f.vy * 4.4 + 0.9) * (boosting ? 1.8 : 1);
          f.x -= 0.42 * (boosting ? 1.6 : 1);
        } else {
          f.y += f.vy * mult;
          f.x += f.vx * mult + Math.sin(f.y * 0.012) * 0.15;
        }
        if (f.y > h + 16) {
          f.y = -16;
          f.x = Math.random() * w;
        }
        if (f.x < -12) f.x = w + 12;
        if (f.x > w + 12) f.x = -12;
        if (isRain) {
          const dropLen = 9 + f.r * 5.2;
          ctx.beginPath();
          ctx.moveTo(f.x, f.y);
          ctx.lineTo(f.x - 1.8, f.y + dropLen);
          ctx.strokeStyle = `rgba(${baseRgb}, ${boosting ? Math.min(0.65, f.alpha * 0.85) : f.alpha * 0.46})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, boosting ? f.r * 1.25 : f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${baseRgb}, ${boosting ? Math.min(0.88, f.alpha + 0.25) : f.alpha})`;
          ctx.fill();
        }
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function initScrollIndicators() {
  const headerEl = document.querySelector('.header');
  const updateProgress = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    if (headerEl) headerEl.style.setProperty('--scroll-progress', pct.toFixed(4));
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });

  const navLinks = [
    ['listen', navListen],
    ['courses', navCourses],
    ['classes', navClasses],
    ['contact', navContact],
  ];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach(([key, link]) => {
            if (link) link.classList.toggle('is-in-view', key === id);
          });
        });
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );
    navLinks.forEach(([key]) => {
      const sec = document.getElementById(key);
      if (sec) io.observe(sec);
    });
  }
}

function animateHeroStats() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const targets = document.querySelectorAll('.hero-proof-bar strong');
  if (!targets.length) return;
  const specs = [
    { el: targets[0], end: 1.1, decimals: 1, suffix: 'K+' },
    { el: targets[1], end: 93, decimals: 0, suffix: '' },
    { el: targets[2], end: 97.7, decimals: 1, suffix: 'K+' },
  ];
  const duration = 900;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    specs.forEach(({ el, end, decimals, suffix }) => {
      if (!el) return;
      const val = end * eased;
      el.textContent = `${decimals > 0 ? val.toFixed(decimals) : Math.round(val)}${suffix}`;
    });
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Floating Studio Command Dock
function initStudioDock() {
  const dock = document.getElementById('studioDock');
  const form = document.getElementById('studioDockForm');
  const input = document.getElementById('studioDockInput');
  const resultsEl = document.getElementById('studioDockResults');
  const fxBtn = document.getElementById('dockFxToggle');
  if (!dock || !form || !input || !resultsEl) return;

  if (fxBtn) {
    fxBtn.setAttribute('aria-pressed', String(particlesActive));
    const lbl = fxBtn.querySelector('span');
    if (lbl) lbl.textContent = particlesActive ? 'FX On' : 'FX Off';
    fxBtn.addEventListener('click', () => {
      particlesActive = !particlesActive;
      fxBtn.setAttribute('aria-pressed', String(particlesActive));
      const lbl = fxBtn.querySelector('span');
      if (lbl) lbl.textContent = particlesActive ? 'FX On' : 'FX Off';
      else fxBtn.textContent = particlesActive ? 'FX On' : 'FX Off';
      const canvas = document.getElementById('studioParticles');
      if (canvas) canvas.style.opacity = particlesActive ? '1' : '0';
    });
  }

  function runDockAction(cmd) {
    resultsEl.hidden = true;
    input.value = '';
    if (cmd === 'chords') {
      document.getElementById('listen')?.scrollIntoView({ behavior: 'smooth' });
      if (chordDrawer && chordDrawer.hidden && toggleChordBtn) toggleChordBtn.click();
      return;
    }
    if (cmd === 'tuner') {
      document.getElementById('listen')?.scrollIntoView({ behavior: 'smooth' });
      if (tunerDrawer && tunerDrawer.hidden && toggleTunerBtn) toggleTunerBtn.click();
      return;
    }
    if (cmd === 'courses') {
      document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (cmd === 'book') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => nameInput?.focus(), 350);
    }
  }

  dock.querySelectorAll('[data-dock-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => runDockAction(btn.getAttribute('data-dock-cmd')));
  });

  function buildDockMatches(qRaw) {
    const q = qRaw.trim().toLowerCase();
    if (!q) return [];
    const items = [];
    Object.keys(CHORD_LIBRARY).forEach((key) => {
      const ch = CHORD_LIBRARY[key];
      if (key.toLowerCase() === q || ch.title.toLowerCase().includes(q)) {
        items.push({ label: `Strum ${ch.title}`, tag: 'Chord', run: () => {
          document.getElementById('listen')?.scrollIntoView({ behavior: 'smooth' });
          if (chordDrawer && chordDrawer.hidden && toggleChordBtn) toggleChordBtn.click();
          document.querySelector('[data-lab-mode="chords"]')?.click();
          chordPills?.querySelector(`[data-chord="${key}"]`)?.click();
        }});
      }
    });
    (siteState.videos || []).forEach((v) => {
      if (v.title.toLowerCase().includes(q) || (v.categories || []).join(' ').toLowerCase().includes(q)) {
        items.push({ label: v.title, tag: 'Cover', run: () => {
          document.getElementById('listen')?.scrollIntoView({ behavior: 'smooth' });
          loadVideo(v.id, true);
        }});
      }
    });
    (siteState.courses || []).forEach((c) => {
      if (c.title.toLowerCase().includes(q) || (c.level || '').toLowerCase().includes(q)) {
        items.push({ label: `${c.title} (${formatPriceInr(c.priceInr)})`, tag: 'Course', run: () => openCourseModal(c.id) });
      }
    });
    if ('book trial call zoom meet classes'.includes(q)) {
      items.push({ label: 'Book a Trial Class or 15-Min Call', tag: 'Schedule', run: () => runDockAction('book') });
    }
    return items.slice(0, 5);
  }

  let currentMatches = [];
  input.addEventListener('input', () => {
    currentMatches = buildDockMatches(input.value);
    if (!currentMatches.length) {
      resultsEl.hidden = true;
      return;
    }
    resultsEl.innerHTML = currentMatches
      .map((m, idx) => `<button type="button" class="dock-result-item" data-dock-idx="${idx}"><span>${m.label}</span><span class="dock-result-tag">${m.tag}</span></button>`)
      .join('');
    resultsEl.hidden = false;
  });

  resultsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-dock-idx]');
    if (!btn) return;
    const match = currentMatches[Number(btn.getAttribute('data-dock-idx'))];
    if (match) match.run();
    resultsEl.hidden = true;
    input.value = '';
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (currentMatches.length > 0) {
      currentMatches[0].run();
      resultsEl.hidden = true;
      input.value = '';
      return;
    }
    if (chordDrawer && chordDrawer.hidden && toggleChordBtn) {
      runDockAction('chords');
    } else {
      strumActiveChord();
    }
  });

  document.addEventListener('click', (event) => {
    if (!dock.contains(event.target)) resultsEl.hidden = true;
  });
}

// Boot + YouTube Speed / A-B Riff Looper + PWA Service Worker
const toggleLooperBtn = document.getElementById('toggleLooperBtn');
const looperDrawer = document.getElementById('looperDrawer');
const looperSpeedPills = document.getElementById('looperSpeedPills');
const loopSetABtn = document.getElementById('loopSetABtn');
const loopSetBBtn = document.getElementById('loopSetBBtn');
const loopClearBtn = document.getElementById('loopClearBtn');
const loopRangeBadge = document.getElementById('loopRangeBadge');

let ytPlayer = null;
let ytApiLoading = false;
let looperSpeed = 1;
let loopA = null;
let loopB = null;
let loopTimerId = null;

function formatMmSs(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateLoopBadge() {
  if (!loopRangeBadge) return;
  if (loopA !== null && loopB !== null && loopB > loopA) {
    loopRangeBadge.textContent = `Looping ${formatMmSs(loopA)} -> ${formatMmSs(loopB)} (${looperSpeed}x)`;
  } else if (loopA !== null) {
    loopRangeBadge.textContent = `Start A: ${formatMmSs(loopA)} · Play & click Set B`;
  } else {
    loopRangeBadge.textContent = `Speed ${looperSpeed}x · Play video to mark A/B`;
  }
}

function resetLooperState() {
  loopA = null;
  loopB = null;
  looperSpeed = 1;
  if (loopTimerId) {
    clearInterval(loopTimerId);
    loopTimerId = null;
  }
  if (looperSpeedPills) {
    looperSpeedPills.querySelectorAll('[data-speed]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-speed') === '1'));
  }
  ytPlayer = null;
  updateLoopBadge();
}

function ensureYtApiScript() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  return new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      resolve();
    };
    if (!ytApiLoading) {
      ytApiLoading = true;
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }
  });
}

function attachYtPlayer() {
  const frameEl = document.getElementById('ytStageIframe');
  if (!frameEl || !(window.YT && window.YT.Player)) return;
  try {
    ytPlayer = new window.YT.Player('ytStageIframe', {
      events: {
        onReady: () => {
          if (looperSpeed !== 1 && ytPlayer?.setPlaybackRate) {
            ytPlayer.setPlaybackRate(looperSpeed);
          }
        },
      },
    });
  } catch {
    ytPlayer = null;
  }
}

if (toggleLooperBtn && looperDrawer) {
  toggleLooperBtn.addEventListener('click', async () => {
    const willOpen = looperDrawer.hidden;
    looperDrawer.hidden = !willOpen;
    toggleLooperBtn.setAttribute('aria-expanded', String(willOpen));
    toggleLooperBtn.textContent = willOpen ? 'Hide Loop / Speed' : 'Loop / Speed';
    if (willOpen) {
      if (!document.getElementById('ytStageIframe') && activeId) {
        loadVideo(activeId, true);
      }
      await ensureYtApiScript();
      attachYtPlayer();
    }
  });
}

if (looperSpeedPills) {
  looperSpeedPills.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-speed]');
    if (!btn) return;
    looperSpeed = Number(btn.getAttribute('data-speed')) || 1;
    looperSpeedPills.querySelectorAll('[data-speed]').forEach((b) => b.classList.toggle('active', b === btn));
    if (!document.getElementById('ytStageIframe') && activeId) {
      loadVideo(activeId, true);
    }
    await ensureYtApiScript();
    if (!ytPlayer) attachYtPlayer();
    if (ytPlayer?.setPlaybackRate) ytPlayer.setPlaybackRate(looperSpeed);
    updateLoopBadge();
  });
}

if (loopSetABtn) {
  loopSetABtn.addEventListener('click', () => {
    if (!ytPlayer?.getCurrentTime) {
      if (loopRangeBadge) loopRangeBadge.textContent = 'Start video first, then click Set A.';
      return;
    }
    loopA = ytPlayer.getCurrentTime();
    if (loopB !== null && loopB <= loopA) loopB = null;
    updateLoopBadge();
  });
}

if (loopSetBBtn) {
  loopSetBBtn.addEventListener('click', () => {
    if (!ytPlayer?.getCurrentTime) {
      if (loopRangeBadge) loopRangeBadge.textContent = 'Start video first, then click Set B.';
      return;
    }
    const nowSec = ytPlayer.getCurrentTime();
    if (loopA === null) loopA = Math.max(0, nowSec - 6);
    loopB = Math.max(loopA + 1, nowSec);
    if (loopTimerId) clearInterval(loopTimerId);
    loopTimerId = setInterval(() => {
      if (!ytPlayer?.getCurrentTime || loopA === null || loopB === null) return;
      const t = ytPlayer.getCurrentTime();
      if (t >= loopB || t < loopA - 0.5) {
        ytPlayer.seekTo(loopA, true);
      }
    }, 220);
    ytPlayer.seekTo(loopA, true);
    updateLoopBadge();
  });
}

if (loopClearBtn) {
  loopClearBtn.addEventListener('click', () => {
    loopA = null;
    loopB = null;
    if (loopTimerId) {
      clearInterval(loopTimerId);
      loopTimerId = null;
    }
    updateLoopBadge();
  });
}

(async function init() {
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
  const origin = window.location.origin;
  const canonicalEl = document.querySelector('link[rel="canonical"]');
  const ogUrlEl = document.querySelector('meta[property="og:url"]');
  if (canonicalEl && canonicalEl.getAttribute('href')?.includes('__CANONICAL_ORIGIN__')) {
    canonicalEl.setAttribute('href', `${origin}/`);
  }
  if (ogUrlEl && ogUrlEl.getAttribute('content')?.includes('__CANONICAL_ORIGIN__')) {
    ogUrlEl.setAttribute('content', `${origin}/`);
  }
  initStudioParticles();
  initStudioDock();
  initScrollIndicators();
  animateHeroStats();
  await fetchPublicSite();
  renderPublicSite();
  observeReveals();
  connectLiveStream();
  handleRoute();
  const h = window.location.hash;
  if (h && h !== '#admin' && h !== '#top') {
    const target = document.querySelector(h);
    if (target) {
      target.scrollIntoView({ behavior: 'auto' });
      target.querySelectorAll('.reveal-el').forEach((el) => el.classList.add('is-visible'));
    }
  }
})();
