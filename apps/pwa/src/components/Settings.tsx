import { useState } from 'react';
import type { CounterStyle, LangId, PatternStyle, ThemeId } from '@misbaha/core';
import { APP_CONFIG } from '../config/app.config';
import { LANGS } from '../i18n/strings';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';
import { IconChevronR, IconQr } from './icons';
import { isNativeApp, requestAlertPermission } from '../native/adhan';

const Opt = ({ on, onClick, title, hint, children }: { on: boolean; onClick: () => void; title: string; hint?: string; children: React.ReactNode }) => (
  <button className="opt" aria-pressed={on} onClick={onClick}>
    <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
    <div className="name">{title}</div>
    {hint && <div className="hint">{hint}</div>}
  </button>
);


function GoalEditor({ label, id, value, presets, onChange }: { label: string; id: string; value: number; presets: number[]; onChange: (v: number) => void }) {
  const { t, n } = useI18n();
  const isCustom = !presets.includes(value);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const save = () => {
    const v = Math.round(Number(draft));
    if (Number.isFinite(v) && v >= 1 && v <= 1_000_000) { onChange(v); setEditing(false); }
  };
  const bad = draft !== '' && !(Number(draft) >= 1 && Number(draft) <= 1_000_000);
  return (
    <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)' }}>
      <div style={{ fontSize: '.9375rem', fontWeight: 600, marginBottom: 8 }}>{label}</div>
      <div className="seg" style={{ flexWrap: 'wrap' }}>
        {presets.map((g) => <button key={g} aria-pressed={value === g && !editing} onClick={() => { setEditing(false); onChange(g); }}>{n(g)}</button>)}
        <button aria-pressed={isCustom || editing} onClick={() => { setDraft(String(value)); setEditing(true); }}>{t('custom')}{isCustom && !editing ? ` · ${n(value)}` : ''}</button>
      </div>
      {editing && (
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <input id={id} type="number" inputMode="numeric" min={1} max={1000000} value={draft} aria-label={t('customGoalHint')} aria-invalid={bad}
            onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()}
            style={{ flexGrow: 1, minWidth: 0, height: 44, borderRadius: 12, border: `1px solid ${bad ? '#d9534f' : 'var(--border)'}`, background: 'var(--bg)', color: 'var(--text)', padding: '0 12px', font: 'inherit' }} />
          <button className="btn primary" style={{ height: 44, padding: '0 18px' }} disabled={bad || draft === ''} onClick={save}>{t('save')}</button>
        </div>
      )}
      {editing && <div className="muted" style={{ fontSize: '.75rem', marginTop: 4 }}>{t('customGoalHint')}</div>}
    </div>
  );
}

