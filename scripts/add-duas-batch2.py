"""26 Dec 2026, batch 2 + new rule: a dua with no authentic source, or any doubt about its source, is NOT in the app.
- Removes d33 (Ya Musabbibal-asbab) and d35 (Allahumma faarij al-hamm) from the app list (kept only in the review notes).
- Appends 4 new duas from the user's second batch of pictures."""
import json, re
S = '/tmp/claude-0/-home-claude/d8921d59-4d67-5021-be20-1cb70904114e/scratchpad/'
b = S + 'src/qj/package/dist/'
Q = {n: json.load(open(b + f)) for n, f in [('ar', 'quran.json'), ('en', 'quran_en.json'), ('tr', 'quran_transliteration.json')]}
V = lambda k, s, a, f='text': re.sub(r'\s+', ' ', re.sub(r'[*{}\[\]]', '', Q[k][s-1]['verses'][a-1][f])).strip()
rows = [
 dict(id='d41', kind='quran', title='A righteous child', occasion='Family', category='family',
   arabic=V('ar', 37, 100), translit=V('tr', 37, 100, 'transliteration'),
   en='My Lord, grant me [a child] from among the righteous.', ur='اے میرے رب! مجھے نیک (اور پاک) اولاد عطا فرما۔',
   ref='Quran, As-Saffat 37:100', origin='user',
   reviewNote='User-supplied. The verse is the dua of Ibrahim, peace be upon him. Arabic, transliteration and English from the Quran dataset; Urdu as written in the picture.'),
 dict(id='d42', kind='quran', title='A way out and unexpected provision', occasion='Hardship', category='distress',
   arabic='وَمَن يَتَّقِ ٱللَّهَ يَجۡعَل لَّهُۥ مَخۡرَجٗا وَيَرۡزُقۡهُ مِنۡ حَيۡثُ لَا يَحۡتَسِبُۚ',
   translit='waman yattaqi Allaha yajAAal lahu makhrajan wayarzuqhu min haythu la yahtasibu',
   en='And whoever fears Allah, He will make for him a way out, and will provide for him from where he does not expect.',
   ur='جو اللہ سے ڈرے، اللہ اس کے لیے راستہ نکالتا ہے اور وہاں سے رزق دیتا ہے جہاں سے گمان بھی نہ ہو۔',
   ref='Quran, At-Talaq 65:2-3', origin='user',
   reviewNote='User-supplied. A promise, not a supplication. The picture also carried a story about why the verse was revealed (a Companion\'s son); that report was NOT included because its authenticity was not verified. Urdu as written.'),
 dict(id='d43', kind='quran', title='Allah is the Provider', occasion='Provision', category='hope',
   arabic=V('ar', 51, 58), translit=V('tr', 51, 58, 'transliteration'),
   en='Indeed, it is Allah who is the [continual] Provider, the firm possessor of strength.',
   ur='بلاشبہ اللہ تعالیٰ ہی بے حد روزی دینے والا، طاقت والا نہایت مضبوط ہے۔',
   ref='Quran, Adh-Dhariyat 51:58', origin='user',
   reviewNote='User-supplied. A verse about Allah as Provider, not a supplication. Urdu as written.'),
 dict(id='d44', kind='hadith', title='Mercy that needs no other', occasion='Debt and hardship', category='distress',
   arabic='اللَّهُمَّ مَالِكَ الْمُلْكِ تُؤْتِي الْمُلْكَ مَنْ تَشَاءُ، وَتَنْزِعُ الْمُلْكَ مِمَّنْ تَشَاءُ، وَتُعِزُّ مَنْ تَشَاءُ وَتُذِلُّ مَنْ تَشَاءُ، بِيَدِكَ الْخَيْرُ، إِنَّكَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَحْمَانَ الدُّنْيَا وَالْآخِرَةِ وَرَحِيمَهُمَا، تُعْطِيهِمَا مَنْ تَشَاءُ، وَتَمْنَعُ مِنْهُمَا مَنْ تَشَاءُ، ارْحَمْنِي رَحْمَةً تُغْنِينِي بِهَا عَنْ رَحْمَةِ مَنْ سِوَاكَ',
   translit="Allahumma malikal-mulk, tu'til-mulka man tasha', wa tanzi'ul-mulka mimman tasha', wa tu'izzu man tasha' wa tudhillu man tasha', biyadikal-khayr, innaka 'ala kulli shay'in qadir. Rahmanad-dunya wal-akhirati wa rahimahuma, tu'tihima man tasha' wa tamna'u minhuma man tasha'. Irhamni rahmatan tughnini biha 'an rahmati man siwak.",
   en='O Allah, Owner of all sovereignty: You give sovereignty to whom You will and take it away from whom You will; You honour whom You will and humble whom You will. In Your hand is all good. You are over all things capable. Most Merciful of this world and the next and Merciful to both, You give them to whom You will and withhold them from whom You will. Have mercy on me with a mercy that makes me need no one else\'s mercy.',
   ur='اے اللہ! بادشاہی کے مالک! تو جسے چاہے بادشاہی دے اور جس سے چاہے چھین لے، جسے چاہے عزت دے اور جسے چاہے ذلت دے، تیرے ہاتھ میں بھلائی ہے، بے شک تو ہر چیز پر قادر ہے۔ دنیا و آخرت کے رحمان اور ان دونوں کے رحیم! تو ان دونوں میں سے جسے چاہے دیتا ہے اور جس سے چاہے روک لیتا ہے۔ مجھ پر ایسی رحمت فرما جو مجھے تیرے سوا ہر کسی کی رحمت سے بے نیاز کر دے۔',
   ref="Al-Tabarani, al-Mu'jam al-Saghir 558 (hasan)", origin='user',
   reviewNote="Narrated by Anas: the Prophet taught Mu'adh this dua for repaying debt. Al-Tabarani (al-Mu'jam al-Saghir 558) and al-Diya (al-Ahadith al-Mukhtara 2633). Graded hasan by al-Albani (Sahih al-Targhib 1821); al-Mundhiri: chain is good (dorar.net/h/tamWd7TA, dorar.net/h/nvwCST9S). The picture left out the words \"wa rahimahuma\"; they are added because the narration has them. The first part is also Quran 3:26. English and Urdu drafted by Claude."),
]
p = '/home/claude/misbaha/packages/content/src/duas.ts'
s = open(p).read()
i = s.index('export const DUAS: Dua[] = ') + len('export const DUAS: Dua[] = ')
arr = json.loads(s[i:s.rindex(';')])
arr = [d for d in arr if d['id'] not in ('d33', 'd35')]
arr = [d for d in arr if d['id'] not in {r['id'] for r in rows}] + rows
s = s[:i] + json.dumps(arr, ensure_ascii=False, indent=2) + ';\n'
open(p, 'w').write(s)
print(len(arr))
