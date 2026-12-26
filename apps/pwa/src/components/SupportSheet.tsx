import { useState } from 'react';
import { APP_CONFIG } from '../config/app.config';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';

function CopyRow({ label, value }: { label: string; value: string }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* clipboard blocked */ }
  };
  return (
    <div className="card row" style={{ padding: '10px 12px', gap: 10, background: 'var(--bg)' }}>
      <span style={{ flexGrow: 1, minWidth: 0, lineHeight: 1.35 }}>
        <span className="muted" style={{ display: 'block', fontSize: '.75rem' }}>{label}</span>
        <span style={{ display: 'block', fontSize: '.9375rem', fontWeight: 600, wordBreak: 'break-all' }} dir="ltr">{value}</span>
      </span>
      <button className="btn primary" style={{ height: 40, padding: '0 16px' }} onClick={copy}>{done ? t('copied') : t('copy')}</button>
    </div>
  );
}

export function SupportSheet({ app }: { app: AppApi }) {
  const { t } = useI18n();
  const c = APP_CONFIG.support;
  return (
    <div className="sheet-back" role="dialog" aria-modal="true" aria-label={t('supportApp')}>
      <div className="sheet">
        <div style={{ width: 44, height: 5, borderRadius: 3, background: 'var(--border)', margin: '0 auto' }} />
        <div style={{ lineHeight: 1.4 }}>
          <div style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--accent)' }}>{t('supportTitle')} {APP_CONFIG.name}</div>
          <div className="muted" style={{ fontSize: '.875rem', marginTop: 4 }}>{APP_CONFIG.name} {t('supportBody')}</div>
        </div>
        <CopyRow label={t('paypal')} value={c.paypal} />
        <CopyRow label={`${t('bank')} · ${c.ibanHolder}`} value={c.iban} />
        <div className="muted" style={{ fontSize: '.75rem', lineHeight: 1.4 }}>{t('supportNote')}</div>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn" style={{ flex: 1 }} onClick={() => app.closeSupport(false)}>{t('notNow')}</button>
          <button className="btn muted" style={{ flex: 1 }} onClick={() => app.closeSupport(true)}>{t('dontAsk')}</button>
        </div>
      </div>
    </div>
  );
}
