import { LanguageCode } from '../types';

export interface TrendingLocaleStrings {
  navTrending: string;
  navTrendingShort: string;
  searchPlaceholderMobile: string;
  triggerTagsLabel: string;
  searchDisclaimerNote: string;
  teaserTitle: string;
  teaserSubtitle: string;
  openAllProof: string;
}

export const TRENDING_COPY: Record<LanguageCode, TrendingLocaleStrings> = {
  en: {
    navTrending: 'Most Talked',
    navTrendingShort: 'Talked',
    searchPlaceholderMobile: 'Search job or pain...',
    triggerTagsLabel: 'Filter by trigger:',
    searchDisclaimerNote:
      'See jobs commonly linked with these disease triggers — general preventive guidance & assumptions only, not a diagnosis.',
    teaserTitle: 'Most Talked & Verified Proof',
    teaserSubtitle:
      'Real discussions curated from Reddit worker forums, public health news, and official WHO, ILO & CDC/NIOSH reports.',
    openAllProof: 'View all forums & proof',
  },
  ta: {
    navTrending: 'அதிகம் பேசப்பட்டவை',
    navTrendingShort: 'ஆதாரம்',
    searchPlaceholderMobile: 'வேலை அல்லது வலி தேடுக...',
    triggerTagsLabel: 'காரணியால் வடிகட்டு:',
    searchDisclaimerNote:
      'இந்த நோய் காரணிகளுடன் தொடர்புடைய பணிகளைப் பாருங்கள் — இவை பொதுவான தடுப்பு அனுமானங்கள் மட்டுமே, மருத்துவ நோய் கண்டறிதல் அல்ல.',
    teaserTitle: 'அதிகம் பேசப்பட்டவை & சான்றுகள்',
    teaserSubtitle:
      'Reddit மன்றங்கள், செய்திகள் மற்றும் WHO, ILO & CDC/NIOSH அதிகாரப்பூர்வ அறிக்கைகளிலிருந்து தொகுக்கப்பட்ட தகவல்கள்.',
    openAllProof: 'அனைத்து சான்றுகளையும் பார்',
  },
  te: {
    navTrending: 'ఎక్కువ చర్చించినవి',
    navTrendingShort: 'ఆధారాలు',
    searchPlaceholderMobile: 'ఉద్యోగం లేదా నొప్పి వెతకండి...',
    triggerTagsLabel: 'ట్రిగ్గర్‌తో ఫిల్టర్:',
    searchDisclaimerNote:
      'ఈ వ్యాధి కారకాలతో ముడిపడి ఉన్న ఉద్యోగాలను చూడండి — ఇవి సాధారణ నివారణ అంచనాలు మాత్రమే, వైద్య నిర్ధారణ కాదు.',
    teaserTitle: 'ఎక్కువ చర్చించినవి & ఆధారాలు',
    teaserSubtitle:
      'Reddit ఫోరమ్‌లు, వార్తలు మరియు WHO, ILO & CDC/NIOSH నివేదికల నుండి సేకరించిన వాస్తవ చర్చలు.',
    openAllProof: 'అన్ని ఆధారాలు చూడండి',
  },
  hi: {
    navTrending: 'सर्वाधिक चर्चित',
    navTrendingShort: 'चर्चित',
    searchPlaceholderMobile: 'काम या दर्द खोजें...',
    triggerTagsLabel: 'ट्रिगर से फ़िल्टर:',
    searchDisclaimerNote:
      'इन रोग ट्रिगर्स से जुड़ी नौकरियाँ देखें — ये केवल सामान्य रोकथाम के अनुमान हैं, कोई चिकित्सीय निदान नहीं।',
    teaserTitle: 'सर्वाधिक चर्चित और प्रमाण',
    teaserSubtitle:
      'Reddit फ़ोरम, स्वास्थ्य समाचार और आधिकारिक WHO, ILO व CDC/NIOSH रिपोर्ट से संकलित वास्तविक चर्चाएँ।',
    openAllProof: 'सभी फ़ोरम व प्रमाण देखें',
  },
  es: {
    navTrending: 'Más Hablado',
    navTrendingShort: 'Foros',
    searchPlaceholderMobile: 'Buscar empleo o dolor...',
    triggerTagsLabel: 'Filtrar por riesgo:',
    searchDisclaimerNote:
      'Ve empleos asociados a estos factores de riesgo — son supuestos preventivos generales, no un diagnóstico médico.',
    teaserTitle: 'Lo Más Hablado y Pruebas',
    teaserSubtitle:
      'Debates reales de Reddit, noticias de salud y estudios oficiales de la OMS, OIT y CDC/NIOSH.',
    openAllProof: 'Ver todos los foros y pruebas',
  },
  fr: {
    navTrending: 'Plus Discuté',
    navTrendingShort: 'Forums',
    searchPlaceholderMobile: 'Métier ou douleur...',
    triggerTagsLabel: 'Filtrer par facteur :',
    searchDisclaimerNote:
      'Découvrez les métiers liés à ces déclencheurs — il s’agit d’hypothèses préventives générales, pas d’un diagnostic.',
    teaserTitle: 'Sujets les Plus Discutés & Preuves',
    teaserSubtitle:
      'Discussions réelles sur Reddit, actualités santé et rapports officiels OMS, OIT et CDC/NIOSH.',
    openAllProof: 'Voir tous les forums et preuves',
  },
  ar: {
    navTrending: 'الأكثر تداولاً',
    navTrendingShort: 'تداولاً',
    searchPlaceholderMobile: 'ابحث عن وظيفة أو ألم...',
    triggerTagsLabel: 'تصفية حسب المحفز:',
    searchDisclaimerNote:
      'اطلع على الوظائف المرتبطة عادة بهذه المحفزات — هذه افتراضات وقائية عامة وليست تشخيصاً طبياً.',
    teaserTitle: 'الأكثر تداولاً والأدلة الموثقة',
    teaserSubtitle:
      'نقاشات حقيقية من منتديات Reddit والأخبار الصحية وتقارير منظمة الصحة العالمية وILO وCDC/NIOSH.',
    openAllProof: 'عرض جميع المنتديات والأدلة',
  },
  pt: {
    navTrending: 'Mais Falado',
    navTrendingShort: 'Fóruns',
    searchPlaceholderMobile: 'Buscar cargo ou dor...',
    triggerTagsLabel: 'Filtrar por fator:',
    searchDisclaimerNote:
      'Veja empregos ligados a esses gatilhos — são suposições preventivas gerais, não um diagnóstico médico.',
    teaserTitle: 'Mais Falado & Provas',
    teaserSubtitle:
      'Discussões reais do Reddit, notícias de saúde e relatórios oficiais da OMS, OIT e CDC/NIOSH.',
    openAllProof: 'Ver todos os fóruns e provas',
  },
  bn: {
    navTrending: 'সর্বাধিক আলোচিত',
    navTrendingShort: 'আলোচিত',
    searchPlaceholderMobile: 'কাজ বা ব্যথা খুঁজুন...',
    triggerTagsLabel: 'ট্রিগার অনুযায়ী ফিল্টার:',
    searchDisclaimerNote:
      'এই রোগের ঝুঁকির সাথে যুক্ত কাজগুলি দেখুন — এগুলি সাধারণ প্রতিরোধমূলক ধারণা মাত্র, চিকিৎসা নির্ণয় নয়।',
    teaserTitle: 'সর্বাধিক আলোচিত ও প্রমাণ',
    teaserSubtitle:
      'Reddit ফোরাম, স্বাস্থ্য সংবাদ এবং WHO, ILO ও CDC/NIOSH রিপোর্ট থেকে সংগৃহীত বাস্তব আলোচনা।',
    openAllProof: 'সব ফোরাম ও প্রমাণ দেখুন',
  },
  mr: {
    navTrending: 'सर्वाधिक चर्चित',
    navTrendingShort: 'चर्चित',
    searchPlaceholderMobile: 'काम किंवा वेदना शोधा...',
    triggerTagsLabel: 'ट्रिगरनुसार फिल्टर:',
    searchDisclaimerNote:
      'या आजारांच्या कारणांशी जोडलेली कामे पहा — हे केवळ सामान्य प्रतिबंधात्मक अंदाज आहेत, वैद्यकीय निदान नाही.',
    teaserTitle: 'सर्वाधिक चर्चित आणि पुरावे',
    teaserSubtitle:
      'Reddit मंच, आरोग्य बातम्या आणि WHO, ILO व CDC/NIOSH अहवालांमधून संकलित वास्तविक चर्चा.',
    openAllProof: 'सर्व मंच आणि पुरावे पहा',
  },
};
