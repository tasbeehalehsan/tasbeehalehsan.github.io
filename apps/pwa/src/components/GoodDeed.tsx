import { useMemo } from 'react';
import { groupTotals, hasanatOf, HASANAT_PER_COUNT } from '@misbaha/core';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';
import { exitApp } from '../native/app';
import { Coin, CoinStack, MiniCoin } from './Coin';
import { IconChevronL, IconChevronR, IconTap } from './icons';

/** Names for the rows of the account: dua reads and azkar are one row each, every tasbeeh keeps its own. */
function useRows(app: AppApi) {
  const { t } = useI18n();
  return useMemo(() => {
    const rows = groupTotals(app.perTasbeeh).map((r) => {
      const def = app.tasbeehs.find((d) => d.id === r.key);
      const name = r.key === 'duas' ? t('groupDuas') : r.key === 'azkar' ? t('groupAzkar') : def ? (def.name ?? t(def.nameKey)) : t('otherLabel');
      return { key: r.key, name, count: r.count };
    });
    const top = rows.slice(0, 5), rest = rows.slice(5).reduce((a, r) => a + r.count, 0);
    return rest > 0 ? [...top, { key: 'other', name: t('otherLabel'), count: rest }] : top;
  }, [app.perTasbeeh, app.tasbeehs, t]);
}

/** The prominent card at the top of the Journey screen. */
export function GoodDeedCard({ app, onOpen }: { app: AppApi; onOpen: () => void }) {
  const { t, n } = useI18n();
  return (
    <button className="card" data-testid="account-card" onClick={onOpen} style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'start', borderColor: 'var(--accent)' }}>
      <Coin size={56} />
      <span style={{ flex: 1, minWidth: 0, lineHeight: 1.3 }}>
        <span className="muted" style={{ fontSize: '.8125rem', display: 'block' }}>{t('goodDeed')}</span>
        <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent)' }} data-testid="account-total">{n(hasanatOf(app.total))}</span>
        <span className="muted" style={{ fontSize: '.8125rem' }}> {t('hasanat')} · {t('atLeast')}</span>
        {app.today > 0 && <span style={{ display: 'block', fontSize: '.8125rem', color: 'var(--accent2)', fontWeight: 700 }}>+{n(hasanatOf(app.today))} {t('accountToday')}</span>}
      </span>
      <span className="flip muted"><IconChevronR size={20} /></span>
    </button>
  );
}

