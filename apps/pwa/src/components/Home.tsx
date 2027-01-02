import { useEffect, useState } from 'react';
import { hijriFromYMD, hijriMonthName } from '@misbaha/core';
import type { AppApi } from '../data/useApp';
import { fmtPlain, useI18n } from '../i18n';
import { CounterView } from './CounterView';
import { TasbeehPicker } from './TasbeehPicker';
import { nextPrayer, countdownParts, localYMD } from '@misbaha/prayer';
import { useNow } from '../data/useNow';
import { configOf, placeOf } from '../data/prayerHelpers';
import { DuaCard } from './DuaCard';
import { IconBook, IconChevronL, IconChevronR, IconMinus, IconQr, IconReset, IconUndo } from './icons';

export function Home({ app, onShare, onOpenAzkar, duaSignal }: { app: AppApi; onShare: () => void; onOpenAzkar: () => void; duaSignal: number }) {
  const { t, n, lang } = useI18n();
  const { def, settings, cur, today, streakDays, total, roundFlash } = app;
  const list = app.tasbeehs;
  const label = def.name ?? t(def.nameKey);
  const idx = list.findIndex((d) => d.id === def.id);
  const go = (delta: number) => app.update({ activeTasbeehId: list[(idx + delta + list.length) % list.length].id });
  const now = useNow(30000);
  const ymd = localYMD(settings.location.tz, now);
  const hj = hijriFromYMD(ymd.y, ymd.m, ymd.d, settings.hijriAdjust);
  const hijri = `${n(hj.day)} ${hijriMonthName(hj.month, lang)} ${fmtPlain(hj.year, lang)}`;
  const greg = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { timeZone: settings.location.tz, weekday: 'short', day: 'numeric', month: 'short' }).format(now);
  const [toast, setToast] = useState(false);
  const [picker, setPicker] = useState(false);
  const np = nextPrayer(placeOf(settings), configOf(settings), now);
  const cd = countdownParts(np.at.getTime() - now.getTime());
  const npText = `${t(np.name)} · ${cd.h > 0 ? `${n(cd.h)}${t('hUnit')} ` : ''}${n(cd.m)}${t('mUnit')}`;
  useEffect(() => {
    if (roundFlash === 0) return;
    setToast(true);
    const id = setTimeout(() => setToast(false), 1600);
    return () => clearTimeout(id);
  }, [roundFlash]);

  return (
    <main className="screen">
      {toast && <div className="toast" role="status">{t('roundDone')}</div>}
      <div className="row" style={{ justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
        <div data-testid="greeting" style={{ lineHeight: lang === 'en' ? 1.3 : 1.8, minWidth: 0 }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{t('greeting')}{settings.userName.trim() ? `${lang === 'en' ? ',' : '،'} ${settings.userName.trim()}` : ''}</div>
          <div className="muted" style={{ fontSize: '.875rem' }}>{t('blessing')}</div>
        </div>
        <button className="round small" data-testid="share-app" aria-label={t('shareApp')} onClick={onShare} style={{ color: 'var(--accent)', flexShrink: 0 }}><IconQr size={22} /></button>
      </div>
      <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
        <div className="muted" style={{ fontSize: '.8125rem', lineHeight: 1.4, minWidth: 0 }}>{greg}{hijri ? ` · ${hijri}` : ''}</div>
        <span className="chip" style={{ flexShrink: 0, color: 'var(--accent2)', fontWeight: 600 }} aria-label={t('nextPrayer')}>{npText}</span>
      </div>

      <div className="card row" style={{ justifyContent: 'space-between', padding: '10px 8px' }}>
        <button className="round small flip" style={{ border: 'none', background: 'none' }} aria-label={t('prev')} onClick={() => go(-1)}><IconChevronL /></button>
        <button style={{ textAlign: 'center', lineHeight: 1.3, background: 'none', border: 'none', flexGrow: 1, minWidth: 0, padding: '2px 4px' }} aria-label={t('chooseTasbeeh')} onClick={() => setPicker(true)}>
          {def.arabic
            ? <div className="ar" lang="ar" dir="rtl" style={{ fontSize: def.arabic.length > 100 ? '1.125rem' : def.arabic.length > 40 ? '1.25rem' : def.arabic.length > 20 ? '1.5rem' : '2rem', color: 'var(--accent)', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{def.arabic}</div>
            : <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent)' }}>{label}</div>}
          <div className="muted" style={{ fontSize: '.8125rem' }}>{def.arabic ? `${label} · ` : ''}{n(idx + 1)}/{n(list.length)} ▾</div>
        </button>
        <button className="round small flip" style={{ border: 'none', background: 'none' }} aria-label={t('next')} onClick={() => go(1)}><IconChevronR /></button>
      </div>

      <CounterView app={app} />
      {picker && <TasbeehPicker app={app} onClose={() => setPicker(false)} />}

      <div className="row" style={{ justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="chip">{t('today')} <b>{n(today)}</b> / {n(settings.dailyGoal)}</span>
        <span className="chip">{t('streak')} <b>{n(streakDays)}</b></span>
        <span className="chip">{t('all')} <b>{n(total)}</b></span>
      </div>

      <div className="row" style={{ justifyContent: 'center', gap: 14, alignItems: 'flex-start' }}>
        <div className="ctl"><button className="round" aria-label={t('minusOne')} disabled={cur.round === 0} onClick={app.minus}><IconMinus size={26} /></button><span>{t('minusOne')}</span></div>
        <div className="ctl"><button className="round" aria-label={t('undo')} disabled={!app.canUndo} onClick={app.undo}><IconUndo size={24} /></button><span>{t('undo')}</span></div>
        <div className="ctl"><button className="round" aria-label={t('reset')} disabled={cur.round === 0} onClick={app.reset}><IconReset size={24} /></button><span>{t('reset')}</span></div>
      </div>

      <DuaCard app={app} openSignal={duaSignal} />
      <button className="card" data-testid="azkar-banner" onClick={onOpenAzkar} style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'start' }}>
        <span style={{ width: 40, height: 40, borderRadius: 20, background: 'var(--pad)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><IconBook size={20} /></span>
        <span style={{ flex: 1, minWidth: 0, lineHeight: 1.4 }}><b style={{ color: 'var(--accent)', display: 'block' }}>{t('azkarBanner')}</b><span className="muted" style={{ fontSize: '.8125rem' }}>{t('azkarBannerSub')}</span></span>
        <span className="flip muted"><IconChevronR size={20} /></span>
      </button>
    </main>
  );
}
