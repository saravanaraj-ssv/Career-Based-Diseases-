import { useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { REAL_PHOTOS } from '../data/mediaAssets';
import { LanguageCode, HazardId } from '../types';

interface SwipeCardDeckProps {
  lang: LanguageCode;
  title: string;
  subtitle: string;
  ctaLabel: string;
  onExploreHazard: (hazard: HazardId) => void;
  onOpenJob: (occId: string) => void;
}

interface SlideText {
  riskBadge: string;
  headline: string;
  fix: string;
}

const FILTER_JOBS_LABEL: Record<LanguageCode, string> = {
  en: 'Filter jobs',
  ta: 'பணிகளை வடிகட்டு',
  te: 'ఉద్యోగాలను ఫిల్టర్ చేయి',
  hi: 'नौकरियां फ़िल्टर करें',
  es: 'Filtrar empleos',
  fr: 'Filtrer les métiers',
  ar: 'تصفية الوظائف',
  pt: 'Filtrar empregos',
  bn: 'কাজ ফিল্টার করুন',
  mr: 'कामे फिल्टर करा',
};

const SLIDE_TEXTS: Record<string, Record<LanguageCode, SlideText>> = {
  desk: {
    en: { riskBadge: 'L3–L5 Spine Risk', headline: 'Sitting 8+ hrs compresses lower discs 2.7×', fix: 'Stand 2 min every 45 min + lumbar support' },
    ta: { riskBadge: 'L3–L5 முதுகு ஆபத்து', headline: '8+ மணிநேர உட்கார்வு கீழ் முதுகை 2.7× அழுத்துகிறது', fix: '45 நிமிடங்களுக்கு 2 நிமிடம் எழுந்து நிற்கவும் + முதுகு தலையணை' },
    te: { riskBadge: 'L3–L5 వెన్ను ప్రమాదం', headline: '8+ గంటలు కూర్చోవడం వెన్ను డిస్క్‌లపై 2.7× ఒత్తిడి', fix: 'ప్రతి 45 నిమిషాలకు 2 నిమి. నిలబడండి + లంబార్ సపోర్ట్' },
    hi: { riskBadge: 'L3–L5 रीढ़ जोखिम', headline: '8+ घंटे बैठने से निचली डिस्क पर 2.7× दबाव', fix: 'हर 45 मिनट पर 2 मिनट खड़े हों + लंबर सपोर्ट' },
    es: { riskBadge: 'Riesgo lumbar L3–L5', headline: 'Estar sentado 8+ h comprime los discos 2.7×', fix: 'Levántate 2 min cada 45 min + soporte lumbar' },
    fr: { riskBadge: 'Risque lombaire L3–L5', headline: 'Rester assis 8h+ comprime les disques 2.7×', fix: 'Se lever 2 min toutes les 45 min + soutien lombaire' },
    ar: { riskBadge: 'خطر العمود الفقري L3–L5', headline: 'الجلوس أكثر من 8 ساعات يضغط الأقراص 2.7×', fix: 'قف دقيقتين كل 45 دقيقة + وسادة دعم أسفل الظهر' },
    pt: { riskBadge: 'Risco lombar L3–L5', headline: 'Sentar 8+ h comprime os discos em 2.7×', fix: 'Levante 2 min a cada 45 min + apoio lombar' },
    bn: { riskBadge: 'L3–L5 মেরুদণ্ড ঝুঁকি', headline: '৮+ ঘণ্টা বসে থাকলে ডিস্কে ২.৭× চাপ পড়ে', fix: 'প্রতি ৪৫ মিনিটে ২ মিনিট দাঁড়ান + লাম্বার সাপোর্ট' },
    mr: { riskBadge: 'L3–L5 मणका धोका', headline: '८+ तास बसल्याने खालच्या चकतीवर २.७× दाब', fix: 'दर ४५ मिनिटांनी २ मिनिटे उभे रहा + लंबर सपोर्ट' },
  },
  construction: {
    en: { riskBadge: 'Silent Lung Risk', headline: 'Invisible silica dust scars air sacs permanently', fix: 'Mist before cutting + fitted N95 / P100 mask' },
    ta: { riskBadge: 'நுரையீரல் ஆபத்து', headline: 'கண்ணுக்கு தெரியாத சிலிக்கா தூசி நுரையீரலை சேதப்படுத்தும்', fix: 'வெட்டும் முன் நீர் தெளிக்கவும் + N95 / P100 மாஸ்க்' },
    te: { riskBadge: 'ఊపిరితిత్తుల ప్రమాదం', headline: 'కనిపించని సిలికా దుమ్ము ఊపిరితిత్తులను దెబ్బతీస్తుంది', fix: 'కోసే ముందు నీరు చల్లండి + N95 / P100 మాస్క్' },
    hi: { riskBadge: 'फेफड़ों का छिपा जोखिम', headline: 'अदृश्य सिलिका धूल फेफड़ों को स्थायी नुकसान पहुंचाती है', fix: 'काटने से पहले पानी छिड़कें + फिटेड N95 / P100 मास्क' },
    es: { riskBadge: 'Riesgo pulmonar', headline: 'El polvo de sílice daña los pulmones de forma permanente', fix: 'Humedece antes de cortar + mascarilla N95 / P100' },
    fr: { riskBadge: 'Risque pulmonaire', headline: 'La poussière de silice abîme les poumons durablement', fix: 'Humidifier avant de couper + masque N95 / P100' },
    ar: { riskBadge: 'خطر صامت على الرئتين', headline: 'غبار السيليكا غير المرئي يتلف الحويصلات الهوائية', fix: 'رش الماء قبل القطع + كمامة N95 / P100 محكمة' },
    pt: { riskBadge: 'Risco pulmonar', headline: 'A poeira de sílica danifica os pulmões para sempre', fix: 'Umedeça antes de cortar + máscara N95 / P100' },
    bn: { riskBadge: 'ফুসফুসের নীরব ঝুঁকি', headline: 'অদৃশ্য সিলিকা ধুলা ফুসফুসের স্থায়ী ক্ষতি করে', fix: 'কাটার আগে জল ছেটান + N95 / P100 মাস্ক' },
    mr: { riskBadge: 'फुफ्फुसाचा सुप्त धोका', headline: 'अदृश्य सिलिका धूळ फुफ्फुसांना कायमची इजा करते', fix: 'कापण्यापूर्वी पाणी शिंपडा + N95 / P100 मास्क' },
  },
  healthcare: {
    en: { riskBadge: 'Leg Vein Risk', headline: 'Static standing pools blood in lower legs', fix: '15–20 mmHg compression socks + heel lifts' },
    ta: { riskBadge: 'கால் நரம்பு ஆபத்து', headline: 'நீண்ட நேரம் நிற்பதால் கால்களில் இரத்தம் தேங்கும்', fix: '15–20 mmHg கம்ப்ரஷன் சாக்ஸ் + குதிகால் உயர்வு' },
    te: { riskBadge: 'కాళ్ళ నరాల ప్రమాదం', headline: 'ఎక్కువ సేపు నిలబడితే కాళ్ళలో రక్తం నిలిచిపోతుంది', fix: '15–20 mmHg కంప్రెషన్ సాక్స్ + హీల్ లిఫ్ట్స్' },
    hi: { riskBadge: 'पैरों की नसों का जोखिम', headline: 'लगातार खड़े रहने से पैरों में खून जमा होता है', fix: '15–20 mmHg कम्प्रेशन मोज़े + एड़ी उठाएं' },
    es: { riskBadge: 'Riesgo venoso', headline: 'Estar de pie estático acumula sangre en las piernas', fix: 'Medias de compresión 15–20 mmHg + elevar talones' },
    fr: { riskBadge: 'Risque veineux', headline: 'La station debout bloque le sang dans les jambes', fix: 'Bas de contention 15–20 mmHg + lever les talons' },
    ar: { riskBadge: 'خطر أوردة الساقين', headline: 'الوقوف الثابت يجمع الدم في أسفل الساقين', fix: 'جوارب ضاغطة 15–20 ملم زئبق + رفع الكعبين' },
    pt: { riskBadge: 'Risco venoso', headline: 'Ficar em pé parado acumula sangue nas pernas', fix: 'Meias de compressão 15–20 mmHg + elevar calcanhares' },
    bn: { riskBadge: 'পায়ের শিরার ঝুঁকি', headline: 'একটানা দাঁড়িয়ে থাকলে পায়ে রক্ত জমে যায়', fix: '১৫–২০ mmHg কম্প্রেশন মোজা + গোড়ালি তোলা' },
    mr: { riskBadge: 'पायांच्या शिरांचा धोका', headline: 'एकाच जागी उभे राहिल्याने पायात रक्त साचते', fix: '१५–२० mmHg कॉम्प्रेशन मोजे + टाचा उचला' },
  },
  lifting: {
    en: { riskBadge: 'High Disc Risk', headline: 'Twisting with 15 kg triples lumbar shear', fix: 'Bend knees, brace core & turn your feet' },
    ta: { riskBadge: 'அதிக முதுகு ஆபத்து', headline: '15 கிலோ எடையுடன் திரும்பினால் முதுகு அழுத்தம் 3 மடங்கு', fix: 'முழங்கால்களை வளைத்து, கால்களை திருப்பி தூக்கவும்' },
    te: { riskBadge: 'అధిక డిస్క్ ప్రమాదం', headline: '15 కిలోల బరువుతో తిరిగితే నడుముపై 3 రెట్లు ఒత్తిడి', fix: 'మోకాళ్లు వంచి, పాదాలు తిప్పుతూ ఎత్తండి' },
    hi: { riskBadge: 'उच्च डिस्क जोखिम', headline: '15 किलो वजन के साथ मुड़ने से कमर पर 3 गुना दबाव', fix: 'घुटने मोड़ें, पेट कसें और पैरों को घुमाएं' },
    es: { riskBadge: 'Alto riesgo discal', headline: 'Girar con 15 kg triplica la tensión lumbar', fix: 'Dobla las rodillas, activa el core y gira los pies' },
    fr: { riskBadge: 'Haut risque discal', headline: 'Se tourner avec 15 kg triple la pression lombaire', fix: 'Plier les genoux, gainer et tourner les pieds' },
    ar: { riskBadge: 'خطر مرتفع على الأقراص', headline: 'الالتواء بحمل 15 كجم يضاعف إجهاد الظهر ثلاث مرات', fix: 'اثنِ ركبتيك وثبّت جذعك وحرّك قدميك' },
    pt: { riskBadge: 'Alto risco discal', headline: 'Torcer com 15 kg triplica o esforço lombar', fix: 'Dobre os joelhos, firme o abdômen e gire os pés' },
    bn: { riskBadge: 'উচ্চ ডিস্ক ঝুঁকি', headline: '১৫ কেজি ওজন নিয়ে ঘুরলে কোমরে ৩ গুণ চাপ পড়ে', fix: 'হাঁটু বাঁকান, কোর শক্ত রাখুন ও পা ঘোরান' },
    mr: { riskBadge: 'उच्च चकती धोका', headline: '१५ किलो वजनासह वळल्याने कंबरेवर ३ पट ताण', fix: 'गुडघे वाकवा, पोट घट्ट ठेवा आणि पाय वळवा' },
  },
  transport: {
    en: { riskBadge: 'Road Shock Risk', headline: 'Vibration dehydrates discs during long shifts', fix: '100° backrest wedge + walk at fuel stops' },
    ta: { riskBadge: 'சாலை அதிர்வு ஆபத்து', headline: 'தொடர் அதிர்வுகள் முதுகு டிஸ்க்குகளை வறட்சியடையச் செய்யும்', fix: '100° இருக்கை ஆதரவு + நிறுத்தங்களில் 2 நிமிட நடை' },
    te: { riskBadge: 'రోడ్ వైబ్రేషన్ ప్రమాదం', headline: 'ప్రయాణపు ప్రకంపనలు డిస్క్‌లను పొడిగా చేస్తాయి', fix: '100° బ్యాక్‌రెస్ట్ + ఫ్యూయల్ స్టాప్‌లో నడవండి' },
    hi: { riskBadge: 'सड़क कंपन जोखिम', headline: 'लगातार कंपन से रीढ़ की डिस्क सूखती हैं', fix: '100° बैक सपोर्ट + ईंधन रुकने पर 2 मिनट चलें' },
    es: { riskBadge: 'Riesgo de vibración', headline: 'La vibración deshidrata los discos en turnos largos', fix: 'Respaldo a 100° + camina en cada parada' },
    fr: { riskBadge: 'Risque vibratoire', headline: 'Les vibrations déshydratent les disques au volant', fix: 'Dossier à 100° + marcher aux pauses carburant' },
    ar: { riskBadge: 'خطر اهتزاز الطريق', headline: 'الاهتزاز يجفف أقراص العمود الفقري أثناء القيادة الطويلة', fix: 'مسند ظهر بزاوية 100° + مشي قصير عند التوقف' },
    pt: { riskBadge: 'Risco de vibração', headline: 'A vibração desidrata os discos em turnos longos', fix: 'Encosto a 100° + caminhe nas paradas' },
    bn: { riskBadge: 'রাস্তার কম্পন ঝুঁকি', headline: 'দীর্ঘ সময় কম্পনে মেরুদণ্ডের ডিস্ক শুকিয়ে যায়', fix: '১০০° ব্যাক সাপোর্ট + বিরতিতে হাঁটুন' },
    mr: { riskBadge: 'रस्त्याचा कंपन धोका', headline: 'दीर्घ कंपनांमुळे मणक्याच्या चकत्या कोरड्या पडतात', fix: '१००° बॅक सपोर्ट + थांब्यावर थोडे चाला' },
  },
  crafts: {
    en: { riskBadge: 'Wrist & Neck Risk', headline: 'Forward head tilt adds up to 27 kg on C4–C5', fix: 'Raise table height + open-hand shakes' },
    ta: { riskBadge: 'மணிக்கட்டு & கழுத்து ஆபத்து', headline: 'தலையை குனிந்து பார்ப்பது கழுத்தில் 27 கிலோ அழுத்தம் சேர்க்கும்', fix: 'மேசை உயரத்தை சரிசெய்யவும் + கைகளை தளர்த்தவும்' },
    te: { riskBadge: 'మణికట్టు & మెడ ప్రమాదం', headline: 'తల వంచి చూడటం మెడపై 27 కిలోల బరువు పెంచుతుంది', fix: 'టేబుల్ ఎత్తు పెంచండి + చేతులను సడలించండి' },
    hi: { riskBadge: 'कलाई व गर्दन जोखिम', headline: 'सिर आगे झुकने से गर्दन पर 27 किलो दबाव बढ़ता है', fix: 'मेज़ की ऊंचाई बढ़ाएं + हाथ खोलकर हिलाएं' },
    es: { riskBadge: 'Riesgo muñeca y cuello', headline: 'Inclinar la cabeza añade hasta 27 kg en C4–C5', fix: 'Sube la mesa + sacude y abre las manos' },
    fr: { riskBadge: 'Risque poignet & cou', headline: 'Pencher la tête ajoute jusqu’à 27 kg sur C4–C5', fix: 'Relever la table + relâcher les mains' },
    ar: { riskBadge: 'خطر الرسغ والرقبة', headline: 'ميل الرأس للأمام يضيف 27 كجم على فقرات الرقبة', fix: 'ارفع الطاولة + حرّك يديك لفتح العضلات' },
    pt: { riskBadge: 'Risco punho e pescoço', headline: 'Inclinar a cabeça adiciona até 27 kg em C4–C5', fix: 'Eleve a mesa + solte e abra as mãos' },
    bn: { riskBadge: 'কব্জি ও ঘাড়ের ঝুঁকি', headline: 'মাথা ঝুঁকিয়ে রাখলে ঘাড়ে ২৭ কেজি চাপ পড়ে', fix: 'টেবিল উঁচু করুন + হাত খুলে ঝাঁকান' },
    mr: { riskBadge: 'मनगट व मान धोका', headline: 'मान पुढे झुकल्याने मानेवर २७ किलो ताण येतो', fix: 'टेबलची उंची वाढवा + हात मोकळे करा' },
  },
};

const SLIDES: {
  id: string;
  jobId: string;
  hazard: HazardId;
  photo: (typeof REAL_PHOTOS)[keyof typeof REAL_PHOTOS];
  riskColor: string;
}[] = [
  { id: 'desk', jobId: 'software-engineer', hazard: 'sitting', photo: REAL_PHOTOS.desk, riskColor: '#2563EB' },
  { id: 'construction', jobId: 'brick-mason', hazard: 'dust_fumes', photo: REAL_PHOTOS.construction, riskColor: '#D97706' },
  { id: 'healthcare', jobId: 'registered-nurse', hazard: 'standing', photo: REAL_PHOTOS.healthcare, riskColor: '#0D9488' },
  { id: 'lifting', jobId: 'warehouse-loader', hazard: 'heavy_lifting', photo: REAL_PHOTOS.lifting, riskColor: '#E11D48' },
  { id: 'transport', jobId: 'auto-rickshaw-driver', hazard: 'vibration', photo: REAL_PHOTOS.transport, riskColor: '#4F46E5' },
  { id: 'crafts', jobId: 'tailor', hazard: 'repetitive_hands', photo: REAL_PHOTOS.crafts, riskColor: '#0284C7' },
];

/**
 * Interactive horizontal swipe deck with real photography and floating white frosted-glass cards.
 */
export function SwipeCardDeck({
  lang,
  title,
  subtitle,
  ctaLabel,
  onExploreHazard,
  onOpenJob,
}: SwipeCardDeckProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const scrollToSlide = (idx: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const bounded = Math.max(0, Math.min(SLIDES.length - 1, idx));
    const child = el.children[bounded] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      setActiveIdx(bounded);
    }
  };

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const cardWidth = (el.children[0] as HTMLElement | undefined)?.offsetWidth || 340;
    const nextIdx = Math.round(Math.abs(el.scrollLeft) / (cardWidth + 20));
    if (nextIdx >= 0 && nextIdx < SLIDES.length) {
      setActiveIdx(nextIdx);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B1221]">
            {title}
          </h2>
          <p className="text-sm text-[#334155] max-w-2xl">
            {subtitle}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollToSlide(activeIdx - 1)}
            disabled={activeIdx <= 0}
            aria-label="Previous card"
            className="w-10 h-10 rounded-full glass-button flex items-center justify-center text-[#0B1221] hover:text-[#0F62FE] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft size={18} className="rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollToSlide(activeIdx + 1)}
            disabled={activeIdx >= SLIDES.length - 1}
            aria-label="Next card"
            className="w-10 h-10 rounded-full glass-button flex items-center justify-center text-[#0B1221] hover:text-[#0F62FE] disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight size={18} className="rtl:rotate-180" />
          </button>
        </div>
      </div>

      {/* Horizontal Swipeable Scroll-Snap Track */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-3 -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        {SLIDES.map((slide) => {
          const copy = SLIDE_TEXTS[slide.id]?.[lang] || SLIDE_TEXTS[slide.id].en;
          return (
          <article
            key={slide.id}
            className="snap-start shrink-0 w-[86vw] sm:w-[370px] lg:w-[400px] relative h-[360px] rounded-3xl overflow-hidden shadow-[0_14px_36px_-12px_rgba(11,18,33,0.18)] border border-slate-200/80 group"
          >
            <img
              src={slide.photo.src}
              alt={slide.photo.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

            {/* Floating Crisp White Frosted-Glass Top Label */}
            <div className="absolute top-4 start-4 glass-panel rounded-full px-3.5 py-1.5 flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: slide.riskColor }}
                aria-hidden="true"
              />
              <span className="text-[11px] font-bold text-[#0B1221]">
                {copy.riskBadge}
              </span>
            </div>

            {/* Floating Crisp White Frosted-Glass Bottom Info Card */}
            <div className="absolute bottom-4 start-4 end-4 glass-panel rounded-2xl p-4 space-y-2.5">
              <div>
                <h3 className="font-display text-sm sm:text-base font-extrabold text-[#0B1221] leading-snug">
                  {copy.headline}
                </h3>
                <p className="text-xs font-medium text-[#1E293B] mt-1">
                  {copy.fix}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-900/10">
                <button
                  type="button"
                  onClick={() => onOpenJob(slide.jobId)}
                  className="text-xs font-bold text-[#0F62FE] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {ctaLabel}
                  <ArrowRight size={13} className="rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => onExploreHazard(slide.hazard)}
                  className="text-[11px] font-semibold text-[#1E293B] hover:text-[#0F62FE] cursor-pointer"
                >
                  {FILTER_JOBS_LABEL[lang] || FILTER_JOBS_LABEL.en}
                </button>
              </div>
            </div>
          </article>
          );
        })}
      </div>

      {/* Dot Indicators */}
      <div className="flex items-center justify-center gap-1.5">
        {SLIDES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => scrollToSlide(idx)}
            aria-label={`Go to card ${idx + 1}: ${SLIDE_TEXTS[s.id]?.[lang]?.riskBadge || s.id}`}
            className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
              idx === activeIdx ? 'w-6 bg-[#0F62FE]' : 'w-2 bg-slate-300 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