/** Detail screen. Pictures first, very little text. */
export function GoodDeedAccount({ app, onClose }: { app: AppApi; onClose: () => void }) {
  const { t, n } = useI18n();
  const rows = useRows(app);
  const total = hasanatOf(app.total);
  const top = Math.max(1, ...rows.map((r) => r.count));
  const arrow = <span className="flip muted" style={{ display: 'inline-flex' }}><IconChevronR size={22} /></span>;
  return (
    <div className="overlay" data-overlay role="dialog" aria-modal="true" aria-label={t('goodDeedDeposit')} data-testid="account-detail">
      <div className="row" style={{ justifyContent: 'space-between', padding: 'calc(10px + var(--sat)) 14px 6px' }}>
        <button className="round small flip" data-overlay-close aria-label={t('backLabel')} onClick={onClose}><IconChevronL /></button>
        <b style={{ color: 'var(--accent)' }}>{t('goodDeedDeposit')}</b>
        <span style={{ width: 44 }} />
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 18px calc(24px + var(--sab))', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <Coin size={84} />
          <div style={{ fontSize: '2.6rem', fontWeight: 800, color: 'var(--accent)', lineHeight: 1.15 }} data-testid="account-detail-total">{n(total)}</div>
          <div className="muted">{t('hasanat')} · {t('atLeast')}</div>
          {app.today > 0 && <span className="chip" style={{ marginTop: 6, color: 'var(--accent2)', fontWeight: 700 }}>+{n(hasanatOf(app.today))} {t('accountToday')}</span>}
        </div>

        {/* counts × 10 → coins */}
        <div className="card" style={{ padding: '16px 10px' }} data-testid="account-formula">
          <div className="hd-row" style={{ justifyContent: 'space-around', gap: 4 }}>
            <div style={{ textAlign: 'center', minWidth: 0 }}>
              <span style={{ width: 56, height: 56, borderRadius: 28, background: 'var(--pad)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><IconTap size={28} /></span>
              <div style={{ fontWeight: 800, fontSize: '1.125rem' }}>{n(app.total)}</div>
              <div className="muted" style={{ fontSize: '.6875rem' }}>{t('yourCounts')}</div>
            </div>
            {arrow}
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 64, height: 44, padding: '0 12px', borderRadius: 22, border: '2px solid var(--accent)', color: 'var(--accent)', fontWeight: 800, fontSize: '1.25rem' }}>×{n(HASANAT_PER_COUNT)}</span>
              <div className="muted" style={{ fontSize: '.6875rem', marginTop: 4 }}>{t('quranRef')}</div>
            </div>
            {arrow}
            <div style={{ textAlign: 'center', minWidth: 0 }}>
              <CoinStack size={64} />
              <div style={{ fontWeight: 800, fontSize: '1.125rem', color: 'var(--accent)' }}>{n(total)}</div>
              <div className="muted" style={{ fontSize: '.6875rem' }}>{t('hasanat')}</div>
            </div>
          </div>
          {/* one count is ten coins */}
          <div className="hd-row" style={{ justifyContent: 'center', gap: 12, marginTop: 16, paddingTop: 14, borderTop: '1px dashed var(--border)' }}>
            <div style={{ textAlign: 'center' }}>
              <span style={{ width: 34, height: 34, borderRadius: 17, background: 'var(--pad)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><IconTap size={18} /></span>
              <div className="muted" style={{ fontSize: '.6875rem' }}>{t('oneCount')}</div>
            </div>
            <span style={{ fontWeight: 800, color: 'var(--accent)' }}>=</span>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,18px)', gap: 3, justifyContent: 'center' }} aria-label={t('tenCoins')}>
                {Array.from({ length: HASANAT_PER_COUNT }, (_, i) => <MiniCoin key={i} />)}
              </div>
              <div className="muted" style={{ fontSize: '.6875rem', marginTop: 2 }}>{t('tenCoins')}</div>
            </div>
          </div>
        </div>

        {/* where the coins came from */}
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }} data-testid="account-rows">
          <div className="muted" style={{ fontSize: '.8125rem' }}>{t('whereFrom')}</div>
          {rows.length === 0 && <div className="muted" style={{ fontSize: '.875rem' }}>{t('noCountsYet')}</div>}
          {rows.map((r) => (
            <div key={r.key}>
              <div className="row" style={{ justifyContent: 'space-between', gap: 8, fontSize: '.875rem', marginBottom: 4 }}>
                <span style={{ minWidth: 0 }}>{r.name}</span>
                <b style={{ color: 'var(--accent)', flexShrink: 0 }}>{n(hasanatOf(r.count))}</b>
              </div>
              <div className="hd-bar"><i style={{ width: `${Math.max(3, Math.round((r.count / top) * 100))}%` }} /></div>
            </div>
          ))}
        </div>

        <div className="row" style={{ gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          <span className="chip">{t('hadithRef')} · {t('hadithLine')}</span>
        </div>
        <div className="muted" style={{ fontSize: '.75rem', lineHeight: 1.7, textAlign: 'center' }}>{t('accountNote')}</div>
        <button className="chip" style={{ height: 44, justifyContent: 'center' }} data-testid="account-hide" onClick={() => { app.update({ ledgerVisible: false }); onClose(); }}>{t('hideAccount')}</button>
      </div>
    </div>
  );
}

/** "Before you go": shown at most once a day when the Android back button is pressed on the home screen. */
export function ExitSummary({ app, onClose, onSee }: { app: AppApi; onClose: () => void; onSee: () => void }) {
  const { t, n } = useI18n();
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t('beforeYouGo')} data-testid="exit-summary" onClick={(e) => e.stopPropagation()} style={{ alignItems: 'center', textAlign: 'center' }}>
        <div className="muted" style={{ fontSize: '.875rem' }}>{t('beforeYouGo')}</div>
        <Coin size={72} />
        <div className="muted">{t('todayAdded')}</div>
        <div style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--accent)', lineHeight: 1.1 }} data-testid="exit-today">+{n(hasanatOf(app.today))}</div>
        <div className="muted" style={{ fontSize: '.875rem' }}>{t('hasanat')} · {t('atLeast')}</div>
        <div style={{ fontSize: '.9375rem' }}>{t('goodDeed')}: <b>{n(hasanatOf(app.total))}</b></div>
        <div className="muted" style={{ fontSize: '.75rem', lineHeight: 1.6 }}>{t('accountNote')}</div>
        <div className="row" style={{ gap: 10, width: '100%' }}>
          <button className="chip" style={{ height: 52, flex: 1, justifyContent: 'center' }} data-testid="exit-close" onClick={() => { void exitApp(); }}>{t('closeApp')}</button>
          <button className="btn primary" style={{ flex: 1 }} data-testid="exit-see" onClick={onSee}>{t('seeAccount')}</button>
        </div>
      </div>
    </div>
  );
}
