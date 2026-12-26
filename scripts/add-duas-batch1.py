"""One-off: appends the user's first batch of 10 duas (26 Dec 2026) to packages/content/src/duas.ts.
Quran text, transliteration and English come from the bundled quran-json dataset (verbatim); hadith Arabic from Hisn al-Muslim data.
Urdu is the user's own wording where his picture had one; otherwise drafted (flagged in reviewNote)."""
import json, re
S = '/tmp/claude-0/-home-claude/d8921d59-4d67-5021-be20-1cb70904114e/scratchpad/'
b = S + 'src/qj/package/dist/'
Q = {n: json.load(open(b + f)) for n, f in [('ar', 'quran.json'), ('en', 'quran_en.json'), ('tr', 'quran_transliteration.json')]}
V = lambda k, s, a, f='text': re.sub(r'\s+', ' ', re.sub(r'[*{}\[\]]', '', Q[k][s-1]['verses'][a-1][f])).strip()
USER_UR = 'user-supplied (picture)'
def quran(i, title, occ, cat, s, a, ref, ur, note, ar=None, en=None, tr=None):
    return dict(id=f'd{i}', kind='quran', title=title, occasion=occ, category=cat,
        arabic=ar or V('ar', s, a), translit=tr or V('tr', s, a, 'transliteration'),
        en=en or (V('en', s, a, 'translation') + '"'), ur=ur, ref=ref, origin='user', reviewNote=note)
