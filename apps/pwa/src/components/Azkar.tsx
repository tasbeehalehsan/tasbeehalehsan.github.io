import { useEffect, useMemo, useRef, useState } from 'react';
import { azkarSteps } from '@misbaha/content';
import type { AzkarStep } from '@misbaha/content';
import { azkarCountId } from '@misbaha/core';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';
import { IconCheck, IconChevronL, IconChevronR } from './icons';

/** Azkar after Salah: one card at a time. Swipe or use Back/Next. Each tap is counted in the lifetime total. */
export function Azkar({ app, onClose }: { app: AppApi; onClose: () => void }) {
  const { t, n, lang } = useI18n();
  const [fajr, setFajr] = useState(false);
  const steps = useMemo(() => azkarSteps(fajr), [fajr]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [idx, setIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const timer = useRef<number>(0);
  const session = Object.values(counts).reduce((a, b) => a + b, 0);

  // Which card is in the middle of the track (works for left-to-right and right-to-left).
  useEffect(() => {
    const root = track.current; if (!root || finished) return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting && e.intersectionRatio >= .6) setIdx(Number((e.target as HTMLElement).dataset.i));
    }, { root, threshold: [.6] });
    cards.current.forEach((c) => c && io.observe(c));
    return () => io.disconnect();
  }, [steps, finished]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const goTo = (i: number) => { cards.current[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); setIdx(i); };
  const next = () => (idx >= steps.length - 1 ? setFinished(true) : goTo(idx + 1));
  const back = () => { if (idx > 0) goTo(idx - 1); };
  const tap = (s: AzkarStep, i: number) => {
    const c = counts[s.id] ?? 0;
    if (c >= s.count) return;
    app.countOther(azkarCountId(s.id));
    setCounts((p) => ({ ...p, [s.id]: c + 1 }));
    if (c + 1 >= s.count) { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => (i >= steps.length - 1 ? setFinished(true) : goTo(i + 1)), 450); }
  };
  const restart = () => { setCounts({}); setIdx(0); setFinished(false); };

  const head = (
    <div className="row" style={{ justifyContent: 'space-between', padding: `calc(10px + var(--sat)) 14px 6px` }}>
      <button className="round small flip" data-overlay-close aria-label={t('backLabel')} onClick={onClose}><IconChevronL /></button>
      <b style={{ color: 'var(--accent)' }}>{t('azkarCardTitle')}</b>
      <span className="muted" style={{ minWidth: 44, textAlign: 'end', fontSize: '.875rem' }} data-testid="azkar-pos">{finished ? '' : `${n(idx + 1)} / ${n(steps.length)}`}</span>
    </div>
  );

  if (finished) {
    return (
      <div className="overlay" data-overlay role="dialog" aria-modal="true" aria-label={t('azkarCardTitle')} data-testid="azkar-done">
        {head}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
          <span style={{ width: 88, height: 88, borderRadius: 44, background: 'var(--pad)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconCheck size={48} /></span>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent)' }}>{t('azkarComplete')}</div>
          <div className="muted">{t('azkarCompleteSub')}</div>
          {session > 0 && <span className="chip">+{n(session)} · {t('azkarCounted')}</span>}
        </div>
        <div className="row" style={{ gap: 10, padding: `8px 18px calc(18px + var(--sab))` }}>
          <button className="chip" style={{ height: 52, flex: 1, justifyContent: 'center' }} onClick={restart}>{t('azkarAgain')}</button>
          <button className="btn primary" style={{ flex: 1 }} onClick={onClose}>{t('doneBtn')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay" data-overlay role="dialog" aria-modal="true" aria-label={t('azkarCardTitle')} data-testid="azkar">
      {head}
      <div className="row" style={{ padding: '0 18px 6px', justifyContent: 'center' }}>
        <button className="chip" aria-pressed={fajr} data-testid="azkar-fajr" onClick={() => setFajr((v) => !v)} style={{ height: 36, borderColor: fajr ? 'var(--accent)' : undefined, color: fajr ? 'var(--accent)' : undefined }}>
          {fajr ? '✓ ' : ''}{t('prayedFajr')} <span style={{ opacity: .7 }}>· {t('fajrExtra')}</span>
        </button>
      </div>
      <div ref={track} className="azkar-track" data-testid="azkar-track">
        {steps.map((s, i) => {
          const c = counts[s.id] ?? 0, full = c >= s.count;
          const R = 54, C = 2 * Math.PI * R, f = C * (c / s.count);
          return (
            <section key={s.id} ref={(el) => { cards.current[i] = el; }} data-i={i} data-testid={`azkar-card-${s.id}`} className="card azkar-card" aria-label={`${n(i + 1)} / ${n(steps.length)}`}>
              <span className="chip" style={{ alignSelf: 'center', color: 'var(--accent2)', fontWeight: 700 }}>{s.count === 1 ? t('readOnce') : `${n(s.count)} ${t('timesLabel')}`}</span>
              <div className="ar" lang="ar" dir="rtl" style={{ fontSize: s.arabic.length > 160 ? '1.3rem' : s.arabic.length > 60 ? '1.6rem' : '2.2rem', lineHeight: 2.05, textAlign: 'center', color: 'var(--accent)' }}>{s.arabic}</div>
              <div style={{ fontSize: '.9375rem', lineHeight: 1.55 }} dir="ltr">{s.en}</div>
              <div lang="ur" dir="rtl" style={{ fontSize: '1rem', lineHeight: 2.1 }}>{s.ur}</div>
              <div className="muted" style={{ fontSize: '.8125rem' }}>{t('duaSource')}: <b style={{ color: 'var(--text)' }}>{s.ref}</b></div>
              <div style={{ flex: 1 }} />
              <button className="disc" data-testid={`azkar-tap-${s.id}`} disabled={full} aria-label={`${s.count === 1 ? t('tapWhenRead') : t('tapPad')}. ${c} / ${s.count}`} onClick={() => tap(s, i)} style={{ width: 132, height: 132, alignSelf: 'center', opacity: full ? .7 : 1 }}>
                <svg width="132" height="132" viewBox="0 0 132 132" style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }} aria-hidden>
                  <circle cx="66" cy="66" r={R} fill="none" stroke="var(--track)" strokeWidth="9" />
                  <circle cx="66" cy="66" r={R} fill="none" stroke={full ? 'var(--accent2)' : 'var(--accent)'} strokeWidth="9" strokeLinecap="round" opacity={c === 0 ? 0 : 1} strokeDasharray={`${f} ${C - f}`} style={{ transition: 'stroke-dasharray .15s' }} />
                </svg>
                <span style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.1, gap: 2 }}>
                  {full ? <IconCheck size={44} /> : s.count === 1 ? <span style={{ fontSize: '.9375rem', fontWeight: 700, padding: '0 14px' }}>{t('tapWhenRead')}</span> : <><span style={{ fontSize: '2.4rem', fontWeight: 700 }}>{n(c)}</span><span className="muted" style={{ fontSize: '.8125rem' }}>{t('of')} {n(s.count)}</span></>}
                </span>
              </button>
            </section>
          );
        })}
      </div>
      <div className="row" style={{ justifyContent: 'center', gap: 6, padding: '10px 0 4px', flexWrap: 'wrap' }} aria-hidden>
        {steps.map((s, i) => <span key={s.id} style={{ width: i === idx ? 20 : 8, height: 8, borderRadius: 4, background: (counts[s.id] ?? 0) >= s.count ? 'var(--accent2)' : i === idx ? 'var(--accent)' : 'var(--track)', transition: 'width .2s' }} />)}
      </div>
      <div className="row" style={{ gap: 10, padding: `6px 18px calc(16px + var(--sab))` }}>
        <button className="chip" style={{ height: 52, flex: 1, justifyContent: 'center', opacity: idx === 0 ? .4 : 1 }} disabled={idx === 0} data-testid="azkar-back" onClick={back}>{t('backLabel')}</button>
        <button className="btn primary" style={{ flex: 1 }} data-testid="azkar-next" onClick={next}>{idx >= steps.length - 1 ? t('doneBtn') : (counts[steps[idx].id] ?? 0) >= steps[idx].count ? t('nextBtn') : t('skipBtn')} <span className="flip" style={{ display: 'inline-flex', verticalAlign: 'middle' }}><IconChevronR size={18} /></span></button>
      </div>
    </div>
  );
}
