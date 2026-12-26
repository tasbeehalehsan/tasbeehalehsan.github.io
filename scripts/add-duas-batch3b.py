"""26 Dec 2026: evil-eye dua d49, wording checked against Sahih al-Bukhari 3371 (sunnah.com)."""
import json
rows=[dict(id='d49', kind='hadith', title='Protection from every evil', occasion='Protection of self and children', category='protection',
 arabic='أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ',
 translit="A'udhu bi-kalimatillahit-tammati min kulli shaytanin wa hammah, wa min kulli 'aynin lammah.",
 en='I seek refuge in the perfect words of Allah from every devil and every poisonous pest, and from every evil, harmful eye.',
 ur='میں اللہ کے کامل کلمات کی پناہ مانگتا ہوں، ہر شیطان سے، ہر زہریلے کیڑے سے اور ہر نقصان پہنچانے والی بری نظر سے۔',
 ref='Sahih al-Bukhari 3371', origin='user',
 reviewNote="User-supplied. Narrated by Ibn Abbas: the Prophet used to seek refuge for Al-Hasan and Al-Husayn with these words and said Ibrahim did the same for Ismail and Ishaq. Wording matches Bukhari 3371 (checked on sunnah.com). Other collections (for example Abu Dawud, Tirmidhi, Ibn Majah) have the form for another person, u'idhukuma. Urdu drafted by Claude.")]
p='/home/claude/misbaha/packages/content/src/duas.ts'
s=open(p).read();i=s.index('export const DUAS: Dua[] = ')+len('export const DUAS: Dua[] = ')
arr=json.loads(s[i:s.rindex(';')]);arr=[d for d in arr if d['id']!='d49']+rows
open(p,'w').write(s[:i]+json.dumps(arr,ensure_ascii=False,indent=2)+';\n');print(len(arr))
