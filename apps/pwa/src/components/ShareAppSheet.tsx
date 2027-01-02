import { useMemo, useState } from 'react';
import { APP_CONFIG } from '../config/app.config';
import { qrMatrix, qrPath, renderQrImage } from '../share/qr';
import { savePicture, shareText, sharePicture, themeColors } from '../share/sharePicture';
import type { AppApi } from '../data/useApp';
import { useI18n } from '../i18n';

/** "Share the app": a QR code made on the phone from the app link, plus buttons to share or copy the link and the picture. */
export function ShareAppSheet({ onClose }: { app?: AppApi; onClose: () => void }) {
  const { t } = useI18n();
  const url = APP_CONFIG.shareUrl || 'https://tasbeehalehsan.github.io/';
  const post = `${APP_CONFIG.name}: ${url}`;
  const m = useMemo(() => qrMatrix(url), [url]);
  const d = useMemo(() => qrPath(m), [m]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const flash = (x: string) => { setNote(x); setTimeout(() => setNote(''), 2600); };
  const fail = (e: unknown) => { if ((e as Error)?.name !== 'AbortError') flash(`${t('shareFailed')} (${String((e as Error)?.message ?? e).slice(0, 50)})`); };
  const picture = () => renderQrImage({ url, title: APP_CONFIG.name, caption: t('qrScan'), colors: themeColors() });
  const link = async () => { try { const r = await shareText({ text: post, title: APP_CONFIG.name }); if (r === 'copied') flash(t('linkCopied')); } catch (e) { fail(e); } };
  const copy = async () => { try { await navigator.clipboard.writeText(url); flash(t('linkCopied')); } catch { flash(t('shareFailed')); } };
  const sharePic = async () => {
    setBusy(true);
    try { const r = await sharePicture({ blob: await picture(), filename: 'tasbeeh-al-ehsan-qr.png', text: post, title: APP_CONFIG.name }); if (r === 'saved') flash(t('shareFallback')); }
    catch (e) { fail(e); } finally { setBusy(false); }
  };
  const save = async () => {
    setBusy(true);
    try { await savePicture(await picture(), 'tasbeeh-al-ehsan-qr.png'); flash(t('qrSaved')); }
    catch { flash(t('qrSaveFailed')); } finally { setBusy(false); }
  };
  const btn = { height: 48, justifyContent: 'center', flex: 1 } as const;
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t('shareApp')} data-testid="share-sheet" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '94dvh', overflowY: 'auto' }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <b style={{ color: 'var(--accent)', fontSize: '1.125rem' }}>{t('shareApp')}</b>
            <div className="muted" style={{ fontSize: '.8125rem' }}>{t('shareAppSub')}</div>
          </div>
          <button className="chip" style={{ height: 40, padding: '0 14px' }} onClick={onClose}>{t('close')}</button>
        </div>
        <div style={{ background: '#fff', borderRadius: 24, padding: 14, alignSelf: 'center', width: 'min(280px,100%)' }}>
          <svg viewBox={`0 0 ${m.length + 8} ${m.length + 8}`} role="img" aria-label={t('qrAlt')} data-testid="qr-svg" style={{ display: 'block', width: '100%', height: 'auto' }} shapeRendering="crispEdges">
            <path d={d} fill="#0A1A22" />
          </svg>
        </div>
        <div className="muted" dir="ltr" style={{ textAlign: 'center', fontSize: '.8125rem', wordBreak: 'break-all' }}>{url.replace(/^https?:\/\//, '')}</div>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn primary" style={btn} data-testid="qr-share-link" onClick={link}>{t('shareLink')}</button>
          <button className="chip" style={btn} data-testid="qr-copy" onClick={copy}>{t('copyLink')}</button>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <button className="chip" style={btn} disabled={busy} data-testid="qr-share-pic" onClick={sharePic}>{t('shareQr')}</button>
          <button className="chip" style={btn} disabled={busy} data-testid="qr-save" onClick={save}>{t('saveQr')}</button>
        </div>
        <div className="muted" style={{ fontSize: '.75rem', lineHeight: 1.6 }}>{t('shareAppHint')}</div>
        <div role="status" className="muted" style={{ minHeight: '1.4em', textAlign: 'center', fontSize: '.8125rem' }}>{note}</div>
      </div>
    </div>
  );
}
