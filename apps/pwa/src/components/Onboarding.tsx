import { useState } from 'react';
import { APP_CONFIG } from '../config/app.config';
import { LANGS } from '../i18n/strings';
import { makeT } from '../i18n';
import type { AppApi } from '../data/useApp';

export function Onboarding({ app }: { app: AppApi }) {
  const lang = app.settings.language;
  const t = makeT(lang);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const finish = (withName: boolean) => app.update({ onboarded: true, userName: withName ? name.trim().slice(0, 30) : '' });
  if (step === 1) {
    return (
      <main className="screen" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 18, padding: '32px 24px', lineHeight: lang === 'en' ? 1.4 : 1.8 }}>
        <img src="./icon.svg" width={96} height={96} alt="" />
        <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{t('greeting')}</div>
        <label htmlFor="nm" style={{ fontSize: '1.0625rem', fontWeight: 600 }}>{t('nameOptional')}</label>
        <input id="nm" data-testid="name-input" value={name} maxLength={30} autoComplete="given-name" placeholder={t('namePlaceholder')} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && finish(true)}
          style={{ width: '100%', height: 56, borderRadius: 16, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', fontSize: '1.125rem', padding: '0 16px', textAlign: 'center' }} />
        <div className="muted" style={{ fontSize: '.8125rem' }}>{t('nameHint')}</div>
        <button className="btn primary" style={{ width: '100%', height: 56 }} onClick={() => finish(true)}>{t('continue')}</button>
        <button className="chip" style={{ height: 44, padding: '0 20px' }} onClick={() => finish(false)}>{t('skip')}</button>
      </main>
    );
  }
  return (
    <main className="screen" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 18, padding: '32px 24px' }}>
      <img src="./icon.svg" width={132} height={132} alt={APP_CONFIG.nameArabic} />
      <div>
        <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{lang === 'ar' ? APP_CONFIG.nameArabic : lang === 'ur' ? APP_CONFIG.nameUrdu : APP_CONFIG.name}</div>
        <div className="muted" style={{ fontSize: '.875rem' }}>{APP_CONFIG.subtitle}</div>
      </div>
      <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: 8 }}>{t('chooseLanguage')}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
        {LANGS.map((l) => (
          <button key={l.id} aria-pressed={lang === l.id} className="opt" style={{ height: 60, fontSize: '1.125rem', fontWeight: 600, borderRadius: 18 }} onClick={() => app.update({ language: l.id })}>
            {l.native}
          </button>
        ))}
      </div>
      <button className="btn primary" style={{ width: '100%', height: 56 }} onClick={() => setStep(1)}>{t('continue')}</button>
      <div className="muted" style={{ fontSize: '.8125rem' }}>{t('privacyNote')}</div>
    </main>
  );
}
