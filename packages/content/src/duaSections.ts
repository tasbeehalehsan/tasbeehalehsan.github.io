/** The ten sections of the Duas tab. Every dua in DUAS belongs to exactly one section (checked by a test). */
type LangId = 'en' | 'ar' | 'ur';
export type SectionId = 'morning' | 'protection' | 'rizq' | 'health' | 'forgive' | 'guidance' | 'worry' | 'family' | 'purify' | 'daily';

export const DUA_SECTIONS: { id: SectionId; en: string; ar: string; ur: string }[] = [
  { id: 'morning', en: 'Morning & evening', ar: 'الصباح والمساء', ur: 'صبح اور شام' },
  { id: 'protection', en: 'Protection & evil eye', ar: 'الحماية والعين', ur: 'حفاظت اور نظرِ بد' },
  { id: 'rizq', en: 'Rizq & halal earning', ar: 'الرزق والكسب الحلال', ur: 'رزق اور حلال کمائی' },
  { id: 'health', en: 'Health & healing', ar: 'الصحة والشفاء', ur: 'صحت اور شفا' },
  { id: 'forgive', en: 'Forgiveness & repentance', ar: 'المغفرة والتوبة', ur: 'مغفرت اور توبہ' },
  { id: 'guidance', en: 'Guidance & knowledge', ar: 'الهداية والعلم', ur: 'ہدایت اور علم' },
  { id: 'worry', en: 'Worry, grief & debt', ar: 'الهمّ والحزن والدَّين', ur: 'پریشانی، غم اور قرض' },
  { id: 'family', en: 'Family & children', ar: 'الأسرة والأولاد', ur: 'گھر والے اور اولاد' },
  { id: 'purify', en: 'Purification (wudu)', ar: 'الطهارة والوضوء', ur: 'طہارت (وضو)' },
  { id: 'daily', en: 'Daily life & travel', ar: 'الحياة اليومية والسفر', ur: 'روزمرہ اور سفر' },
];

export const DUA_SECTION: Record<string, SectionId> = {
  d01: 'guidance', d02: 'forgive', d03: 'guidance', d04: 'forgive', d05: 'family', d06: 'guidance', d07: 'forgive', d08: 'family',
  d09: 'morning', d10: 'morning', d11: 'purify', d12: 'purify', d13: 'daily', d14: 'daily', d15: 'daily', d16: 'daily', d17: 'daily',
  d18: 'worry', d19: 'worry', d20: 'worry', d21: 'worry', d22: 'daily', d23: 'forgive', d24: 'health', d25: 'daily', d26: 'guidance',
  d27: 'forgive', d28: 'morning', d29: 'health', d30: 'forgive', d31: 'family', d32: 'protection', d34: 'protection', d36: 'daily',
  d37: 'worry', d38: 'guidance', d39: 'rizq', d40: 'guidance', d41: 'family', d42: 'rizq', d43: 'rizq', d44: 'worry', d45: 'guidance',
  d46: 'morning', d47: 'guidance', d48: 'guidance', d49: 'protection',
};
export const sectionName = (id: SectionId, lang: LangId) => DUA_SECTIONS.find((s) => s.id === id)![lang];
