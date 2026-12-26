# Android app and web link: setup guide (plain steps)

Everything here is free. No keys, no tokens, no paid services.

## What you get
1. **Web app link** (PWA): published by GitHub Pages. This is the link that goes into shared dua pictures.
2. **Android app file (APK)**: built by GitHub in the cloud. You download it and install it on your Android phone to test.

## One-time setup (about 10 minutes)
1. Done: organization `tasbeehalehsan`, public repository `tasbeehalehsan.github.io`.
2. Put the project files in it. Easiest: tell Claude the repository name and Claude uploads everything.
   Or use the free "GitHub Desktop" app on a computer.
3. In the repository: **Settings > Pages > Source: GitHub Actions**.
4. Wait 2 minutes. The web app is live at `https://tasbeehalehsan.github.io/`.
5. **Settings > Secrets and variables > Actions > Variables > New repository variable**:
   name `SHARE_URL`, only if you later move to your own domain. Until then the build uses `https://tasbeehalehsan.github.io/` automatically.

## Build the Android app
1. Open the repository **Actions** tab > **Build Android APK** > **Run workflow**.
2. After about 6 to 10 minutes open the finished run and download **tasbeeh-al-ehsan-debug-apk** (bottom of the page).
3. Unzip it, send `app-debug.apk` to your phone, open it, allow "install unknown apps" when asked.

## What to test on the phone
- Prayer screen > **Prayer time alerts** > On. Allow notifications. If Android asks for "Alarms & reminders", switch it on.
- Wait for the next prayer time, or set a test city whose prayer is a few minutes away.
- Qibla dial on the real phone (move the phone in a figure of 8 if it jumps).
- Counter, goals, dua of the day, share picture, language change.

## Things decided later (before Google Play)
- **Package name** is `app.tasbeehalehsan` (in `apps/pwa/capacitor.config.ts`). It can never change after the first Play upload. Change it before then if you want a different one.
- **Release signing**: Play needs a signed release file (AAB) with a key only you keep. We set this up in the Play step.
- **Adhan sound**: alerts use the phone's normal notification sound for now. A real adhan needs an openly licensed recording; we add it only after its licence is verified.
- **Support sheet**: built, switched OFF. Turn on later by setting the repository variable `SUPPORT_ENABLED` to `true` and publishing again.
