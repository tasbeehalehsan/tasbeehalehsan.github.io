import { useCallback, useEffect, useRef, useState } from 'react';
import { headingFromOrientation, norm360, smoothHeading } from '@misbaha/core';

export type CompassState = 'idle' | 'asking' | 'waiting' | 'active' | 'denied' | 'none';

type IOSOrientationEvent = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };
type IOSCtor = { requestPermission?: () => Promise<'granted' | 'denied'> };

/**
 * Live compass heading from the phone's own sensors (browser built-in API, no outside services).
 * - Android/Chrome: `deviceorientationabsolute` (north-referenced).
 * - iPhone/Safari: `webkitCompassHeading`, needs a tap to grant permission.
 * Readings that are not north-referenced are ignored, because a Qibla arrow based on them would be wrong.
 */
export function useCompass() {
  const [state, setState] = useState<CompassState>('idle');
  const [heading, setHeading] = useState<number | null>(null);
  const [lowAccuracy, setLowAccuracy] = useState(false);
  const last = useRef<number | null>(null);
  const cleanup = useRef<() => void>(() => {});
  const gotReading = useRef(false);

  const onReading = useCallback((raw: number) => {
    const angle = typeof screen !== 'undefined' && screen.orientation ? screen.orientation.angle || 0 : 0;
    last.current = smoothHeading(last.current, norm360(raw + angle), 0.3);
    gotReading.current = true;
    setHeading(last.current);
    setState('active');
  }, []);

  const start = useCallback(async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) { setState('none'); return; }
    setState('asking');
    const ctor = window.DeviceOrientationEvent as unknown as IOSCtor;
    if (typeof ctor.requestPermission === 'function') {
      try {
        const r = await ctor.requestPermission();
        if (r !== 'granted') { setState('denied'); return; }
      } catch { setState('denied'); return; }
    }
    setState('waiting');
    gotReading.current = false;

    const handler = (e: Event) => {
      const ev = e as IOSOrientationEvent;
      if (typeof ev.webkitCompassHeading === 'number') {
        setLowAccuracy((ev.webkitCompassAccuracy ?? 0) < 0 || (ev.webkitCompassAccuracy ?? 0) > 25);
        onReading(ev.webkitCompassHeading - (screen.orientation?.angle || 0)); // iOS value already includes nothing extra; onReading re-adds angle
        return;
      }
      if (ev.alpha == null || ev.beta == null || ev.gamma == null) return;
      if (e.type === 'deviceorientation' && !ev.absolute) return; // not north-referenced
      onReading(headingFromOrientation(ev.alpha, ev.beta, ev.gamma));
    };
    window.addEventListener('deviceorientationabsolute', handler as EventListener, true);
    window.addEventListener('deviceorientation', handler as EventListener, true);
    const timer = window.setTimeout(() => { if (!gotReading.current) setState('none'); }, 3000);
    cleanup.current = () => {
      window.removeEventListener('deviceorientationabsolute', handler as EventListener, true);
      window.removeEventListener('deviceorientation', handler as EventListener, true);
      window.clearTimeout(timer);
    };
  }, [onReading]);

  useEffect(() => () => cleanup.current(), []);
  return { state, heading, lowAccuracy, start };
}
