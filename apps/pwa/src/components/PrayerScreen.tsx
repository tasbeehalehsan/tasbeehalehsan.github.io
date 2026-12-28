import { useEffect, useMemo, useState } from 'react';
import { cardinal, hijriFromYMD, qiblaBearing, hijriMonthName, isRamadan, nextRamadan } from '@misbaha/core';
import { PRAYER_ORDER, computeDay, countdownParts, formatTime, localYMD, nextPrayer } from '@misbaha/prayer';
import type { AppApi } from '../data/useApp';
import { fmtPlain, useI18n } from '../i18n';
import { useNow } from '../data/useNow';
import { cityLabel, configOf, localeOf, methodLabel, placeOf } from '../data/prayerHelpers';
import { LocationSheet } from './LocationSheet';
import { QiblaScreen } from './QiblaScreen';
import { IconCompass } from './icons';
import { PrayerSettingsSheet } from './PrayerSettingsSheet';
import { alertErrorText, exactAlarmsAllowed, getAlertStatus, isNativeApp, onAlertStatus, requestAlertPermission, requestExactAlarms, runAlertDiagnostics, sendTestAlert, withTimeout } from '../native/adhan';
import { APP_VERSION } from '../version';

export function PrayerScreen({ app }: { app: AppApi }) {
  const { t, n, lang } = useI18n();
  const [locOpen, setLocOpen] = useState(false);
  const [setOpen, setSetOpen] = useState(false);
  const [qiblaOpen, setQiblaOpen] = useState(false);
  const now = useNow(1000);
  const s = app.settings;
  const [alertMsg, setAlertMsg] = useState('');
  const toggleAlerts = async () => {
    setAlertMsg('');
    try {
      if (s.adhanAlerts) { app.update({ adhanAlerts: false }); return; }
      const ok = await withTimeout(requestAlertPermission());
      if (!ok) { setAlertMsg(t('alertDenied')); return; }
      app.update({ adhanAlerts: true });
    } catch (e) { setAlertMsg(`${t('alertError')}: ${alertErrorText(e)}`); }
  };
  const alertTexts = () => ({ title: (p: string) => t(p as never), body: t('alertBody'), channel: t('alertChannel'), testTitle: t('alertTestTitle'), testBody: t('alertTestBody') });
  const testAlert = async () => {
    setAlertMsg('');
    try { await withTimeout(sendTestAlert(alertTexts() as never)); setAlertMsg(t('alertTestSent')); }
    catch (e) { setAlertMsg(`${t('alertError')}: ${alertErrorText(e)}`); }
  };
  const [diag, setDiag] = useState<string[]>([]);
  const [diagBusy, setDiagBusy] = useState(false);
  const runDiag = async () => { setDiag([]); setDiagBusy(true); try { await runAlertDiagnostics((l) => setDiag((d) => [...d, l])); } finally { setDiagBusy(false); } };
  const allowExact = async () => {
    setAlertMsg('');
    try { await withTimeout(requestExactAlarms(), 60000); setTimeout(() => app.update({ adhanAlerts: true }), 0); }
    catch (e) { setAlertMsg(`${t('alertError')}: ${alertErrorText(e)}`); }
  };
  const [exactOk, setExactOk] = useState<boolean | null>(null);
  useEffect(() => { if (isNativeApp() && s.adhanAlerts) exactAlarmsAllowed().then(setExactOk); }, [s.adhanAlerts, alertMsg]);
  const [, bump] = useState(0);
  useEffect(() => onAlertStatus(() => bump((x) => x + 1)), []);
  const st = getAlertStatus();
  const place = placeOf(s), cfg = configOf(s);
  const next = useMemo(() => nextPrayer(place, cfg, now), [s.location, s.prayerMethod, s.hanafi, s.prayerOffsets, Math.floor(now.getTime() / 1000)]); // eslint-disable-line react-hooks/exhaustive-deps
  const loc = localeOf(lang);
  const fmt = (d: Date) => formatTime(d, place.tz, s.hour12, loc);
  const cd = countdownParts(next.at.getTime() - now.getTime());
  const span = next.at.getTime() - next.previous.at.getTime();
  const pct = Math.min(100, Math.max(0, ((now.getTime() - next.previous.at.getTime()) / span) * 100));
  const today = localYMD(place.tz, now);
  const h = hijriFromYMD(today.y, today.m, today.d, s.hijriAdjust);
  const hijriText = `${n(h.day)} ${hijriMonthName(h.month, lang === 'en' ? 'en' : lang)} ${fmtPlain(h.year, lang)} ${lang === 'en' ? 'AH' : 'هـ'}`;
  const greg = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : loc, { timeZone: place.tz, weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  const ram = useMemo(() => nextRamadan(today.y, today.m, today.d, s.hijriAdjust), [today.y, today.m, today.d, s.hijriAdjust]);
  const inRamadan = isRamadan(h);
  const ramDate = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : loc, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Date.UTC(ram.y, ram.m - 1, ram.d)));
  const todayTimes = next.today.times;
  const cdText = `${cd.h > 0 ? `${n(cd.h)}${t('hUnit')} ` : ''}${n(cd.m)}${t('mUnit')}${cd.h === 0 && lang === 'en' ? ` ${n(cd.s)}` : ''}`;
  void computeDay;

  return (
    <main className="screen">
      <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
        <div style={{ lineHeight: lang === 'en' ? 1.35 : 1.8, minWidth: 0 }}>
          <h1 style={{ fontSize: '1.375rem', margin: 0 }}>{t('prayer')}</h1>
          <div className="muted" style={{ fontSize: '.8125rem' }}>{cityLabel(s, lang)} · {greg}</div>
        </div>
        <button className="chip" style={{ height: 40, padding: '0 14px', color: 'var(--accent)', fontWeight: 600, flexShrink: 0 }} onClick={() => setLocOpen(true)}>{t('changeLocation')}</button>
      </div>

      <div className="card" style={{ padding: '18px 16px', textAlign: 'center', lineHeight: lang === 'en' ? 1.3 : 1.75, background: 'var(--surface)' }}>
        <div className="muted" style={{ fontSize: '.8125rem' }}>{t('nextPrayer')}</div>
        <div style={{ fontSize: '2.125rem', fontWeight: 700, color: 'var(--accent)' }}>{t(next.name)}</div>
        <div style={{ fontSize: '2.5rem', fontWeight: 700, letterSpacing: -1 }}>{fmt(next.at)}</div>
        <div style={{ fontSize: '1rem', color: 'var(--accent2)', fontWeight: 700, marginTop: 2 }} aria-live="off">{cdText}</div>
        <div role="progressbar" aria-label={t('nextPrayer')} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} style={{ height: 6, borderRadius: 3, background: 'var(--track)', marginTop: 12, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent)' }} />
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {PRAYER_ORDER.map((k) => {
          const isNext = k === next.name, past = todayTimes[k] < now && !isNext;
          return (
            <div key={k} className="row" style={{ justifyContent: 'space-between', padding: '0 16px', height: 52, borderBottom: '1px solid var(--border)', background: isNext ? 'color-mix(in srgb, var(--accent) 16%, transparent)' : 'transparent', color: isNext ? 'var(--accent)' : past ? 'var(--muted)' : 'var(--text)', fontWeight: isNext ? 700 : 500 }}>
              <span className="row" style={{ gap: 10 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: isNext ? 'var(--accent)' : past ? 'var(--accent2)' : 'var(--track)' }} />{t(k)}</span>
              <span>{fmt(todayTimes[k])}</span>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ padding: '12px 16px', lineHeight: lang === 'en' ? 1.45 : 1.9 }}>
        <div style={{ fontWeight: 700, color: 'var(--accent)' }}>{hijriText}</div>
        {inRamadan ? (
          <div style={{ marginTop: 6 }}>
            <div style={{ fontWeight: 700 }}>{t('ramadanMubarak')} · {t('ramadanDay')} {n(h.day)}</div>
            <div className="row" style={{ justifyContent: 'space-between', fontSize: '.9375rem', marginTop: 4 }}><span>{t('suhoor')}</span><b>{fmt(todayTimes.fajr)}</b></div>
            <div className="row" style={{ justifyContent: 'space-between', fontSize: '.9375rem' }}><span>{t('iftar')}</span><b>{fmt(todayTimes.maghrib)}</b></div>
          </div>
        ) : (
          <div className="muted" style={{ fontSize: '.875rem', marginTop: 4 }}>
            {t('ramadanIn')} <b style={{ color: 'var(--text)' }}>{n(ram.daysAway)} {t('days')}</b> · {t('ramadanApprox')} {ramDate}
          </div>
        )}
      </div>

      <button className="card" data-testid="open-qibla" style={{ padding: '12px 16px', textAlign: 'start', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, lineHeight: lang === 'en' ? 1.4 : 1.8 }} onClick={() => setQiblaOpen(true)}>
        <span className="row" style={{ gap: 12 }}><span style={{ color: 'var(--accent)' }}><IconCompass size={26} /></span><span><b>{t('openQibla')}</b><br /><span className="muted" style={{ fontSize: '.75rem' }}>{`\u2066${n(Math.round(qiblaBearing(s.location.lat, s.location.lon)))}°\u2069`} {t('card_' + cardinal(qiblaBearing(s.location.lat, s.location.lon)))}</span></span></span>
        <span style={{ color: 'var(--accent)', fontWeight: 700 }}>›</span>
      </button>

      <button className="card" style={{ padding: '12px 16px', textAlign: 'start', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }} onClick={() => setSetOpen(true)}>
        <span style={{ lineHeight: 1.4 }}><b>{t('prayerSettings')}</b><br /><span className="muted" style={{ fontSize: '.75rem' }}>{methodLabel(s.prayerMethod, lang)} · {s.hanafi ? t('hanafi') : t('standard')}</span></span>
        <span style={{ color: 'var(--accent)', fontWeight: 700 }}>›</span>
      </button>
      {isNativeApp() ? (
        <div className="card" style={{ padding: '12px 16px' }}>
          <div className="row" style={{ justifyContent: 'space-between', gap: 12 }}>
            <span style={{ lineHeight: 1.4 }}><b>{t('adhanAlerts')}</b><br /><span className="muted" style={{ fontSize: '.75rem' }}>{t('adhanAlertsHint')}</span></span>
            <button className="chip" data-testid="adhan-toggle" aria-pressed={s.adhanAlerts} onClick={toggleAlerts}>{s.adhanAlerts ? t('on') : t('off')}</button>
          </div>
          {s.adhanAlerts && st && !st.error && <div className="muted" style={{ fontSize: '.75rem', marginTop: 6 }}>{n(st.count)} {t('alertCount')}</div>}
          {s.adhanAlerts && st?.error && <div style={{ fontSize: '.75rem', marginTop: 6, color: 'var(--danger, #ff8a80)' }}>{t('alertError')}: {st.error}</div>}
          {s.adhanAlerts && exactOk === false && (
            <div style={{ marginTop: 8 }}>
              <div className="muted" style={{ fontSize: '.75rem' }}>{t('alertExactOff')}</div>
              <button className="chip" style={{ marginTop: 6 }} data-testid="adhan-exact" onClick={allowExact}>{t('alertExactBtn')}</button>
            </div>
          )}
          {alertMsg && <div className="muted" role="status" style={{ fontSize: '.75rem', marginTop: 6 }}>{alertMsg}</div>}
          <button className="chip" style={{ marginTop: 10 }} data-testid="adhan-test" onClick={testAlert}>{t('alertTest')}</button>
          <button className="chip" style={{ marginTop: 10, marginInlineStart: 8 }} data-testid="adhan-diag" disabled={diagBusy} onClick={runDiag}>Check alerts (v{APP_VERSION})</button>
          {diag.length > 0 && <pre data-testid="adhan-diag-out" dir="ltr" style={{ fontSize: '.65rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word', marginTop: 8, textAlign: 'left', userSelect: 'text' }}>{diag.join('\n')}</pre>}
        </div>
      ) : (
        <div className="muted" style={{ fontSize: '.75rem', lineHeight: 1.5 }}>{t('adhanNote')}</div>
      )}

      {locOpen && <LocationSheet app={app} onClose={() => setLocOpen(false)} />}
      {qiblaOpen && <QiblaScreen app={app} onClose={() => setQiblaOpen(false)} />}
      {setOpen && <PrayerSettingsSheet app={app} onClose={() => setSetOpen(false)} />}
    </main>
  );
}
