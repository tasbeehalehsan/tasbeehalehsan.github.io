import { useMemo, useState } from 'react';
import { countsByDay, dayKey, groupTotals } from '@misbaha/core';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';
import { APP_CONFIG } from '../config/app.config';
import { renderJourneyImage } from '../share/journeyImage';
import { sharePicture, themeColors } from '../share/sharePicture';
import { GoodDeedAccount, GoodDeedCard } from './GoodDeed';

export function Journey({ app }: { app: AppApi }) {
  const { t, n, lang } = useI18n();
  const tz = -new Date().getTimezoneOffset();
  const days = useMemo(() => {
    const m = countsByDay(app.events, tz);
    const out: { key: string; label: string; v: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const ts = Date.now() - i * 86400_000;
      const key = dayKey(ts, tz);
      out.push({ key, label: new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { weekday: 'narrow' }).format(new Date(ts)), v: m.get(key) ?? 0 });
    }
    return out;
  }, [app.events, tz, lang]);
  const max = Math.max(1, ...days.map((d) => d.v));
  const [account, setAccount] = useState(false);
  const [busy, setBusy] = useState(false);
  const rows = useMemo(() => {
    const today = new Map(groupTotals(app.perTasbeehToday).map((r) => [r.key, r.count]));
    return groupTotals(app.perTasbeeh).map((r) => {
      const def = app.tasbeehs.find((d) => d.id === r.key);
      return { key: r.key, name: r.key === 'duas' ? t('groupDuas') : r.key === 'azkar' ? t('groupAzkar') : def ? (def.name ?? t(def.nameKey)) : t('otherLabel'), v: r.count, today: today.get(r.key) ?? 0 };
    });
  }, [app.perTasbeeh, app.perTasbeehToday, app.tasbeehs, t]);
  const [note, setNote] = useState('');
  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(''), 2500); };
  const shareJourney = async () => {
    setBusy(true);
    try {
      const date = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
      // The picture carries the numbers, so the post text is just the link.
      const text = APP_CONFIG.shareUrl ? `${APP_CONFIG.name}: ${APP_CONFIG.shareUrl}` : t('journeyShareTitle');
      const blob = await renderJourneyImage({
        lang, title: t('journeyShareTitle'), date,
        stats: [{ label: t('today'), value: n(app.today) }, { label: t('streak'), value: n(app.streakDays) }, { label: t('total'), value: n(app.total) }, { label: t('thisMonth'), value: n(app.month) }],
        weekTitle: t('last7'), days: days.map((d) => ({ label: d.label, v: d.v, text: n(d.v) })), colors: themeColors(),
      });
      const r = await sharePicture({ blob, filename: 'my-journey.png', text, title: t('journeyShareTitle') });
      if (r === 'saved') flash(t('shareFallback'));
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') flash(`${t('shareFailed')} (${String((e as Error)?.message ?? e).slice(0, 60)})`);
    } finally { setBusy(false); }
  };
  const tile = (label: string, value: string) => (
    <div className="card" style={{ padding: '12px 14px', flex: 1 }}>
      <div className="muted" style={{ fontSize: '.75rem' }}>{label}</div>
      <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--accent)' }}>{value}</div>
    </div>
  );
  return (
    <main className="screen">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '1.375rem', margin: 0 }}>{t('journey')}</h1>
        <button className="chip" data-testid="journey-share" disabled={busy} onClick={shareJourney}>{busy ? t('sharing') : t('share')}</button>
      </div>
      {note && <div className="muted" role="status" style={{ fontSize: '.8125rem' }}>{note}</div>}
      {app.settings.ledgerVisible && <GoodDeedCard app={app} onOpen={() => setAccount(true)} />}
      {account && <GoodDeedAccount app={app} onClose={() => setAccount(false)} />}
      <div className="row" style={{ gap: 10 }}>{tile(t('today'), n(app.today))}{tile(t('streak'), `${n(app.streakDays)}`)}</div>
      <div className="row" style={{ gap: 10 }}>{tile(t('total'), n(app.total))}{tile(app.def.name ?? t(app.def.nameKey), n(app.cur.lifetime))}</div>
      <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="muted" style={{ fontSize: '.8125rem' }}>{t('goals')}</div>
        {([['today', app.today, app.settings.dailyGoal], ['thisWeek', app.week, app.settings.weeklyGoal], ['thisMonth', app.month, app.settings.monthlyGoal]] as const).map(([k, v, g]) => (
          <div key={k}>
            <div className="row" style={{ justifyContent: 'space-between', fontSize: '.875rem', marginBottom: 4 }}>
              <span>{t(k)}</span>
              <span className="muted"><b style={{ color: v >= g ? 'var(--accent2)' : 'var(--text)' }}>{n(v)}</b> / {n(g)}{v >= g ? ` · ${t('goalReached')}` : ''}</span>
            </div>
            <div role="progressbar" aria-valuenow={Math.min(v, g)} aria-valuemin={0} aria-valuemax={g} aria-label={t(k)} style={{ height: 10, borderRadius: 5, background: 'var(--track)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.min(100, Math.round((v / g) * 100))}%`, background: v >= g ? 'var(--accent2)' : 'var(--accent)', borderRadius: 5 }} />
            </div>
          </div>
        ))}
      </div>
      <div className="card" style={{ padding: 16 }}>
        <div className="muted" style={{ fontSize: '.8125rem', marginBottom: 10 }}>{t('last7')}</div>
        <div role="img" aria-label={t('last7')} style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 130 }}>
          {days.map((d) => (
            <div key={d.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 4 }}>
              <span style={{ fontSize: '.6875rem' }} className="muted">{d.v > 0 ? n(d.v) : ''}</span>
              <div className="bar" style={{ width: '100%', height: `${Math.round((d.v / max) * 88)}%`, opacity: d.v ? 1 : .35 }} />
              <span style={{ fontSize: '.6875rem' }} className="muted">{d.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="muted" style={{ fontSize: '.8125rem' }}>{t('perTasbeeh')}</div>
        {rows.map((r) => {
          const top = Math.max(1, ...rows.map((x) => x.v));
          return (
            <div key={r.key}>
              <div className="row" style={{ justifyContent: 'space-between', gap: 8, fontSize: '.875rem' }}>
                <span style={{ minWidth: 0 }}>{r.name}</span>
                <span style={{ flexShrink: 0 }}><b>{n(r.v)}</b> <span className="muted">· {n(r.today)} {t('today')}</span></span>
              </div>
              <div style={{ height: 6, borderRadius: 3, background: 'var(--track)', marginTop: 4 }}><div style={{ height: '100%', width: `${Math.round((r.v / top) * 100)}%`, background: 'var(--accent2)', borderRadius: 3 }} /></div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
