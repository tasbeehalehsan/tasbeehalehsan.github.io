import { useEffect, useRef } from 'react';
import { angleDiff, cardinal, distanceToKaabaKm, qiblaBearing } from '@misbaha/core';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';
import { cityLabel } from '../data/prayerHelpers';
import { useCompass } from '../data/useCompass';

const ALIGN = 3; // degrees either side that count as "facing the Qibla"

/** Full-screen Qibla compass. The dial turns with the phone; the gold Kaaba marker sits at the Qibla bearing. */
export function QiblaScreen({ app, onClose }: { app: AppApi; onClose: () => void }) {
  const { t, n, lang } = useI18n();
  const s = app.settings;
  const { lat, lon } = s.location;
  const bearing = qiblaBearing(lat, lon);
  const km = Math.round(distanceToKaabaKm(lat, lon));
  const { state, heading, start } = useCompass();
  const live = state === 'active' && heading !== null;
  const h = live ? heading! : 0;
  const diff = live ? angleDiff(h, bearing) : 0;
  const aligned = live && Math.abs(diff) <= ALIGN;
  const deg = (x: number) => `\u2066${n(Math.round(x))}°\u2069`; // isolate so the degree sign stays after the number in RTL

  const buzzed = useRef(false);
  useEffect(() => {
    if (aligned && !buzzed.current) { buzzed.current = true; if (s.vibrate) navigator.vibrate?.(40); }
    if (!aligned && Math.abs(diff) > ALIGN + 4) buzzed.current = false;
  }, [aligned, diff, s.vibrate]);

  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  const R = 130;
  const pt = (deg: number, r: number) => [150 + r * Math.sin((deg * Math.PI) / 180), 150 - r * Math.cos((deg * Math.PI) / 180)];
  const ringColor = aligned ? 'var(--accent)' : 'var(--border)';

  return (
    <div className="qibla-screen" role="dialog" aria-modal="true" aria-label={t('qiblaDirection')}>
      <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
        <div style={{ lineHeight: lang === 'en' ? 1.35 : 1.8, minWidth: 0 }}>
          <h1 style={{ fontSize: '1.375rem', margin: 0 }}>{t('qiblaDirection')}</h1>
          <div className="muted" style={{ fontSize: '.8125rem' }}>{cityLabel(s, lang)}</div>
        </div>
        <button className="chip" style={{ height: 40, padding: '0 14px', fontWeight: 600, flexShrink: 0 }} onClick={onClose}>{t('close')}</button>
      </div>

      <div className="qibla-status" aria-live="polite" data-testid="qibla-status" style={{ color: aligned ? 'var(--accent)' : 'var(--text)', lineHeight: lang === 'en' ? 1.3 : 1.8 }}>
        {aligned ? t('facingQibla')
          : live ? `${diff > 0 ? t('turnRight') : t('turnLeft')} ${deg(Math.abs(diff))}`
          : `${deg(bearing)} ${t('card_' + cardinal(bearing))}`}
      </div>

      <svg viewBox="0 0 300 300" className="qibla-dial" role="img" aria-label={`${t('qibla')} ${Math.round(bearing)}°`} data-testid="qibla-dial" data-heading={live ? Math.round(h) : ''} data-aligned={aligned ? '1' : '0'}>
        <circle cx="150" cy="150" r={R + 12} fill="var(--surface)" stroke={ringColor} strokeWidth={aligned ? 4 : 2} />
        <g transform={`rotate(${-h} 150 150)`} style={{ transition: live ? 'none' : 'transform .3s' }}>
          {ticks.map((d) => {
            const major = d % 90 === 0, mid = d % 45 === 0, ten = d % 15 === 0;
            const [x1, y1] = pt(d, R), [x2, y2] = pt(d, R - (major ? 16 : mid ? 12 : ten ? 9 : 5));
            return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={major ? 'var(--text)' : 'var(--muted)'} strokeWidth={major ? 2.4 : 1.2} />;
          })}
          {([['N', 0], ['E', 90], ['S', 180], ['W', 270]] as const).map(([c, d]) => {
            const [x, y] = pt(d, R - 32);
            return <text key={c} x={x} y={y} textAnchor="middle" dominantBaseline="central" transform={`rotate(${h} ${x} ${y})`} fontSize="17" fontWeight="700" fill={c === 'N' ? 'var(--accent2)' : 'var(--text)'}>{t('dial_' + c)}</text>;
          })}
          {/* Qibla line and Kaaba marker */}
          <g transform={`rotate(${bearing} 150 150)`}>
            <line x1="150" y1="150" x2="150" y2="52" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeDasharray={aligned ? '0' : '2 7'} />
            <g transform="translate(150 36)">
              <rect x="-15" y="-15" width="30" height="30" rx="5" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2.5" />
              <rect x="-15" y="-7" width="30" height="5" fill="var(--accent)" />
              <rect x="-4" y="1" width="8" height="12" rx="1.5" fill="var(--accent)" opacity=".85" />
            </g>
          </g>
        </g>
        {/* fixed pointer: the top edge of the phone */}
        <path d="M150 6 l9 17 h-18z" fill={aligned ? 'var(--accent)' : 'var(--text)'} />
        <circle cx="150" cy="150" r="5" fill="var(--accent)" />
      </svg>

      <div className="card" style={{ padding: '12px 16px', lineHeight: lang === 'en' ? 1.5 : 1.9 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><span className="muted">{t('qibla')}</span><b data-testid="qibla-bearing">{deg(bearing)} {t('card_' + cardinal(bearing))}</b></div>
        <div className="muted" style={{ fontSize: '.75rem' }}>{t('qiblaFrom')}</div>
        <div style={{ marginTop: 2 }}><b>{n(km)}</b> <span className="muted">{t('kmAway')}</span></div>
        {live && <div style={{ marginTop: 6 }}><span className="muted">{t('yourHeading')}</span> <b>{deg(h)} {t('card_' + cardinal(h))}</b></div>}
      </div>

      {state === 'idle' && <button className="btn primary" onClick={start}>{t('enableCompass')}</button>}
      {(state === 'asking' || state === 'waiting') && <div className="muted" style={{ textAlign: 'center' }}>{t('compassStarting')}</div>}
      {state === 'denied' && <div className="muted" style={{ lineHeight: 1.6 }}>{t('compassDenied')}</div>}
      {state === 'none' && <div className="muted" style={{ lineHeight: 1.6 }}>{t('noCompass')}</div>}
      {(live || state === 'idle') && <div className="muted" style={{ fontSize: '.8125rem', lineHeight: lang === 'en' ? 1.5 : 1.9 }}>{t('calibrate')}</div>}
      <div className="muted" style={{ fontSize: '.75rem', lineHeight: lang === 'en' ? 1.5 : 1.9 }}>{t('compassNote')}</div>
    </div>
  );
}
