import { METHODS } from '@misbaha/content';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';

const NAMES = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;

export function PrayerSettingsSheet({ app, onClose }: { app: AppApi; onClose: () => void }) {
  const { t, n, lang } = useI18n();
  const s = app.settings;
  const bump = (k: (typeof NAMES)[number], by: number) => app.update({ prayerOffsets: { ...s.prayerOffsets, [k]: Math.max(-15, Math.min(15, s.prayerOffsets[k] + by)) } });
  const step = (v: number) => (v > 0 ? `+${n(v)}` : n(v));
  const head = (x: string) => <div className="muted" style={{ fontSize: '.8125rem', fontWeight: 600, margin: '6px 0 6px' }}>{x.toUpperCase()}</div>;
  return (
    <div className="sheet-back" role="dialog" aria-modal="true" aria-label={t('prayerSettings')} onClick={onClose}>
      <div className="sheet" style={{ maxHeight: '88dvh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div style={{ fontSize: '1.125rem', fontWeight: 700 }}>{t('prayerSettings')}</div>
          <button className="btn primary" style={{ height: 40, padding: '0 16px' }} onClick={onClose}>{t('done')}</button>
        </div>
        <div>
          {head(t('calcMethod'))}
          <select id="method" aria-label={t('calcMethod')} value={s.prayerMethod} onChange={(e) => app.update({ prayerMethod: e.target.value as never })}
            style={{ width: '100%', height: 46, borderRadius: 14, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', padding: '0 10px', font: 'inherit' }}>
            {METHODS.map((m) => <option key={m.id} value={m.id}>{m[lang]}</option>)}
          </select>
          <div className="muted" style={{ fontSize: '.75rem', marginTop: 6 }}>{t('methodNote')}</div>
        </div>
        <div>
          {head(t('asrMethod'))}
          <span className="seg"><button aria-pressed={!s.hanafi} onClick={() => app.update({ hanafi: false })}>{t('standard')}</button><button aria-pressed={s.hanafi} onClick={() => app.update({ hanafi: true })}>{t('hanafi')}</button></span>
        </div>
        <div>
          {head(t('hour12'))}
          <span className="seg"><button aria-pressed={s.hour12} onClick={() => app.update({ hour12: true })}>{t('h12')}</button><button aria-pressed={!s.hour12} onClick={() => app.update({ hour12: false })}>{t('h24')}</button></span>
        </div>
        <div>
          {head(t('hijriAdjust'))}
          <span className="seg">{[-2, -1, 0, 1, 2].map((v) => <button key={v} aria-pressed={s.hijriAdjust === v} onClick={() => app.update({ hijriAdjust: v })}>{v > 0 ? `+${n(v)}` : n(v)}</button>)}</span>
        </div>
        <div>
          {head(t('adjustTimes'))}
          <div className="card" style={{ overflow: 'hidden' }}>
            {NAMES.map((k) => (
              <div key={k} className="row" style={{ justifyContent: 'space-between', padding: '4px 14px', minHeight: 50, borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 600 }}>{t(k)}</span>
                <span className="row" style={{ gap: 10 }}>
                  <button className="round small" aria-label={`${t(k)} −`} onClick={() => bump(k, -1)}>−</button>
                  <span style={{ minWidth: 34, textAlign: 'center', fontWeight: 700 }}>{step(s.prayerOffsets[k])}</span>
                  <button className="round small" aria-label={`${t(k)} +`} onClick={() => bump(k, 1)}>+</button>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
