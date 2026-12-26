import { useMemo, useState } from 'react';
import { APP_CONFIG } from '../config/app.config';
import { renderDuaImage } from '../share/duaImage';
import { dayNumber, duaIndexForDay } from '@misbaha/core';
import { DUAS } from '@misbaha/content';
import type { Dua } from '@misbaha/content';
import { localYMD } from '@misbaha/prayer';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';
import { useNow } from '../data/useNow';

const meaning = (d: Dua, lang: string) => (lang === 'ur' ? d.ur : d.en);

/** Home card showing today's dua; tapping opens the full dua with browse buttons. */
export function DuaCard({ app }: { app: AppApi }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const now = useNow(60000);
  const ymd = localYMD(app.settings.location.tz, now);
  const today = dayNumber(ymd.y, ymd.m, ymd.d);
  const idx = useMemo(() => duaIndexForDay(DUAS.length, today), [today]);
  const d = DUAS[idx];
  return (
    <>
      <button className="card" data-testid="dua-card" onClick={() => setOpen(true)} style={{ padding: '12px 16px', textAlign: 'start', display: 'flex', flexDirection: 'column', gap: 4, lineHeight: lang === 'en' ? 1.4 : 1.8 }}>
        <span className="row" style={{ justifyContent: 'space-between' }}>
          <b style={{ color: 'var(--accent)' }}>{t('duaOfDay')}</b>
          <span style={{ color: 'var(--accent2)', fontWeight: 600, fontSize: '.875rem' }}>{t('duaOpen')} ›</span>
        </span>
        <span className="ar" lang="ar" dir="rtl" style={{ fontSize: '1.25rem', lineHeight: 1.9, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{d.arabic}</span>
      </button>
      {open && <DuaSheet app={app} dua={d} onClose={() => setOpen(false)} />}
    </>
  );
}

function DuaSheet({ app, dua: d, onClose }: { app: AppApi; dua: Dua; onClose: () => void }) {
  const { t, n, lang } = useI18n();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const addWith = (target: number) => { app.addTasbeeh(d.title, d.arabic, target); setNote(t('addedToCounter')); setTimeout(onClose, 900); };
  const plain = `${d.arabic}\n\n${meaning(d, lang)}\n\n${d.ref}`;
  const shareText = `${t('shareText')}\n\n${plain}${APP_CONFIG.shareUrl ? `\n\n${APP_CONFIG.name}: ${APP_CONFIG.shareUrl}` : ''}`;
  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(''), 2500); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(shareText); flash(t('copied')); } catch { flash(t('shareFailed')); }
  };
  const share = async () => {
    setBusy(true);
    try {
      const cs = getComputedStyle(document.documentElement);
      const v = (n: string) => cs.getPropertyValue(n).trim();
      const blob = await renderDuaImage({
        dua: d, lang, appName: APP_CONFIG.name, appNameArabic: APP_CONFIG.nameArabic, title: t('duaOfDay'), url: APP_CONFIG.shareUrl,
        colors: { bg: v('--bg') || '#0B1F2A', surface: v('--surface') || '#12303D', accent: v('--accent') || '#E0B24F', text: v('--text') || '#EAF2EF', muted: v('--muted') || '#9DB3B0' },
      });
      const file = new File([blob], 'dua-of-the-day.png', { type: 'image/png' });
      const data: ShareData = { files: [file], text: shareText, title: t('duaOfDay') };
      if (navigator.canShare?.(data)) { await navigator.share(data); return; }
      // No file sharing here (some browsers): save the picture and copy the text
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dua-of-the-day.png'; document.body.appendChild(a); a.click(); a.remove();
      try { await navigator.clipboard.writeText(shareText); } catch { /* ignore */ }
      flash(t('shareFallback'));
    } catch (e) {
      if ((e as DOMException)?.name !== 'AbortError') flash(t('shareFailed')); // AbortError = user closed the share sheet
    } finally { setBusy(false); }
  };
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t('duaOfDay')} data-testid="dua-sheet" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '92vh', overflowY: 'auto', lineHeight: lang === 'en' ? 1.5 : 1.9 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <b style={{ color: 'var(--accent)', fontSize: '1.125rem' }}>{t('duaOfDay')}</b>
          <button className="chip" style={{ height: 40, padding: '0 14px' }} onClick={onClose}>{t('close')}</button>
        </div>
        {lang === 'en' && <div className="muted" style={{ fontSize: '.8125rem' }}>{d.title} · {d.occasion}</div>}
        <div className="ar" lang="ar" dir="rtl" data-testid="dua-arabic" style={{ fontSize: d.arabic.length > 160 ? '1.375rem' : '1.75rem', lineHeight: 2.1, textAlign: 'center', color: 'var(--accent)' }}>{d.arabic}</div>
        {lang !== 'ur' && <div className="muted" style={{ fontSize: '.9375rem', fontStyle: 'italic', textAlign: 'center', lineHeight: 1.5 }} dir="ltr">{d.translit}</div>}
        <div style={{ fontSize: '1rem' }}>
          <div className="muted" style={{ fontSize: '.75rem' }}>{t('duaTranslation')}</div>
          <div data-testid="dua-meaning">{meaning(d, lang)}</div>
        </div>
        <div style={{ fontSize: '.875rem' }}><span className="muted">{t('duaSource')}: </span><b>{d.ref}</b></div>
        <div className="muted" style={{ fontSize: '.8125rem' }}>{t('duaPrayHint')}</div>
        <div className="row" style={{ gap: 10 }}>
          <button className="chip" style={{ height: 48, flex: 1, justifyContent: 'center' }} data-testid="dua-copy" onClick={copy}>{t('copy')}</button>
          <button className="btn primary" style={{ height: 48, flex: 1 }} data-testid="dua-share" disabled={busy} onClick={share}>{busy ? t('sharing') : t('share')}</button>
        </div>
        {!picking
          ? <button className="chip" data-testid="dua-add" style={{ height: 48, justifyContent: 'center' }} onClick={() => setPicking(true)}>{t('addToCounter')}</button>
          : <div className="row" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <span className="muted" style={{ fontSize: '.8125rem', width: '100%', textAlign: 'center' }}>{t('chooseRound')}</span>
              {[7, 11, 33, 100].map((x) => <button key={x} className="chip" data-testid={`dua-add-${x}`} style={{ height: 44, minWidth: 64, justifyContent: 'center' }} onClick={() => addWith(x)}>{n(x)}</button>)}
            </div>}
        <div role="status" className="muted" data-testid="dua-note" style={{ minHeight: '1.4em', textAlign: 'center', fontSize: '.8125rem' }}>{note}</div>
      </div>
    </div>
  );
}
