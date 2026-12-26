# Tasbeeh Al-Ehsan (Digital Tasbeeh): week 3 build (counter, prayer times, Qibla)

Free, private, offline tasbeeh app. No accounts, no servers, no outside services.

## Run it (needs Node 20+)
    npm install
    npm test            # 10 logic tests
    npm run dev         # opens a local preview
    npm run build       # production files in apps/pwa/dist

## Layout
- `packages/core`  pure logic (events, undo, rounds, streaks, support-sheet rules) + tests. No screen code.
- `apps/pwa`       the app: React screens, themes, translations (en/ar/ur), storage, offline service worker.
- `apps/pwa/src/config/app.config.ts`  the ONE place for the app name, support email, and the support-sheet switch.

## Key rules
- Every tap is saved as an event; totals, streaks and charts are calculated from events. Undo adds an "undo" event, so nothing is lost.
- The "Support the app" sheet ships OFF. To preview it: `VITE_SUPPORT_ENABLED=true npm run build`. Real PayPal/IBAN details go only in the config file, only after the legal check.
- Translations (Arabic, Urdu) are drafts and need a native-speaker review.
- Not yet built: prayer times, Qibla, duas, Capacitor Android wrapper (next weeks).
