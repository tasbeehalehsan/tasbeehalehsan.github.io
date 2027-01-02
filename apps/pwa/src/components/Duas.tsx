import { useMemo, useState } from 'react';
import { DUAS, DUA_SECTION, DUA_SECTIONS, sectionName } from '@misbaha/content';
import type { Dua, SectionId } from '@misbaha/content';
import { duaCountId } from '@misbaha/core';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';
import { DuaSheet } from './DuaCard';
import { IconBook, IconChevronL, IconChevronR, IconSearch } from './icons';

const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}…`);
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');

/** The Duas tab: search, the Azkar card, ten sections, and a list of dua cards inside each. */
export function Duas({ app, onOpenAzkar }: { app: AppApi; onOpenAzkar: () => void }) {
  const { t, n, lang } = useI18n();
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<SectionId | null>(null);
  const [open, setOpen] = useState<Dua | null>(null);
  const q = norm(query.trim());
  const found = useMemo(() => (q ? DUAS.filter((d) => norm(`${d.title} ${d.occasion} ${d.en} ${d.ur} ${d.arabic} ${d.translit} ${d.ref}`).includes(q)) : []), [q]);
  const listed = q ? found : section ? DUAS.filter((d) => DUA_SECTION[d.id] === section) : [];

  const row = (d: Dua) => {
    const reads = app.perTasbeeh.get(duaCountId(d.id)) ?? 0;
    const main = lang === 'en' ? d.title : lang === 'ur' ? clip(d.ur, 70) : clip(d.arabic, 60);
    return (
      <button key={d.id} className="card" data-testid={`dua-row-${d.id}`} onClick={() => setOpen(d)} style={{ padding: '12px 14px', textAlign: 'start', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, lineHeight: lang === 'en' ? 1.35 : 1.8 }}>
          <b style={{ fontSize: '.9375rem' }}>{main}</b>
          {lang !== 'ar' && <span className="ar muted" lang="ar" dir="rtl" style={{ fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.arabic}</span>}
        </span>
        {reads > 0 && <span className="chip" style={{ flexShrink: 0 }}>×{n(reads)}</span>}
        <span className="flip muted"><IconChevronR size={18} /></span>
      </button>
    );
  };

  return (
    <main className="screen">
      <div className="row" style={{ gap: 8 }}>
        {section && !q && <button className="round small flip" aria-label={t('backLabel')} data-testid="duas-back" onClick={() => setSection(null)}><IconChevronL /></button>}
        <h1 style={{ fontSize: '1.375rem', margin: 0 }}>{section && !q ? sectionName(section, lang) : t('duas')}</h1>
      </div>
      <div className="row card" style={{ padding: '0 12px', gap: 8, height: 48 }}>
        <span className="muted" style={{ display: 'inline-flex' }}><IconSearch size={20} /></span>
        <input id="dua-search" data-testid="dua-search" type="search" value={query} placeholder={t('searchDuas')} aria-label={t('searchDuas')} onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, minWidth: 0, background: 'none', border: 'none', color: 'var(--text)', font: 'inherit', outline: 'none', height: '100%' }} />
      </div>

      {q || section ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} data-testid="dua-list">
          {listed.length === 0 ? <div className="muted" style={{ textAlign: 'center', padding: 24 }}>{t('noDuaResults')}</div> : listed.map(row)}
        </div>
      ) : (
        <>
          <button className="card" data-testid="azkar-card" onClick={onOpenAzkar} style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'start', borderColor: 'var(--accent)' }}>
            <span style={{ width: 44, height: 44, borderRadius: 22, background: 'var(--pad)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><IconBook size={22} /></span>
            <span style={{ flex: 1, minWidth: 0, lineHeight: 1.4 }}>
              <b style={{ color: 'var(--accent)', display: 'block' }}>{t('azkarCardTitle')}</b>
              <span className="muted" style={{ fontSize: '.8125rem' }}>{t('azkarCardSub')}</span>
            </span>
            <span className="flip muted"><IconChevronR size={20} /></span>
          </button>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} data-testid="dua-sections">
            {DUA_SECTIONS.map((s) => {
              const count = DUAS.filter((d) => DUA_SECTION[d.id] === s.id).length;
              return (
                <button key={s.id} className="card" data-testid={`section-${s.id}`} onClick={() => setSection(s.id)} style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'start', gap: 8 }}>
                  <b style={{ fontSize: '.9375rem' }}>{s[lang]}</b>
                  <span className="row muted" style={{ gap: 6, flexShrink: 0, fontSize: '.8125rem' }}>{n(count)} {t('duasCountLabel')}<span className="flip"><IconChevronR size={18} /></span></span>
                </button>
              );
            })}
          </div>
        </>
      )}
      {open && <DuaSheet app={app} dua={open} heading={t('duaSingle')} onClose={() => setOpen(null)} />}
    </main>
  );
}
