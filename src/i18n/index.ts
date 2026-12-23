import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { LocaleCode } from '@/types/domain';

/**
 * Initial translations for English (en), Urdu (ur - RTL), Hindi (hi), and Telugu (te).
 * NOTE: Urdu, Hindi, and Telugu translations are provided as accurate initial drafts
 * and should undergo human linguistic review by SDI Hyderabad before public launch.
 */
const resources = {
  en: {
    translation: {
      brand: {
        name: 'SDI Ummeed Hyderabad',
        org: 'Sunni Dawate Islami Hyderabad',
        tagline: 'Discover Your Potential. Find Your Direction. Build Your Future.',
      },
      nav: {
        home: 'Home',
        about: 'About',
        mission: 'Mission & Vision',
        programmes: 'Programmes',
        guidance: 'Career Guidance',
        explorer: 'Career Explorer',
        mentorship: 'Mentorship',
        events: 'Events',
        resources: 'Resources',
        team: 'Our Team',
        contact: 'Contact',
        login: 'Login',
        register: 'Register',
        dashboard: 'My Portal',
      },
      hero: {
        badge: 'Hyderabad • Gen Z Student Ecosystem',
        title: 'Your Future. Your Skills. Your Story.',
        subtitle:
          "Discover what you're good at, explore exciting career paths, connect with mentors and build a future that feels right for you.",
        ctaRegister: 'Start Your Journey',
        ctaExplore: 'Explore Careers',
        ctaAssessment: 'Take Career Assessment',
      },
      common: {
        sampleNotice: 'Sample preview content — replace with official SDI Hyderabad details prior to launch.',
        loading: 'Loading...',
        save: 'Save Changes',
        cancel: 'Cancel',
        submit: 'Submit',
        logout: 'Sign Out',
        exportCsv: 'Export CSV',
        printPdf: 'Print / Save PDF',
        viewAll: 'View All',
        search: 'Search...',
        rtlNote: '',
      },
      roles: {
        super_admin: 'Super Admin',
        admin: 'Branch Admin',
        professor: 'Professor',
        mentor: 'Career Guider / Mentor',
        student: 'Student',
        parent: 'Parent / Guardian',
      },
    },
  },
  ur: {
    translation: {
      brand: {
        name: 'ایس ڈی آئی امید حیدرآباد',
        org: 'سنی دعوت اسلامی حیدرآباد',
        tagline: 'اپنی صلاحیت پہچانیں۔ درست سمت تلاش کریں۔ اپنا مستقبل بنائیں۔',
      },
      nav: {
        home: 'صفحہ اول',
        about: 'ہمارے بارے میں',
        mission: 'مشن اور وژن',
        programmes: 'پروگرامز',
        guidance: 'کیرئیر رہنمائی',
        explorer: 'کیرئیر ایکسپلورر',
        mentorship: 'رہنمائی و سرپرستی',
        events: 'تقریبات',
        resources: 'تعلیمی وسائل',
        team: 'ہماری ٹیم',
        contact: 'رابطہ کریں',
        login: 'لاگ ان',
        register: 'رجسٹریشن',
        dashboard: 'میرا پورٹل',
      },
      hero: {
        badge: 'حیدرآباد • طلبہ کا جدید ڈیجیٹل پلیٹ فارم',
        title: 'آپ کا مستقبل۔ آپ کا ہنر۔ آپ کی کہانی۔',
        subtitle:
          'جانیں کہ آپ کس چیز میں بہتر ہیں، دلچسپ کیرئیر راہیں دریافت کریں، مینٹرز سے جڑیں اور اپنے لیے درست مستقبل بنائیں۔',
        ctaRegister: 'اپنا سفر شروع کریں',
        ctaExplore: 'کیرئیر تلاش کریں',
        ctaAssessment: 'کیرئیر ٹیسٹ شروع کریں',
      },
      common: {
        sampleNotice: 'نمونہ مواد — لانچ سے قبل سرکاری معلومات شامل کریں۔ (انسانی نظرثانی درکار)',
        loading: 'لوڈ ہو رہا ہے...',
        save: 'محفوظ کریں',
        cancel: 'منسوخ کریں',
        submit: 'جمع کریں',
        logout: 'لاگ آؤٹ',
        exportCsv: 'CSV برآمد کریں',
        printPdf: 'پرنٹ / PDF محفوظ کریں',
        viewAll: 'سب دیکھیں',
        search: 'تلاش کریں...',
        rtlNote: 'اردو ترجمہ ابتدائی ہے، انسانی نظرثانی تجویز کی جاتی ہے۔',
      },
      roles: {
        super_admin: 'سپر ایڈمن',
        admin: 'برانچ ایڈمن',
        professor: 'پروفیسر',
        mentor: 'کیرئیر گائیڈر / مینٹر',
        student: 'طالب علم',
        parent: 'والدین / سرپرست',
      },
    },
  },
  hi: {
    translation: {
      brand: {
        name: 'एसडीआई उम्मीद हैदराबाद',
        org: 'सुन्नी दावते इस्लामी हैदराबाद',
        tagline: 'अपनी क्षमता पहचानें। सही दिशा खोजें। अपना भविष्य बनाएं।',
      },
      nav: {
        home: 'होम',
        about: 'परिचय',
        mission: 'मिशन और विज़न',
        programmes: 'कार्यक्रम',
        guidance: 'करियर मार्गदर्शन',
        explorer: 'करियर एक्सप्लोरर',
        mentorship: 'मेंटरशिप',
        events: 'कार्यक्रम एवं कार्यशालाएं',
        resources: 'शैक्षणिक संसाधन',
        team: 'हमारी टीम',
        contact: 'संपर्क करें',
        login: 'लॉगिन',
        register: 'पंजीकरण',
        dashboard: 'मेरा पोर्टल',
      },
      hero: {
        badge: 'हैदराबाद • Gen Z छात्र मंच',
        title: 'आपका भविष्य। आपका कौशल। आपकी कहानी।',
        subtitle:
          'पहचानें कि आप किस क्षेत्र में बेहतर हैं, रोमांचक करियर पथ देखें, मेंटर्स से जुड़ें और अपने लिए सही भविष्य बनाएं।',
        ctaRegister: 'अपनी यात्रा शुरू करें',
        ctaExplore: 'करियर देखें',
        ctaAssessment: 'करियर मूल्यांकन करें',
      },
      common: {
        sampleNotice: 'नमूना सामग्री — लॉन्च से पहले आधिकारिक विवरण अपडेट करें।',
        loading: 'लोड हो रहा है...',
        save: 'सहेजें',
        cancel: 'रद्द करें',
        submit: 'जमा करें',
        logout: 'लॉग आउट',
        exportCsv: 'CSV डाउनलोड',
        printPdf: 'प्रिंट / PDF सहेजें',
        viewAll: 'सभी देखें',
        search: 'खोजें...',
        rtlNote: '',
      },
      roles: {
        super_admin: 'सुपर एडमिन',
        admin: 'ब्रांच एडमिन',
        professor: 'प्रोफेसर',
        mentor: 'करियर गाइडर / मेंटर',
        student: 'छात्र',
        parent: 'अभिभावक',
      },
    },
  },
  te: {
    translation: {
      brand: {
        name: 'ఎస్‌డిఐ ఉమ్మీద్ హైదరాబాద్',
        org: 'సున్నీ దావతే ఇస్లామీ హైదరాబాద్',
        tagline: 'మీ సామర్థ్యాన్ని గుర్తించండి. సరైన దిశను కనుగొనండి. మీ భవిష్యత్తును నిర్మించుకోండి.',
      },
      nav: {
        home: 'హోమ్',
        about: 'గురించి',
        mission: 'లక్ష్యం & దృక్పథం',
        programmes: 'కార్యక్రమాలు',
        guidance: 'కెరీర్ మార్గదర్శనం',
        explorer: 'కెరీర్ ఎక్స్‌ప్లోరర్',
        mentorship: 'మెంటార్‌షిప్',
        events: 'ఈవెంట్స్',
        resources: 'విద్యా వనరులు',
        team: 'మా బృందం',
        contact: 'సంప్రదించండి',
        login: 'లాగిన్',
        register: 'నమోదు',
        dashboard: 'నా పోర్టల్',
      },
      hero: {
        badge: 'హైదరాబాద్ • Gen Z విద్యార్థి వేదిక',
        title: 'మీ భవిష్యత్తు. మీ నైపుణ్యాలు. మీ కథ.',
        subtitle:
          'మీ బలాలను గుర్తించండి, ఆసక్తికరమైన కెరీర్ మార్గాలను అన్వేషించండి, మెంటార్లతో కలవండి మరియు మీకు సరైన భవిష్యత్తును నిర్మించుకోండి.',
        ctaRegister: 'మీ ప్రయాణం ప్రారంభించండి',
        ctaExplore: 'కెరీర్‌లను చూడండి',
        ctaAssessment: 'అసెస్‌మెంట్ ప్రారంభించండి',
      },
      common: {
        sampleNotice: 'నమూనా కంటెంట్ — లాంచ్‌కు ముందు అధికారిక వివరాలతో నవీకరించండి.',
        loading: 'లోడ్ అవుతోంది...',
        save: 'సేవ్ చేయండి',
        cancel: 'రద్దు చేయండి',
        submit: 'సమర్పించండి',
        logout: 'లాగ్ అవుట్',
        exportCsv: 'CSV ఎగుమతి',
        printPdf: 'ప్రింట్ / PDF సేవ్',
        viewAll: 'అన్నీ చూడండి',
        search: 'వెతకండి...',
        rtlNote: '',
      },
      roles: {
        super_admin: 'సూపర్ అడ్మిన్',
        admin: 'బ్రాంచ్ అడ్మిన్',
        professor: 'ప్రొఫెసర్',
        mentor: 'కెరీర్ గైడర్ / మెంటార్',
        student: 'విద్యార్థి',
        parent: 'తల్లిదండ్రులు / సంరక్షకుడు',
      },
    },
  },
};

export function applyDocumentDirection(lang: LocaleCode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }
}

const savedLang = (typeof localStorage !== 'undefined'
  ? (localStorage.getItem('sdi_ummeed_lang') as LocaleCode | null)
  : null) ?? 'en';

i18n.use(initReactI18next).init({
  resources,
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

applyDocumentDirection(savedLang);

export function changeAppLanguage(lang: LocaleCode): void {
  void i18n.changeLanguage(lang);
  applyDocumentDirection(lang);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('sdi_ummeed_lang', lang);
  }
}

export const SUPPORTED_LANGUAGES: Array<{ code: LocaleCode; label: string; native: string; dir: 'ltr' | 'rtl' }> = [
  { code: 'en', label: 'English', native: 'English', dir: 'ltr' },
  { code: 'ur', label: 'Urdu', native: 'اردو', dir: 'rtl' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', dir: 'ltr' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', dir: 'ltr' },
];

export default i18n;
