import { useState } from 'react';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';

export function TasbeehPicker({ app, onClose }: { app: AppApi; onClose: () => void }) {
  const { t, n } = useI18n();
  const [confirm, setConfirm] = useState<string | null>(null);
  return (
    <div className="sheet-back" role="dialog" aria-modal="true" aria-label={t('chooseTasbeeh')} onClick={onClose}>
      <div className="sheet" style={{ maxHeight: '82dvh' }} onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div style={{ fontSize: '1.125rem', fontWeight: 700 }}>{t('chooseTasbeeh')}</div>
          <button className="btn" style={{ height: 40, padding: '0 16px' }} onClick={onClose}>{t('close')}</button>
        </div>
        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {app.tasbeehs.map((d) => (
            <div key={d.id} className="row" style={{ gap: 6, alignItems: 'stretch' }}>
            <button className="opt" aria-pressed={d.id === app.def.id} style={{ textAlign: 'start', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', flexGrow: 1, minWidth: 0 }}
              onClick={() => { app.update({ activeTasbeehId: d.id }); onClose(); }}>
              <span style={{ flexGrow: 1, minWidth: 0, lineHeight: 1.4 }}>
                {d.arabic && <span className="ar" lang="ar" dir="rtl" style={{ display: 'block', fontSize: '1.375rem', color: 'var(--accent)', lineHeight: 1.6 }}>{d.arabic}</span>}
                <span style={{ display: 'block', fontSize: '.8125rem', color: 'var(--muted)' }}>{d.name ?? t(d.nameKey)}</span>
              </span>
              <span style={{ textAlign: 'end', fontSize: '.75rem', color: 'var(--muted)', lineHeight: 1.4, flexShrink: 0 }}>
                {t('target')} {n(d.target)}<br /><b style={{ color: 'var(--text)' }}>{n(app.perTasbeehToday.get(d.id) ?? 0)}</b> {t('today')}
              </span>
            </button>
            {d.name !== undefined && (
              <button className="chip" data-testid="remove-tasbeeh" style={{ flexShrink: 0, padding: '0 12px', color: confirm === d.id ? 'var(--on-accent)' : 'var(--muted)', background: confirm === d.id ? 'var(--accent)' : undefined }}
                onClick={() => { if (confirm === d.id) { app.removeTasbeeh(d.id); setConfirm(null); } else setConfirm(d.id); }}>{confirm === d.id ? t('removeConfirm') : t('remove')}</button>
            )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
