"""Re-applies our icons, splash and manifest edits after `cap add android` (run from repo root). Safe to run again."""
import glob
from PIL import Image, ImageDraw
M='apps/pwa/android/app/src/main/'
icon=Image.open('apps/pwa/public/icon-512.png').convert('RGBA')
for d,m in {'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}.items():
    base=int(48*m); fg=int(108*m)
    sq=icon.resize((base,base),Image.LANCZOS); sq.save(f'{M}res/mipmap-{d}/ic_launcher.png')
    mask=Image.new('L',(base*4,base*4),0);ImageDraw.Draw(mask).ellipse((0,0,base*4-1,base*4-1),fill=255);mask=mask.resize((base,base),Image.LANCZOS)
    r=Image.new('RGBA',(base,base),(0,0,0,0));r.paste(sq,(0,0),mask);r.save(f'{M}res/mipmap-{d}/ic_launcher_round.png')
    c=Image.new('RGBA',(fg,fg),(0,0,0,0));i=int(fg*0.60);c.paste(icon.resize((i,i),Image.LANCZOS),((fg-i)//2,(fg-i)//2));c.save(f'{M}res/mipmap-{d}/ic_launcher_foreground.png')
open(M+'res/values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0A3D33</color>\n</resources>\n')
for f in glob.glob(M+'res/drawable*/splash.png'):
    w,h=Image.open(f).size; im=Image.new('RGB',(w,h),(11,31,42)); s=int(min(w,h)*0.30)
    im.paste(icon.resize((s,s),Image.LANCZOS).convert('RGB'),((w-s)//2,(h-s)//2)); im.save(f)
p=M+'AndroidManifest.xml'; m=open(p).read()
if 'POST_NOTIFICATIONS' not in m:
    m=m.replace('    <uses-permission android:name="android.permission.INTERNET" />\n','''    <!-- No INTERNET permission on purpose: the app is fully offline and sends nothing anywhere. -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
''').replace('android:allowBackup="true"','android:allowBackup="false"')
    open(p,'w').write(m)
