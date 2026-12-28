import { useMemo, useState } from 'react';
import { CITIES } from '@misbaha/content';
import type { City } from '@misbaha/content';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';
import { getDevicePosition, settingsForPosition } from '../native/location';
import { nearestCity } from '../data/prayerHelpers';

export function LocationSheet({ app, onClose }: { app: AppApi; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [showCoords, setShowCoords] = useState(false);
  const [lat, setLat] = useState(''), [lon, setLon] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return CITIES;
    return CITIES.filter((c) => [c.en, c.ar, c.ur, c.country].some((x) => x.toLowerCase().includes(s)));
  }, [q]);

  const pickCity = (c: City) => {
    app.update({ location: { cityId: c.id, name: c.en, lat: c.lat, lon: c.lon, tz: c.tz }, prayerMethod: c.method, hanafi: !!c.hanafi, autoLocation: false });
    onClose();
  };
  const useCoords = (la: number, lo: number, name: string) => {
    const n = nearestCity(la, lo);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || n.tz;
    app.update({ location: { cityId: 'custom', name, lat: la, lon: lo, tz }, prayerMethod: n.method, hanafi: !!n.hanafi, autoLocation: false });
    onClose();
  };
  const locate = async () => {
    setBusy(true); setMsg(t('locating'));
    try {
      const pos = await getDevicePosition();
      app.update({ ...settingsForPosition(app.settings, pos), autoLocation: true });
      onClose();
    } catch (e) { setMsg(`${t('locationDenied')} (${String((e as Error)?.message ?? e).slice(0, 90)})`); }
    finally { setBusy(false); }
  };
  const la = Number(lat), lo = Number(lon);
  const coordsOk = lat !== '' && lon !== '' && la >= -90 && la <= 90 && lo >= -180 && lo <= 180;

  return (
    <div className="sheet-back" role="dialog" aria-modal="true" aria-label={t('location')} onClick={onClose}>
      <div className="sheet" style={{ maxHeight: '86dvh' }} onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div style={{ fontSize: '1.125rem', fontWeight: 700 }}>{t('location')}</div>
          <button className="btn" style={{ height: 40, padding: '0 16px' }} onClick={onClose}>{t('close')}</button>
        </div>
        <button className="btn primary" disabled={busy} onClick={locate}>{t('useMyLocation')}</button>
        <label className="row" style={{ justifyContent: 'space-between', gap: 12, fontSize: '.875rem' }}>
          <span style={{ lineHeight: 1.4 }}>{t('autoLocation')}<br /><span className="muted" style={{ fontSize: '.75rem' }}>{t('autoLocationHint')}</span></span>
          <button className="chip" data-testid="auto-location" aria-pressed={app.settings.autoLocation} onClick={() => { if (app.settings.autoLocation) app.update({ autoLocation: false }); else void locate(); }}>{app.settings.autoLocation ? t('on') : t('off')}</button>
        </label>
        {msg && <div className="muted" style={{ fontSize: '.8125rem' }} role="status">{msg}</div>}
        <input id="city-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchCity')} aria-label={t('searchCity')}
          style={{ height: 46, borderRadius: 14, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', padding: '0 14px', font: 'inherit' }} />
        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6, minHeight: 120 }}>
          {list.map((c) => (
            <button key={c.id} className="opt" aria-pressed={app.settings.location.cityId === c.id} style={{ textAlign: 'start', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', gap: 8 }} onClick={() => pickCity(c)}>
              <span style={{ fontWeight: 600 }}>{c[lang]}</span><span className="muted" style={{ fontSize: '.8125rem' }}>{c.country}</span>
            </button>
          ))}
          {list.length === 0 && <div className="muted" style={{ padding: 8 }}>{t('noResults')}</div>}
        </div>
        <button className="btn" onClick={() => setShowCoords((v) => !v)}>{t('coords')}</button>
        {showCoords && (
          <div className="row" style={{ gap: 8 }}>
            <input id="coord-lat" type="number" inputMode="decimal" step="any" placeholder={t('latitude')} aria-label={t('latitude')} value={lat} onChange={(e) => setLat(e.target.value)} style={inp} />
            <input id="coord-lon" type="number" inputMode="decimal" step="any" placeholder={t('longitude')} aria-label={t('longitude')} value={lon} onChange={(e) => setLon(e.target.value)} style={inp} />
            <button className="btn primary" style={{ height: 44, padding: '0 16px' }} disabled={!coordsOk} onClick={() => useCoords(la, lo, `${la.toFixed(2)}, ${lo.toFixed(2)}`)}>{t('save')}</button>
          </div>
        )}
      </div>
    </div>
  );
}
const inp: React.CSSProperties = { flex: 1, minWidth: 0, height: 44, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', padding: '0 10px', font: 'inherit' };
