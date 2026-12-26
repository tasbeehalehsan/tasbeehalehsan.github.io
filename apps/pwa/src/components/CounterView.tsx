import { roundView } from '@misbaha/core';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';
import { IconPlus } from './icons';

/** The three interchangeable counter faces. They share one tap handler; only the drawing differs. */
export function CounterView({ app }: { app: AppApi }) {
  const { t, n } = useI18n();
  const { def, cur, settings, tap } = app;
  const rv = roundView(cur.round, def);
  const label = `${t('tapPad')}. ${rv.position} ${t('of')} ${rv.target}`;

  if (settings.counterStyle === 'pad') {
    const N = rv.target > 40 ? 33 : rv.target;
    const filled = rv.position === 0 ? 0 : Math.max(1, Math.round((rv.position / rv.target) * N));
    return (
      <>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div style={{ lineHeight: 1 }}>
            <span style={{ fontSize: '5.2rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: -3 }}>{n(rv.position)}</span>
            <span className="muted" style={{ fontSize: '1.25rem', fontWeight: 700 }}> / {n(rv.target)}</span>
          </div>
          {rv.completedRounds > 0 && <span className="chip">×{n(rv.completedRounds)}</span>}
        </div>
        <div aria-hidden style={{ display: 'flex', gap: 3 }}>
          {Array.from({ length: N }, (_, i) => <span key={i} style={{ flex: 1, height: 10, borderRadius: 5, background: i < filled ? 'var(--accent)' : 'var(--track)' }} />)}
        </div>
        <button className="pad" aria-label={label} onClick={tap}>
          <IconPlus size={56} />
          <span style={{ fontSize: '1.375rem', fontWeight: 800 }}>{t('tapPad')}</span>
          <span style={{ fontSize: '.875rem', opacity: .9 }}>{t('tapPadHint')}</span>
        </button>
      </>
    );
  }

  const size = 268, c = size / 2;
  if (settings.counterStyle === 'beads') {
    const N = rv.target > 40 ? 33 : rv.target;
    const filled = rv.position === 0 ? 0 : Math.max(1, Math.round((rv.position / rv.target) * N));
    const R = 106, d = N > 34 ? 11 : 12;
    return (
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button className="disc" aria-label={label} onClick={tap} style={{ width: size, height: size }}>
          {Array.from({ length: N }, (_, i) => {
            const a = -Math.PI / 2 + (2 * Math.PI * i) / N;
            return <span key={i} style={{ position: 'absolute', left: c + R * Math.cos(a) - d / 2, top: c + R * Math.sin(a) - d / 2, width: d, height: d, borderRadius: '50%', background: i < filled ? 'var(--accent)' : 'var(--track)' }} />;
          })}
          <Centre rv={rv} />
        </button>
      </div>
    );
  }

  const r = 118, C = 2 * Math.PI * r, f = C * (rv.position / rv.target);
  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
      <button className="disc" aria-label={label} onClick={tap} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: 'absolute', left: 0, top: 0, transform: 'rotate(-90deg)' }} aria-hidden>
          <circle cx={c} cy={c} r={r} fill="none" stroke="var(--track)" strokeWidth={12} />
          <circle cx={c} cy={c} r={r} fill="none" stroke="var(--accent)" strokeWidth={12} strokeLinecap="round" opacity={f === 0 ? 0 : 1} strokeDasharray={`${f} ${C - f}`} style={{ transition: 'stroke-dasharray .15s' }} />
        </svg>
        <Centre rv={rv} showHint />
      </button>
    </div>
  );

  function Centre({ rv, showHint }: { rv: ReturnType<typeof roundView>; showHint?: boolean }) {
    return (
      <span style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
        <span style={{ fontSize: '5.25rem', fontWeight: 700, letterSpacing: -2 }}>{n(rv.position)}</span>
        <span className="muted" style={{ fontSize: '.9375rem', marginTop: 8 }}>{t('of')} {n(rv.target)}{rv.completedRounds > 0 ? ` · ×${n(rv.completedRounds)}` : ''}</span>
        {showHint && <span style={{ fontSize: '.8125rem', color: 'var(--accent2)', marginTop: 14, fontWeight: 600 }}>{t('tapToCount')}</span>}
      </span>
    );
  }
}