export function Settings({ app, onShare }: { app: AppApi; onShare: () => void }) {
  const { t } = useI18n();
  const s = app.settings;
  const [remNote, setRemNote] = useState('');
  const onOff = (v: boolean, set: (x: boolean) => void) => <span className="seg">{([[true, 'on'], [false, 'off']] as const).map(([x, k]) => <button key={k} aria-pressed={v === x} onClick={() => set(x)}>{t(k)}</button>)}</span>;
  const setReminder = async (on: boolean) => {
    app.update({ duaReminder: on }); setRemNote('');
    if (on && isNativeApp() && !(await requestAlertPermission())) setRemNote(t('reminderNeedsPermission'));
  };
  const style = (v: CounterStyle) => () => app.update({ counterStyle: v });
  const pat = (v: PatternStyle) => () => app.update({ pattern: v });
  const theme = (v: ThemeId) => () => app.update({ theme: v });
  const sw = (bg: string, border: string) => <span style={{ width: 28, height: 28, borderRadius: 14, background: bg, border: `2px solid ${border}`, display: 'inline-block' }} />;
  const head = (x: string) => <div className="muted" style={{ fontSize: '.8125rem', fontWeight: 600, margin: '4px 0 8px' }}>{x.toUpperCase()}</div>;
  return (
    <main className="screen">
      <h1 style={{ fontSize: '1.375rem', margin: 0 }}>{t('settings')}</h1>
      <section>
        {head(t('counterStyle'))}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          <Opt on={s.counterStyle === 'ring'} onClick={style('ring')} title={t('ring')} hint={t('ringHint')}>
            <span style={{ width: 54, height: 54, borderRadius: '50%', border: '6px solid var(--track)', borderTopColor: 'var(--accent)', borderRightColor: 'var(--accent)' }} />
          </Opt>
          <Opt on={s.counterStyle === 'pad'} onClick={style('pad')} title={t('pad')} hint={t('padHint')}>
            <span style={{ width: 58, height: 52, borderRadius: 14, background: 'var(--pad)' }} />
          </Opt>
          <Opt on={s.counterStyle === 'beads'} onClick={style('beads')} title={t('beads')} hint={t('beadsHint')}>
            <span style={{ width: 54, height: 54, borderRadius: '50%', border: '5px dotted var(--accent2)' }} />
          </Opt>
        </div>
      </section>
      <section>
        {head(t('colourTheme'))}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          <Opt on={s.theme === 'midnight'} onClick={theme('midnight')} title={t('midnight')}>{sw('#0B1F2A', '#E0B24F')}</Opt>
          <Opt on={s.theme === 'emerald'} onClick={theme('emerald')} title={t('emerald')}>{sw('#FBF7EE', '#0E6B54')}</Opt>
          <Opt on={s.theme === 'sandstone'} onClick={theme('sandstone')} title={t('sandstone')}>{sw('#F3E9DA', '#2F3E8F')}</Opt>
        </div>
      </section>
      <section>
        {head(t('patternStyle'))}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          <Opt on={s.pattern === 'star'} onClick={pat('star')} title={t('patStar')}><span className="pat-thumb star" /></Opt>
          <Opt on={s.pattern === 'lattice'} onClick={pat('lattice')} title={t('patLattice')}><span className="pat-thumb lattice" /></Opt>
          <Opt on={s.pattern === 'scales'} onClick={pat('scales')} title={t('patScales')}><span className="pat-thumb scales" /></Opt>
        </div>
      </section>
      <section className="card list" style={{ overflow: 'hidden' }}>
        <div><label htmlFor="nm-set">{t('yourName')}</label>
          <input id="nm-set" data-testid="name-setting" value={s.userName} maxLength={30} placeholder={t('namePlaceholder')} onChange={(e) => app.update({ userName: e.target.value.slice(0, 30) })} style={{ background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 10, height: 36, padding: '0 10px', width: '55%', textAlign: 'end', fontSize: '1rem' }} /></div>
        <div><span>{t('language')}</span>
          <span className="seg">{LANGS.map((l) => <button key={l.id} aria-pressed={s.language === l.id} onClick={() => app.update({ language: l.id as LangId })}>{l.native}</button>)}</span></div>
        <div><span>{t('textSize')}</span>
          <span className="seg">{([['normal', 0], ['large', 1], ['xlarge', 2]] as const).map(([k, v]) => <button key={k} aria-pressed={s.textSize === v} onClick={() => app.update({ textSize: v })}>{t(k)}</button>)}</span></div>
        <div><span>{t('vibration')}</span>
          <span className="seg">{([[true, 'on'], [false, 'off']] as const).map(([v, k]) => <button key={k} aria-pressed={s.vibrate === v} onClick={() => app.update({ vibrate: v })}>{t(k)}</button>)}</span></div>
        <div><span>{t('weekStarts')}</span>
          <span className="seg">{([['sat', 6], ['sun', 0], ['mon', 1]] as const).map(([k, v]) => <button key={k} aria-pressed={s.weekStart === v} onClick={() => app.update({ weekStart: v })}>{t(k)}</button>)}</span></div>
      </section>
      <section>
        {head(t('goals'))}
        <div className="card" style={{ overflow: 'hidden' }}>
          <GoalEditor id="goal-daily" label={t('dailyGoal')} value={s.dailyGoal} presets={[33, 100, 300]} onChange={(v) => app.update({ dailyGoal: v })} />
          <GoalEditor id="goal-weekly" label={t('weeklyGoal')} value={s.weeklyGoal} presets={[300, 700, 2100]} onChange={(v) => app.update({ weeklyGoal: v })} />
          <GoalEditor id="goal-monthly" label={t('monthlyGoal')} value={s.monthlyGoal} presets={[1000, 3000, 10000]} onChange={(v) => app.update({ monthlyGoal: v })} />
        </div>
      </section>
      <section>
        {head(t('settingsDuas'))}
        <div className="card list" style={{ overflow: 'hidden' }}>
          <div data-testid="set-reminder"><span style={{ minWidth: 0 }}>{t('duaReminder')}<br /><span className="muted" style={{ fontSize: '.75rem' }}>{t('duaReminderHint')}</span></span>{onOff(s.duaReminder, (v) => { void setReminder(v); })}</div>
          {s.duaReminder && <div><span>{t('reminderWhen')}</span>
            <span className="seg">{([['maghrib', 'afterMaghrib'], ['fixed', 'fixedTime']] as const).map(([v, k]) => <button key={v} data-testid={`rem-${v}`} aria-pressed={s.duaReminderMode === v} onClick={() => app.update({ duaReminderMode: v })}>{t(k)}</button>)}</span></div>}
          {s.duaReminder && s.duaReminderMode === 'fixed' && <div><label htmlFor="rem-time">{t('reminderTimeLabel')}</label>
            <input id="rem-time" data-testid="rem-time" type="time" value={s.duaReminderTime} onChange={(e) => e.target.value && app.update({ duaReminderTime: e.target.value })} style={{ background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 10, height: 40, padding: '0 10px', font: 'inherit' }} /></div>}
        </div>
        {s.duaReminder && s.duaReminderMode === 'maghrib' && <div className="muted" style={{ fontSize: '.75rem', marginTop: 6 }}>{t('reminderMaghribNote')}</div>}
        {!isNativeApp() && <div className="muted" style={{ fontSize: '.75rem', marginTop: 6 }}>{t('appOnlyNote')}</div>}
        {remNote && <div role="status" style={{ fontSize: '.8125rem', marginTop: 6, color: 'var(--accent)' }}>{remNote}</div>}
      </section>
      <section>
        {head(t('settingsAccount'))}
        <div className="card list" style={{ overflow: 'hidden' }}>
          <div data-testid="set-ledger"><span>{t('showAccount')}</span>{onOff(s.ledgerVisible, (v) => app.update({ ledgerVisible: v }))}</div>
          <div data-testid="set-exit"><span style={{ minWidth: 0 }}>{t('exitSummary')}<br /><span className="muted" style={{ fontSize: '.75rem' }}>{t('exitSummaryHint')}</span></span>{onOff(s.exitSummary, (v) => app.update({ exitSummary: v }))}</div>
        </div>
      </section>
      <section>
        {head(t('settingsShare'))}
        <button className="card" data-testid="settings-share" onClick={onShare} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', width: '100%', textAlign: 'start' }}>
          <span style={{ color: 'var(--accent)', display: 'inline-flex' }}><IconQr size={24} /></span>
          <span style={{ flex: 1 }}><b>{t('shareApp')}</b><br /><span className="muted" style={{ fontSize: '.75rem' }}>{t('shareAppSub')}</span></span>
          <span className="flip"><IconChevronR size={20} /></span>
        </button>
      </section>
      {APP_CONFIG.support.enabled && (
        <button className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderColor: 'var(--accent)', textAlign: 'start' }} onClick={() => app.setSupportOpen(true)}>
          <span><b style={{ color: 'var(--accent)' }}>{t('supportApp')}</b><br /><span className="muted" style={{ fontSize: '.75rem' }}>{t('supportSub')}</span></span>
          <span className="flip"><IconChevronR size={20} /></span>
        </button>
      )}
      <div className="muted" style={{ fontSize: '.75rem', lineHeight: 1.6 }}>
        {APP_CONFIG.name} {t('version')} {APP_CONFIG.version} · {t('contact')}: {APP_CONFIG.supportEmail}<br />{t('draftNote')}
        {!app.persistent && <><br />⚠ Private mode: counts will not be saved.</>}
      </div>
    </main>
  );
}
