import { useEffect, useMemo, useState } from 'react';
import { useApp } from './data/useApp';
import { I18nContext, dirOf, fmtNum, makeT } from './i18n';
import { Home } from './components/Home';
import { Journey } from './components/Journey';
import { Settings } from './components/Settings';
import { PrayerScreen } from './components/PrayerScreen';
import { Onboarding } from './components/Onboarding';
import { SupportSheet } from './components/SupportSheet';
import { isNativeApp, scheduleAdhanAlerts } from './native/adhan';
import { setSystemBarStyle } from './native/system';
import { IconBars, IconClock, IconCount, IconGear } from './components/icons';

type Tab = 'count' | 'prayer' | 'journey' | 'settings';
const SCALE = [1, 1.15, 1.3];

export default function App() {
  const app = useApp();
  const [tab, setTab] = useState<Tab>('count');
  const { language, theme, textSize, pattern } = app.settings;

  useEffect(() => {
    const r = document.documentElement;
    r.lang = language; r.dir = dirOf(language); r.dataset.theme = theme; r.dataset.pattern = pattern;
    r.style.setProperty('--scale', String(SCALE[textSize]));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(r).getPropertyValue('--bg').trim() || '#0B1F2A');
  }, [language, theme, textSize, pattern]);

  useEffect(() => { setSystemBarStyle(app.settings.theme !== 'sandstone'); }, [app.settings.theme]);
  // Android app only: keep the prayer-time alerts in step with the settings (and top up the 7-day window on every launch).
  const st = app.settings;
  useEffect(() => {
    if (!app.ready || !isNativeApp()) return;
    const t = makeT(st.language);
    scheduleAdhanAlerts(st, { title: (p) => t(p), body: t('alertBody'), channel: t('alertChannel') }).catch(() => {});
  }, [app.ready, st.adhanAlerts, st.language, st.location, st.prayerMethod, st.hanafi, st.prayerOffsets]);

  const ctx = useMemo(() => ({ t: makeT(language), lang: language, n: (x: number) => fmtNum(x, language) }), [language]);
  if (!app.ready) return null;
  if (!app.settings.onboarded) return <I18nContext.Provider value={ctx}><Onboarding app={app} /></I18nContext.Provider>;

  const { t } = ctx;
  const item = (id: Tab, label: string, icon: React.ReactNode) => (
    <button aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>{icon}{label}</button>
  );
  return (
    <I18nContext.Provider value={ctx}>
      {tab === 'count' && <Home app={app} />}
      {tab === 'prayer' && <PrayerScreen app={app} />}
      {tab === 'journey' && <Journey app={app} />}
      {tab === 'settings' && <Settings app={app} />}
      <nav className="nav" aria-label="Main">
        {item('count', t('count'), <IconCount />)}
        {item('prayer', t('prayer'), <IconClock />)}
        {item('journey', t('journey'), <IconBars />)}
        {item('settings', t('settings'), <IconGear />)}
      </nav>
      {app.supportOpen && <SupportSheet app={app} />}
    </I18nContext.Provider>
  );
}
