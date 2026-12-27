# Tasbeeh Al-Ehsan (Digital Tasbeeh)

Free, private, offline tasbeeh app: counter, goals, prayer times, Qibla, Hijri date, Ramadan countdown, Dua of the Day.
No accounts, no servers, no outside services. Everything runs on the phone.

- Web app: https://tasbeehalehsan.github.io/
- Android app: built by GitHub Actions ("Build Android APK"). Setup guide: `docs/ANDROID-AND-GITHUB-SETUP.md`.

## For developers
Needs Node 24+.

    npm install
    npm test              # logic tests (core, prayer, app)
    npm run dev -w @misbaha/pwa

Layout: `packages/core` (counter, goals, Qibla maths, Hijri), `packages/prayer` (prayer times), `packages/content` (duas, cities, methods), `apps/pwa` (the app and the Android wrapper).
