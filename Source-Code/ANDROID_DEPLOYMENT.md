# SafeTrace — Android Deployment & Debug APK Guide

SafeTrace is prepared and verified for Android deployment (Expo SDK 58, React Native 0.88.2, Hermes bytecode engine enabled, package `com.safetrace.app`, `versionCode: 1`).

---

## Automated Verification Summary

| Check | Command | Result |
| --- | --- | --- |
| TypeScript strict check | `npx tsc --noEmit` | **PASS** (0 errors) |
| Unit & integrity tests | `npm test` | **PASS** (20/20 tests) |
| Expo config & plugins | `npx expo config --type public` | **PASS** (`expo-sharing`, `expo-local-authentication`, `USE_BIOMETRIC`, `USE_FINGERPRINT`) |
| Android Hermes bundle | `npx expo export --platform android --output-dir dist-android` | **PASS** (1,029 modules, 36 assets, `index-*.hbc` 3 MB) |
| Static code audit | All `src/` screens & handlers | **PASS** (0 `TODO`/`FIXME`, 0 empty `onPress`, 0 `console.log`, all 35 nav targets verified, all 8 `@safetrace/*` keys tracked) |

---

## Build Environment Note

This workstation currently has **Node.js v24.12.0** and **npm 11.6.2**, but does **not** have:
- Java JDK (`java` / `javac`)
- Android SDK (`ANDROID_HOME` / `ANDROID_SDK_ROOT` / Android Studio)
- Gradle
- `eas-cli`

Because of this, a compiled `.apk` binary cannot be generated locally on this machine until either **EAS Cloud Build** (no local Android SDK needed) or the **local Android toolchain** is installed.

---

## Option A — Generate Debug APK via EAS Cloud Build (Recommended, Fastest)

`eas.json` is already configured with a `preview` profile that executes `:app:assembleDebug` and outputs an installable **Debug APK**.

```powershell
cd c:\Users\new\Desktop\Safetrace\Common-Template\Source-Code
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile preview
```

When finished, EAS prints a direct download link for the `.apk` file. Save it to:
`c:\Users\new\Desktop\Safetrace\Common-Template\apk\safetrace-1.0.0-debug.apk`

For a standalone release APK later:
```powershell
npx eas-cli build --platform android --profile release-apk
```

For a Play Store AAB:
```powershell
npx eas-cli build --platform android --profile production
```

---

## Option B — Build Debug APK Locally (Windows PowerShell)

1. **Install JDK 17** and **Android Studio** (with Android SDK, Platform-Tools, and Build-Tools):
   ```powershell
   winget install EclipseAdoptium.Temurin.17.JDK
   winget install Google.AndroidStudio
   ```
2. Set `ANDROID_HOME` to `%LOCALAPPDATA%\Android\Sdk` and add `%LOCALAPPDATA%\Android\Sdk\platform-tools` to `PATH`. Restart your terminal.
3. Generate the native Android project and assemble the Debug APK:
   ```powershell
   cd c:\Users\new\Desktop\Safetrace\Common-Template\Source-Code
   npx expo prebuild --platform android
   cd android
   .\gradlew.bat assembleDebug
   ```
4. Copy the generated APK into `Common-Template\apk\`:
   ```powershell
   Copy-Item .\app\build\outputs\apk\debug\app-debug.apk ..\..\apk\safetrace-1.0.0-debug.apk
   ```
5. Install on a connected Android phone or emulator:
   ```powershell
   adb install -r ..\..\apk\safetrace-1.0.0-debug.apk
   ```

---

## Pre-Release Manual QA Checklist (Every Flow)

- [ ] **Splash & Onboarding**: Animated splash transitions cleanly; 4-step onboarding completes and persists across app restarts.
- [ ] **Bottom Tabs**: Discover, Guides, Activity (badge count updates), and Progress all switch smoothly.
- [ ] **Search & Categories**: Keyword search ranks matches; type filters (Topics/Guides/Examples/Resources) and all 5 categories open cleanly.
- [ ] **Educational Guides**: Awareness (5 lessons), Know Your Rights (3 tabs), Evidence Guide (4 phases), Platform Guides (6 platforms), and Real Examples (5 scenarios) persist progress locally.
- [ ] **Quiz & Missing Proof Game**: Select → Submit Answer → instant feedback, score calculation (`correct / incorrect / percent`), topic breakdown, answer review, and Missing Proof scoring persist to Progress & Results Dashboard.
- [ ] **Record Builder, Checklist & CRUD**: Form validation prevents empty title/description; completeness meter updates live; saving opens Incident Detail; inline Edit Mode, status update, follow-up notes, and Delete all persist.
- [ ] **Progress & Results**: Overall completion ring, metric cards, record completeness breakdown, and personalized suggestions refresh via `useFocusEffect`.
- [ ] **PDF & Text Export**: Single/multi-record selection, privacy toggles (notes, contact details), live preview, HTML escaping, native PDF print/share sheet, and plain-text share work cleanly.
- [ ] **Privacy, App Lock & Quick Exit**: Local storage audit reflects all 8 keys; 4-digit PIN lock and biometric unlock toggle work; Android hardware Back button is blocked on `VaultLockScreen` and exits app on `QuickExitCover`; Quick Exit decoy screen hides records immediately; complete wipe removes all data.
- [ ] **Reminders & Help/Support**: Master toggle, schedule/time chips, snooze 24h, smart nudges, tap-to-call helplines (`112`, `1930`, `1091`), and all 5 support categories navigate properly.