rows = [
 quran(31, 'Lord, do not leave me alone', 'Family and legacy', 'family', 21, 89, 'Quran, Al-Anbiya 21:89',
   'اے میرے رب! آپ مجھے اکیلا نہ چھوڑنا اور آپ سب وارثوں میں سے بہترین ہے',
   'User-supplied. Arabic, transliteration and English from the Quran dataset. Urdu as written in the picture (it says بہترین ہے; grammatically ہیں).'),
 quran(32, 'Allah is enough', 'Trust in Allah', 'protection', 4, 45, 'Quran, An-Nisa 4:45',
   'اور کافی ہے اللہ دوست اور کافی ہے اللہ مددگار۔', 'User-supplied. Only the second part of the verse, as in the picture. Urdu as written.',
   ar='وَكَفَىٰ بِٱللَّهِ وَلِيّٗا وَكَفَىٰ بِٱللَّهِ نَصِيرٗا', en='And sufficient is Allah as an ally, and sufficient is Allah as a helper.',
   tr='wakafa biAllahi waliyyan wakafa biAllahi naseeran'),
 dict(id='d33', kind='other', title='O Maker of means', occasion='Seeking good', category='ease',
   arabic='يَا مُسَبِّبَ الْأَسْبَابِ سَبِّبْ لِي الْخَيْرَ', translit="Ya Musabbibal-asbab, sabbib li al-khayr.",
   en='O Maker of the means, make a means of good for me.', ur='اے اسباب پیدا کرنے والے! میرے لیے بھلائی کا سبب بنا دے۔',
   ref='Widely recited supplication (no hadith source)', origin='user',
   reviewNote='User-supplied picture had no reference and no translation. No Quran or hadith source found. "Musabbib al-Asbab" is not among the names of Allah established by a text; scholar must decide whether to keep it. Translations drafted by Claude.'),
 dict(id='d34', kind='hadith', title='Protection of blessings', occasion='Gratitude and safety', category='protection',
   arabic='اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ',
   translit="Allahumma inni a'udhu bika min zawali ni'matika, wa tahawwuli 'afiyatika, wa fuja'ati niqmatika, wa jami'i sakhatik.",
   en='O Allah, I seek refuge in You from the loss of Your blessing, the change of Your well-being, the suddenness of Your punishment, and all Your displeasure.',
   ur='اے اللہ! میں تیری پناہ چاہتا ہوں تیری نعمت کے زوال سے، تیری عافیت کے بدل جانے سے، تیری سزا کے اچانک وارد ہو جانے سے، اور تیری ہر طرح کی ناراضگی سے۔',
   ref='Sahih Muslim 2739', origin='user',
   reviewNote='Source confirmed: Sahih Muslim 2739 (narrated by Abdullah ibn Umar). The picture cited "6944", which is the number in an Urdu edition. Urdu as written in the picture; English drafted by Claude.'),
 dict(id='d35', kind='other', title='Relief from worry', occasion='Distress', category='distress',
   arabic='اللَّهُمَّ فَارِجَ الْهَمِّ، كَاشِفَ الْغَمِّ، مُجِيبَ دَعْوَةِ الْمُضْطَرِّينَ، رَحْمَانَ الدُّنْيَا وَالْآخِرَةِ وَرَحِيمَهُمَا، أَنْتَ تَرْحَمُنِي فَارْحَمْنِي بِرَحْمَةٍ تُغْنِينِي بِهَا عَنْ رَحْمَةِ مَنْ سِوَاكَ',
   translit="Allahumma faarijal-hammi, kashifal-ghammi, mujiba da'watil-mudtarrin, Rahmanad-dunya wal-akhirati wa Rahimahuma, Anta tarhamuni farhamni birahmatin tughnini biha 'an rahmati man siwak.",
   en='O Allah, Reliever of worry, Remover of grief, Answerer of the call of those in distress, Most Merciful of this world and the next and Merciful to both. You have mercy on me, so have mercy on me with a mercy that makes me need no one else\'s mercy.',
   ur='اے اللہ! فکر کو دور کرنے والے، غم کو مٹانے والے، بے قرار لوگوں کی دعا سننے والے، دنیا و آخرت کے رحمان اور ان دونوں کے رحیم! تو مجھ پر رحم فرماتا ہے، پس مجھ پر ایسی رحمت فرما جو مجھے تیرے سوا ہر کسی کی رحمت سے بے نیاز کر دے۔',
   ref='Widely recited supplication (weak narration)', origin='user',
   reviewNote='User-supplied picture had no reference and no translation. The wording is reported through Aisha (al-Bazzar, al-Tabarani, al-Hakim, al-Bayhaqi) with a weak chain; al-Albani graded it fabricated as a hadith (see islamqa.info/ar/answers/103605, which says it is still permissible to make dua with these words without attributing them to the Prophet). Scholar must decide. Translations drafted by Claude.'),
 dict(id='d36', kind='hadith', title='Ease in a hard task', occasion='Before difficulty', category='ease',
   arabic='اللَّهُمَّ لاَ سَهْلَ إِلاَّ مَا جَعَلْتَهُ سَهْلاً، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلاً',
   translit="Allahumma la sahla illa ma ja'altahu sahla, wa Anta taj'alul-hazna idha shi'ta sahla.",
   en='O Allah, nothing is easy except what You make easy, and if You wish, You make the rugged (the hard) easy.',
   ur='اے اللہ! کوئی چیز آسان نہیں مگر وہ جسے تو آسان کر دے، اور تو چاہے تو سختی کو آسان کر دیتا ہے۔',
   ref='Sahih Ibn Hibban 974', origin='user',
   reviewNote='The picture showed only the first half; the second half (وأنت تجعل الحزن إذا شئت سهلا) is added from Hisn al-Muslim. Source: Ibn Hibban (no. 974; numbered 2427 in Mawarid al-Zam\'an) and Ibn al-Sunni, narrated by Anas; graded sahih by Ibn Hajar and al-Arna\'ut per Hisn al-Muslim. Urdu: first half as in the picture, second half drafted by Claude.'),
 dict(id='d37', kind='hadith', title='Dua of distress', occasion='Distress', category='distress',
   arabic='لاَ إِلَهَ إِلاَّ اللَّهُ الْعَظِيمُ الْحَلِيمُ، لاَ إِلَهَ إِلاَّ اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لاَ إِلَهَ إِلاَّ اللَّهُ رَبُّ السَّمَوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ',
   translit="La ilaha illallahul-'Azimul-Halim, la ilaha illallahu Rabbul-'Arshil-'Azim, la ilaha illallahu Rabbus-samawati wa Rabbul-ardi wa Rabbul-'Arshil-Karim.",
   en='There is none worthy of worship but Allah, the Mighty, the Forbearing. There is none worthy of worship but Allah, Lord of the Magnificent Throne. There is none worthy of worship but Allah, Lord of the heavens and Lord of the earth, and Lord of the Noble Throne.',
   ur='اللہ کے سوا کوئی معبود نہیں، جو عظمت والا، بردبار ہے۔ اللہ کے سوا کوئی معبود نہیں، جو عرشِ عظیم کا رب ہے۔ اللہ کے سوا کوئی معبود نہیں، جو آسمانوں کا رب، زمین کا رب اور عرشِ کریم کا رب ہے۔',
   ref='Sahih al-Bukhari; Sahih Muslim', origin='user',
   reviewNote='Picture gave Bukhari 8/154 and Muslim 4/2092 (the dataset lists Bukhari 7/154, Muslim 4/2092; page numbers differ by edition). Arabic taken from Hisn al-Muslim data (fully vowelled). English as in the picture. Urdu missing in the picture, drafted by Claude.'),
 quran(38, 'Wisdom and righteous company', 'Guidance', 'guidance', 26, 83, 'Quran, Ash-Shu\'ara 26:83',
   'اے میرے رب! مجھے حکمت عطا فرما اور مجھے نیک لوگوں میں ملا دے',
   'User-supplied. The Urdu says "wisdom" (حکمت) while the English dataset translation says "authority" for حُكْمًا; scholars differ on the word, so scholar should confirm which to show.'),
 quran(39, 'Your Lord will give you', 'Hope', 'hope', 93, 5, 'Quran, Ad-Duha 93:5',
   'اور عنقریب آپ کا رب آپ کو اتنا دے گا کہ آپ خوش ہو جائیں گے۔',
   'User-supplied. This verse is a promise to the Prophet, peace be upon him, and not a supplication. Kept as a verse of hope. Urdu as written.'),
 quran(40, 'Never unfulfilled in dua', 'Hope in dua', 'hope', 19, 4, 'Quran, Maryam 19:4',
   'اور اے میرے رب! میں تجھ سے مانگ کر کبھی محروم نہیں رہا۔',
   'User-supplied. Only the last part of the verse (the words of Zakariyya, peace be upon him). Urdu as written.',
   ar='وَلَمۡ أَكُنۢ بِدُعَآئِكَ رَبِّ شَقِيّٗا', en='and never have I been, in my supplication to You, my Lord, unhappy.',
   tr='walam akun biduAAaika rabbi shaqiyyan'),
]
p = '/home/claude/misbaha/packages/content/src/duas.ts'
s = open(p).read()
i = s.index('export const DUAS: Dua[] = ') + len('export const DUAS: Dua[] = ')
arr = json.loads(s[i:s.rindex(';')])
assert len(arr) == 30
s = s[:i] + json.dumps(arr + rows, ensure_ascii=False, indent=2) + ';\n'
s = s.replace("  ref: string;\n}", "  ref: string;\n  /** 'user' = added from the owner's own list (26 Dec 2026 onward). Not shown in the app. */\n  origin?: 'curated' | 'user';\n  /** Notes for the scholar review. Not shown in the app. */\n  reviewNote?: string;\n}")
open(p, 'w').write(s)
print(len(arr + rows))
