"""26 Dec 2026, batch 3 (last batch of 9 pictures). Rule: no authentic source or any doubt means NOT in the app.
Appends d45-d48. Held back (not added): evil-eye (wording differs from narration), jahd al-bala (wording differs),
debt excerpt (spliced wording, no source), rizq dua and Manzil dua (no source)."""
import json
S = '/tmp/claude-0/-home-claude/d8921d59-4d67-5021-be20-1cb70904114e/scratchpad/'
q = lambda f: json.load(open(S + 'src/qj/package/dist/' + f))
ar, en, tr = q('quran.json'), q('quran_en.json'), q('quran_transliteration.json')
rows = [
 dict(id='d45', kind='hadith', title='Guidance, piety, chastity, self-sufficiency', occasion='Anytime', category='guidance',
   arabic='اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
   translit="Allahumma inni as'alukal-huda wat-tuqa wal-'afafa wal-ghina.",
   en='O Allah, I ask You for guidance, piety, chastity and self-sufficiency.',
   ur='اے اللہ! میں تجھ سے ہدایت، تقویٰ، پاکدامنی اور دل کی بے نیازی کا سوال کرتا ہوں۔',
   ref='Sahih Muslim 2721', origin='user',
   reviewNote="User-supplied. Narrated by Abdullah ibn Mas'ud. The picture gave number 6904, which is another edition's numbering; 2721 is the standard one. Urdu as written; English and transliteration drafted by Claude."),
 dict(id='d46', kind='hadith', title='Rely on Your mercy', occasion='Morning and evening', category='distress',
   arabic='يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
   translit="Ya Hayyu ya Qayyumu, bi-rahmatika astaghith. Aslih li sha'ni kullahu, wa la takilni ila nafsi tarfata 'ayn.",
   en='O Ever-Living, O Sustainer of all, in Your mercy I seek help. Set right all my affairs, and do not leave me to myself even for the blink of an eye.',
   ur='اے زندہ جاوید! اے قائم و دائم! میں تیری ہی رحمت کے ذریعے مدد طلب کرتا ہوں، تو میرا ہر کام سنوار دے اور آنکھ جھپکنے کے برابر بھی مجھے میرے نفس کے سپرد نہ کرنا۔',
   ref='Al-Hakim, al-Mustadrak 2000 (hasan)', origin='user',
   reviewNote="User-supplied. Narrated by Anas: the Prophet told Fatimah to say it morning and evening. Al-Hakim 1/545 no. 2000; also in Hisn al-Muslim. Graded hasan by al-Albani (Sahih al-Targhib 661). Scholar to confirm the grading. Urdu as written; English and transliteration drafted by Claude."),
 dict(id='d47', kind='quran', title='A sound entrance and a sound exit', occasion='Starting and leaving', category='guidance',
   arabic=ar[16]['verses'][79]['text'], translit=tr[16]['verses'][79]['transliteration'],
   en='My Lord, cause me to enter a sound entrance and to exit a sound exit and grant me from Yourself a supporting authority.',
   ur='اے میرے رب! مجھے جہاں داخل فرما اچھائی کے ساتھ داخل فرما، اور جہاں سے نکال اچھائی کے ساتھ نکال، اور مجھے خاص اپنے پاس سے ایسا اقتدار عطا فرما جس کے ساتھ تیری مدد ہو۔',
   ref='Quran, Al-Isra 17:80', origin='user',
   reviewNote='User-supplied. Arabic, transliteration and English from the Quran dataset (Saheeh International); Urdu as written in the picture.'),
 dict(id='d48', kind='hadith', title="Asking by Allah's greatest name", occasion='Anytime', category='hope',
   arabic='اللَّهُمَّ إِنِّي أَسْأَلُكَ بِأَنَّ لَكَ الْحَمْدَ، لَا إِلَهَ إِلَّا أَنْتَ الْمَنَّانُ، بَدِيعُ السَّمَاوَاتِ وَالْأَرْضِ، يَا ذَا الْجَلَالِ وَالْإِكْرَامِ، يَا حَيُّ يَا قَيُّومُ',
   translit="Allahumma inni as'aluka bi-anna lakal-hamd, la ilaha illa antal-Mannan, Badi'us-samawati wal-ard, ya Dhal-Jalali wal-Ikram, ya Hayyu ya Qayyum.",
   en='O Allah, I ask You, for to You belongs all praise. There is no god but You, the Bestower, Originator of the heavens and the earth, O Possessor of majesty and honour, O Ever-Living, O Sustainer of all.',
   ur='اے اللہ! میں تجھ سے سوال کرتا ہوں، کیونکہ تمام تعریف تیرے ہی لیے ہے، تیرے سوا کوئی معبود نہیں، تو بہت احسان کرنے والا ہے، آسمانوں اور زمین کو بے مثال پیدا کرنے والا ہے، اے بزرگی اور عظمت والے، اے زندہ، اے قائم رکھنے والے!',
   ref='Abu Dawud 1495; Tirmidhi 3544 (sahih)', origin='user',
   reviewNote="User-supplied picture had no source. Narrated by Anas: the Prophet heard a man say this and said he had asked Allah by His greatest name, by which He answers when called. Abu Dawud 1495, Tirmidhi 3544, Ibn Majah 3858; graded sahih by al-Albani. Urdu, English and transliteration drafted by Claude."),
]
p = '/home/claude/misbaha/packages/content/src/duas.ts'
s = open(p).read()
i = s.index('export const DUAS: Dua[] = ') + len('export const DUAS: Dua[] = ')
arr = json.loads(s[i:s.rindex(';')])
arr = [d for d in arr if d['id'] not in {r['id'] for r in rows}] + rows
open(p, 'w').write(s[:i] + json.dumps(arr, ensure_ascii=False, indent=2) + ';\n')
print(len(arr))
