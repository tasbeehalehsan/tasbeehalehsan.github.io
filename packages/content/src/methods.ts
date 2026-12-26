export type MethodId =
  | 'mwl' | 'egyptian' | 'karachi' | 'ummalqura' | 'dubai' | 'qatar' | 'kuwait' | 'turkey' | 'singapore' | 'northamerica' | 'moonsighting';

export const METHODS: { id: MethodId; en: string; ar: string; ur: string }[] = [
  { id: 'mwl', en: 'Muslim World League', ar: 'رابطة العالم الإسلامي', ur: 'مسلم ورلڈ لیگ' },
  { id: 'egyptian', en: 'Egyptian General Authority', ar: 'الهيئة المصرية العامة للمساحة', ur: 'مصری اتھارٹی' },
  { id: 'karachi', en: 'Univ. of Islamic Sciences, Karachi', ar: 'جامعة العلوم الإسلامية بكراتشي', ur: 'جامعہ علوم اسلامیہ، کراچی' },
  { id: 'ummalqura', en: 'Umm al-Qura, Makkah', ar: 'أم القرى، مكة المكرمة', ur: 'ام القریٰ، مکہ' },
  { id: 'dubai', en: 'Dubai (UAE)', ar: 'دبي (الإمارات)', ur: 'دبئی (امارات)' },
  { id: 'qatar', en: 'Qatar', ar: 'قطر', ur: 'قطر' },
  { id: 'kuwait', en: 'Kuwait', ar: 'الكويت', ur: 'کویت' },
  { id: 'turkey', en: 'Diyanet, Türkiye', ar: 'ديانت، تركيا', ur: 'دیانت، ترکی' },
  { id: 'singapore', en: 'Singapore / South-East Asia', ar: 'سنغافورة / جنوب شرق آسيا', ur: 'سنگاپور / جنوب مشرقی ایشیا' },
  { id: 'northamerica', en: 'ISNA, North America', ar: 'أمريكا الشمالية (ISNA)', ur: 'شمالی امریکا (ISNA)' },
  { id: 'moonsighting', en: 'Moonsighting Committee', ar: 'لجنة رؤية الهلال', ur: 'مون سائٹنگ کمیٹی' },
];
