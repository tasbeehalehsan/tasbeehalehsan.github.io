/**
 * Azkar after the obligatory prayer. Each step has a source; a step with any doubt is left out.
 * Left out on purpose (strict source rule): "Allahu Akbar" before the istighfar (no authentic text found),
 * Ayat al-Kursi (grading not confirmed first-hand), Surah Al-Ikhlas after every prayer (not named in the hadith).
 * Arabic wording must be proof-read by the scholar against the live sources before the Play release.
 */
export interface AzkarStep {
  id: string;
  arabic: string;
  en: string;
  ur: string;
  ref: string;
  /** How many times. 1 = read once. */
  count: number;
  /** Only shown when the user says they prayed Fajr. */
  fajrOnly?: boolean;
}

export const AZKAR: AzkarStep[] = [
  { id: 'istighfar', count: 3, arabic: 'أَسْتَغْفِرُ اللَّهَ', en: 'I seek forgiveness from Allah.', ur: 'میں اللہ سے بخشش مانگتا ہوں۔', ref: 'Sahih Muslim 591' },
  { id: 'salam', count: 1, arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ', en: 'O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of majesty and honour.', ur: 'اے اللہ! تو سلامتی والا ہے اور تجھ ہی سے سلامتی ہے۔ تو بابرکت ہے، اے عظمت اور اکرام والے۔', ref: 'Sahih Muslim 591' },
  { id: 'ainni', count: 1, arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', en: 'O Allah, help me to remember You, to thank You, and to worship You well.', ur: 'اے اللہ! اپنے ذکر، اپنے شکر اور اچھے طریقے سے اپنی عبادت پر میری مدد فرما۔', ref: 'Abu Dawud 1522; Nasa\'i 1303' },
  { id: 'tahlil', count: 1, arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', en: 'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He has power over all things.', ur: 'اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں۔ بادشاہی اسی کی ہے اور تعریف اسی کے لیے ہے اور وہ ہر چیز پر قادر ہے۔', ref: 'Sahih al-Bukhari 844; Sahih Muslim 593' },
  { id: 'mani', count: 1, arabic: 'اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ', en: 'O Allah, none can withhold what You give, none can give what You withhold, and the might of the mighty cannot benefit him against You.', ur: 'اے اللہ! جو تو دے اسے کوئی روکنے والا نہیں اور جو تو روک لے اسے کوئی دینے والا نہیں، اور کسی صاحبِ حیثیت کو تیرے مقابلے میں اس کی حیثیت نفع نہیں دیتی۔', ref: 'Sahih al-Bukhari 844' },
  { id: 'hawqala', count: 1, arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ', en: 'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He has power over all things. There is no might and no power except with Allah. There is no god but Allah, and we worship none but Him. His are the favour, the grace and the beautiful praise. There is no god but Allah; we are sincere to Him in religion, even if the disbelievers dislike it.', ur: 'اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں، بادشاہی اسی کی ہے اور تعریف اسی کے لیے ہے اور وہ ہر چیز پر قادر ہے۔ گناہ سے بچنے کی طاقت اور نیکی کی قوت اللہ ہی کی توفیق سے ہے۔ اللہ کے سوا کوئی معبود نہیں اور ہم صرف اسی کی عبادت کرتے ہیں۔ نعمت اسی کی ہے، فضل اسی کا ہے اور بہترین تعریف اسی کی ہے۔ اللہ کے سوا کوئی معبود نہیں، ہم دین کو اسی کے لیے خالص کرتے ہیں، چاہے کافروں کو ناگوار ہو۔', ref: 'Sahih Muslim 594' },
  { id: 'tasbih', count: 33, arabic: 'سُبْحَانَ اللَّهِ', en: 'Glory be to Allah.', ur: 'اللہ پاک ہے۔', ref: 'Sahih Muslim 597' },
  { id: 'tahmid', count: 33, arabic: 'الْحَمْدُ لِلَّهِ', en: 'All praise is for Allah.', ur: 'تمام تعریف اللہ کے لیے ہے۔', ref: 'Sahih Muslim 597' },
  { id: 'takbir', count: 33, arabic: 'اللَّهُ أَكْبَرُ', en: 'Allah is the Greatest.', ur: 'اللہ سب سے بڑا ہے۔', ref: 'Sahih Muslim 597' },
  { id: 'tahlil100', count: 1, arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', en: 'To complete one hundred: there is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He has power over all things.', ur: 'سو پورے کرنے کے لیے: اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں۔ بادشاہی اسی کی ہے اور تعریف اسی کے لیے ہے اور وہ ہر چیز پر قادر ہے۔', ref: 'Sahih Muslim 597' },
  { id: 'falaq', count: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', en: 'Say: I seek refuge in the Lord of daybreak, from the evil of what He created, from the evil of the darkness when it settles, from the evil of those who blow on knots, and from the evil of an envier when he envies.', ur: 'کہو: میں صبح کے رب کی پناہ میں آتا ہوں، ہر اس چیز کے شر سے جو اس نے پیدا کی، اندھیری رات کے شر سے جب وہ چھا جائے، گرہوں میں پھونکنے والیوں کے شر سے، اور حسد کرنے والے کے شر سے جب وہ حسد کرے۔', ref: 'Quran 113; Abu Dawud 1523; Tirmidhi 2903' },
  { id: 'nas', count: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ', en: 'Say: I seek refuge in the Lord of mankind, the King of mankind, the God of mankind, from the evil of the whispering, retreating one, who whispers into the hearts of mankind, from among jinn and mankind.', ur: 'کہو: میں لوگوں کے رب، لوگوں کے بادشاہ، لوگوں کے معبود کی پناہ میں آتا ہوں، پیچھے ہٹ جانے والے وسوسہ ڈالنے والے کے شر سے، جو لوگوں کے دلوں میں وسوسے ڈالتا ہے، جنوں میں سے بھی اور انسانوں میں سے بھی۔', ref: 'Quran 114; Abu Dawud 1523; Tirmidhi 2903' },
  { id: 'fajr', count: 1, fajrOnly: true, arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا', en: 'O Allah, I ask You for beneficial knowledge, good provision and accepted deeds.', ur: 'اے اللہ! میں تجھ سے نفع بخش علم، پاکیزہ رزق اور مقبول عمل کا سوال کرتا ہوں۔', ref: 'Sunan Ibn Majah 925 (after the Fajr salam)' },
];

/** The steps to show: the Fajr dua only when asked for. */
export const azkarSteps = (afterFajr: boolean): AzkarStep[] => AZKAR.filter((s) => !s.fajrOnly || afterFajr);
