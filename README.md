# SafeTrace – Online Harassment Record

> A calm, offline-first mobile application for **documenting online harassment**, preserving digital evidence, learning digital safety skills, and supporting personal safety — with **no account required** and **all data stored locally on your device**.

![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS%20%7C%20Web-237A74)
![Framework](https://img.shields.io/badge/React%20Native-0.88.2-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo%20SDK-58-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?logo=typescript&logoColor=white)
![Storage](https://img.shields.io/badge/Storage-Offline%20AsyncStorage-2C7D5C)
![Tests](https://img.shields.io/badge/Unit%20Tests-20%2F20%20Passing-2C7D5C)

---

## Table of Contents

1. [Project Title and Description](#1-project-title-and-description)
2. [About SafeTrace](#2-about-safetrace)
3. [Problem Statement](#3-problem-statement)
4. [Project Objectives](#4-project-objectives)
5. [Key Features and Functionalities](#5-key-features-and-functionalities)
6. [Technology Stack and Tools Used](#6-technology-stack-and-tools-used)
7. [Application Screens and Navigation](#7-application-screens-and-navigation)
8. [Installation Instructions](#8-installation-instructions)
9. [How to Use the Application](#9-how-to-use-the-application)
10. [Privacy and Security Features](#10-privacy-and-security-features)
11. [Data Storage and Management](#11-data-storage-and-management)
12. [Screenshots of the Application](#12-screenshots-of-the-application)
13. [Project Folder Structure](#13-project-folder-structure)
14. [Future Enhancements](#14-future-enhancements)
15. [Testing Details](#15-testing-details)
16. [APK Installation Instructions](#16-apk-installation-instructions)
17. [Disclaimer](#17-disclaimer)
18. [Developer Information](#18-developer-information)

---

## 1. Project Title and Description

**Project Title:** SafeTrace – Online Harassment Record  
**Application Package ID:** `com.safetrace.app`  
**Version:** `1.0.0` (`versionCode: 1`)

**SafeTrace** is a privacy-focused, offline-first mobile application built with **React Native, Expo SDK 58, and TypeScript**. It helps individuals learn about online harassment, understand their basic digital rights, preserve clean digital evidence, practice spotting missing proof, build structured incident logs, track progress, and export formatted PDF or plain-text reports — all directly on their device without creating an account or uploading sensitive information to any server.

---

## 2. About SafeTrace

Dealing with online harassment, cyberbullying, impersonation, doxxing, or unwanted contact is stressful and overwhelming. Victims often lose crucial proof because messages are deleted, accounts are renamed, or screenshots are cropped without timestamps or URLs.

SafeTrace acts as a **calm, supportive companion** designed with a soothing sage-mist and eucalyptus-teal interface (with full light and dark mode support). It combines:

- **Structured education** on online harassment, digital rights, and platform reporting.
- **Interactive learning tools**, including a multiple-choice Safety Quiz and a *Spot the Missing Proof* practice game.
- **Practical documentation tools**, including a 5-section Guided Record Builder, an interactive 15-item Evidence Checklist, full CRUD incident management, and PDF/text report exports.
- **Built-in personal safety utilities**, including a Trusted Safety Circle, SafeTrip check-ins, offline route breadcrumb tracing, and a discreet Hold-to-SOS alert mode.
- **Strict local privacy**, featuring zero cloud sync, an optional 4-digit Vault PIN, optional biometric unlock (Face ID / Fingerprint), a Quick Exit decoy screen, and a text redaction helper.

---

## 3. Problem Statement

People experiencing online harassment frequently face four core challenges:

1. **Lack of clear guidance:** Many users do not know what counts as online harassment, how to respond calmly, or how platform reporting menus work across Instagram, Facebook, WhatsApp, email, and gaming platforms.
2. **Incomplete evidence:** Crucial details — such as sender handles, direct URLs, timestamps, uncropped screenshots, and backup copies — are often missing when reports are submitted.
3. **Privacy concerns:** Storing sensitive incident notes in regular notes apps, cloud drives, or account-based platforms can feel unsafe on shared devices or without discreet protection.
4. **Disorganized escalation:** Turning scattered messages and notes into a structured timeline for platform reviews, HR/campus desks, legal consultations, or support services is time-consuming and emotionally draining.

SafeTrace addresses these gaps in one unified, beginner-friendly, offline-first mobile application.

---

## 4. Project Objectives

- Provide plain-language awareness content covering online harassment, cyberbullying, impersonation, doxxing, and unwanted communication.
- Explain basic digital rights, reporting pathways, and support options in a calm, accessible format.
- Deliver step-by-step **evidence preservation** and **platform-specific reporting** guides.
- Reinforce learning through an interactive **Multiple-Choice Quiz** and a scenario-based **Spot the Missing Proof** game with automatic scoring and instant feedback.
- Enable users to **create, view, edit, delete, and organize** structured harassment incident records offline.
- Support structured **PDF and plain-text report exports** with optional privacy controls (toggle notes and contact details).
- Protect user privacy through **account-free local storage**, optional **PIN/biometric Vault Lock**, a one-tap **Quick Exit** decoy screen, and local data export/wipe tools.
- Offer a curated **Help & Support Directory** spanning cyber safety, platform reporting, legal aid, workplace/campus reporting, and emotional support.

---

## 5. Key Features and Functionalities

### Onboarding & Dashboard
- **Animated Splash Screen** with the custom SafeTrace logo, tagline, dual radar pulse animation, and smooth hydration transition.
- **4-Step User Onboarding** explaining SafeTrace's purpose, features, privacy approach, and how to get started (with optional Trusted Circle setup).
- **Home Dashboard (`Discover`)** with time-aware greetings, safety readiness progress card, quick action grid, featured topic carousel with reader modal, active SafeTrip summary, unified recent activities feed, and Quick Exit trigger.
- **4-Tab Bottom Navigation:** `Discover`, `Guides`, `Activity` (with live open-record badge count), and `Progress`.
- **Profile & Settings** with initials avatar, inline editable emergency profile, saved activities preview, theme selector (`system` / `light` / `dark`), SOS timer, check-in interval, haptic feedback toggle, JSON backup export, onboarding replay, and data reset/clear options.

### Search, Categories & Educational Content
- **Global Search** across 19 catalog items (topics, guides, examples, and resources) with type filters (`All`, `Topics`, `Guides`, `Examples`, `Resources`), relevance ranking, popular search chips, and one-tap templates.
- **5 Curated Categories:** *Know Your Rights*, *Evidence Preservation*, *Platform Reporting*, *Safety Tips*, and *Real Examples*.
- **Online Harassment Awareness Hub** with 5 lessons (online harassment, cyberbullying, impersonation, doxxing, unwanted communication), myths vs. facts, and saved read-progress tracking.
- **Know Your Rights** with 3 segmented tabs (*Digital Rights*, *Reporting*, *Support*) and plain-language guidance.
- **Evidence Preservation Guide** with 4 phases / 12 actionable steps, Do/Avoid tips, and persistent checkmarks.
- **Platform-Specific Reporting Guides** for Instagram, Facebook, WhatsApp, Email, Gaming Platforms, and Other Online Platforms.
- **Real-Life Fictional Examples** showing 5 realistic scenarios, what happened, and what evidence should be recorded.

### Interactive Learning & Progress
- **Interactive Safety Quiz** with 12 balanced multiple-choice questions across 4 topics, explicit **Select → Submit Answer → Instant Feedback** flow, live score counter, automatic calculation of **Correct / Incorrect / Percentage**, topic breakdown bars, detailed answer review, and saved best/attempt stats.
- **Spot the Missing Proof Game** featuring 5 sample harassment records where users identify missing details, receive targeted explanations, and track accuracy and perfect rounds.
- **Progress Tracking** reading all local progress keys live via `useFocusEffect`, displaying an overall completion ring, 2×2 key metric cards, tappable progress bars, readiness checklist, and saved record status breakdown.
- **Results Dashboard** combining quiz performance, record completeness scoring, completed activities checklist, and personalized improvement suggestions.

### Documentation, Checklist & Exports
- **Guided Record Builder** with 5 sections (*Incident Details*, *Platform Information*, *Dates & Context*, *Description*, *Evidence Details*), live completeness meter, validation, and automatic structured description formatting.
- **Standalone Evidence Checklist** covering 5 sections / 15 items (*Screenshots*, *URLs*, *Timestamps*, *Account Details*, *Backup Information*) with progress bars and shareable text summary.
- **Full Incident Record CRUD** — save, view, edit inline (title, platform/location, category, severity, description, privacy flag), update status (`open` / `monitoring` / `resolved`), append timestamped follow-up notes, share, and delete with confirmation dialog.
- **PDF & Plain-Text Report Export** supporting single or multi-record selection, privacy toggles (*Include Follow-Up Notes*, *Include Contact Details*), live text preview, HTML-escaped PDF generation (`expo-print` + `expo-sharing`), and native text sharing.

### Privacy, Reminders, Support & Personal Safety
- **Privacy & Security Center** with zero-account guarantee, live on-device storage audit across all 8 storage keys, quick email/phone redaction helper, JSON backup export, and complete local data wipe.
- **Optional Vault Lock & Biometrics** supporting a local 4-digit PIN and/or Face ID / Fingerprint (`expo-local-authentication`) with Android hardware Back button protection.
- **Quick Exit Discreet Cover** replacing SafeTrace immediately with a neutral *"Daily Notes"* checklist screen, locking the vault if configured, and exiting the app on Android hardware Back press.
- **Optional Learning & Checklist Reminders** with master toggle, frequency/time preferences, 24-hour snooze, and discreet in-app check-in nudges.
- **Help & Support Directory** with tap-to-call helplines (`112`, `1930`, `1091`) and 10 actionable resource cards across 5 categories: *Cyber Safety*, *Platform Reporting*, *Legal Aid*, *Workplace / Campus*, and *Emotional Support*.
- **Personal Safety Utilities:** Safety Circle (trusted contacts with quick call/SMS/ping), SafeTrip (timed journeys with check-ins, ETA extensions, overdue detection), Live Trace Map (offline route breadcrumb canvas), and Hold-to-SOS alert countdown screen.

---

## 6. Technology Stack and Tools Used

Every technology listed below is directly verified in [`Source-Code/package.json`](Source-Code/package.json) and [`Source-Code/app.json`](Source-Code/app.json):

| Layer | Technology / Package | Version | Purpose |
| --- | --- | --- | --- |
| Framework | **React Native** | `0.88.2` | Cross-platform mobile UI (Android, iOS, Web) |
| Platform | **Expo SDK** | `~58.1.5` | Tooling, native modules, Hermes bundling, EAS config |
| Language | **TypeScript** | `~6.0.3` | Strict static typing (`strict: true`) |
| UI Runtime | **React / React DOM** | `19.3.0` | Component rendering & hooks |
| Web Runtime | **react-native-web** | `^0.21.4` | Running and exporting SafeTrace on web |
| Navigation | **@react-navigation/native** | `^7.5.5` | Root navigation container & theming |
| Stack Nav | **@react-navigation/native-stack** | `^7.22.0` | Native stack & modal transitions |
| Tab Nav | **@react-navigation/bottom-tabs** | `^7.24.0` | 4-tab bottom navigation bar |
| Local Storage | **@react-native-async-storage/async-storage** | `2.2.0` | Offline-first key-value persistence |
| Icons | **@expo/vector-icons** (Ionicons) | `^15.0.2` | Consistent iconography |
| Safe Areas | **react-native-safe-area-context** | `~5.11.1` | Edge-to-edge & notch inset handling |
| Screens | **react-native-screens** | `~4.31.0` | Native screen optimization |
| PDF Generation | **expo-print** | `~58.0.9` | HTML-to-PDF report generation & web print |
| File Sharing | **expo-sharing** | `~58.0.25` | Native share sheet for exported PDFs |
| Biometrics | **expo-local-authentication** | `~58.0.3` | Optional Face ID / Fingerprint Vault Lock |
| Haptics | **expo-haptics** | `~58.0.8` | Subtle tactile feedback on mobile |
| Status Bar | **expo-status-bar** | `~58.0.6` | Theme-aware status bar styling |
| Unit Testing | **Node.js built-in test runner** (`node --test`) | Node `v24.12.0` | Fast zero-dependency automated tests |
| Build Config | **EAS Build** (`eas.json`) | `>= 12.0.0` | Cloud Android Debug APK, Release APK & AAB profiles |

---

## 7. Application Screens and Navigation

SafeTrace uses a **Root Native Stack** wrapping an **Onboarding Stack**, a **4-Tab Bottom Navigator**, and dedicated detail/modal screens (defined in [`RootNavigator.tsx`](Source-Code/src/navigation/RootNavigator.tsx)):

### Bottom Tabs (`MainTabs`)
| Tab | Route Name | Screen Component | Purpose |
| --- | --- | --- | --- |
| **Discover** | `DiscoverTab` | `HomeScreen` | Welcome dashboard, progress, quick actions, featured topics, recent activities, Quick Exit |
| **Guides** | `GuidesTab` | `GuidesScreen` | Awareness hub, quiz, game, checklist, Help & Support, 5 categories, inline search |
| **Activity** | `ActivityTab` | `IncidentsScreen` | Searchable/filterable saved incident logs, Quick Exit, live open-record badge |
| **Progress** | `ProgressTab` | `ProgressScreen` | Overall completion ring, quiz/game stats, checklists, readiness, quick launch tools |

### Onboarding Stack (`Onboarding`)
| Step | Route Name | Screen Component |
| --- | --- | --- |
| 0 | (Overlay) | `SplashScreen` (animated launch screen) |
| 1 | `OnboardingWelcome` | `OnboardingWelcomeScreen` (Welcome & Purpose) |
| 2 | `OnboardingFeatures` | `OnboardingFeaturesScreen` (Key Features) |
| 3 | `OnboardingPrivacy` | `OnboardingPrivacyScreen` (Privacy & Quick Toggles) |
| 4 | `OnboardingPermissions` | `OnboardingPermissionsScreen` (How to Get Started) |
| Opt. | `OnboardingContacts` | `OnboardingContactsScreen` (Optional Trusted Circle Setup) |

### Feature, Utility & Modal Screens (`RootStack`)
| Category | Route Names |
| --- | --- |
| **Discovery & Education** | `Search`, `CategoryDetail`, `Awareness`, `Rights`, `EvidenceGuide`, `EvidenceChecklist`, `PlatformGuides`, `RealExamples` |
| **Interactive Learning** | `Quiz`, `MissingProofGame`, `ResultsDashboard` |
| **Records & Export** | `RecordBuilder` (modal), `ReportIncident` (modal), `IncidentDetail`, `ExportReport` |
| **Privacy, Support & Profile** | `Settings` (Profile), `PrivacySecurity`, `Reminders`, `HelpSupport` |
| **Personal Safety Utilities** | `Trace`, `Trips`, `StartTrip` (modal), `TripDetail`, `Circle`, `ContactDetail` (modal), `SOSActive` (fullscreen modal) |
| **Security Overlays** | `VaultLockScreen` (PIN / biometric overlay), `QuickExitCover` (neutral decoy overlay) |

---

## 8. Installation Instructions

### Prerequisites
- **Node.js** `v18+` (verified on `v24.12.0`) and **npm** (verified on `11.6.2`)
- **Git** (optional, for cloning)
- **Expo Go** app on your Android/iOS phone *or* a modern web browser for testing locally

### Step-by-Step Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/SOCS-Elite-WR-2027/Common-Template.git
   cd Common-Template/Source-Code
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npx expo start
   ```

4. **Launch on your preferred target:**
   - **Web browser:**
     ```bash
     npm run web
     ```
   - **Android device / emulator:**
     ```bash
     npm run android
     ```
     *(or scan the QR code shown by `npx expo start` using Expo Go)*
   - **iOS simulator (macOS):**
     ```bash
     npm run ios
     ```

5. **Run type checks and unit tests:**
   ```bash
   npm run typecheck
   npm test
   ```

---

## 9. How to Use the Application

1. **First Launch:** Watch the animated splash screen, then step through the 4-screen onboarding introducing SafeTrace's purpose, features, privacy approach, and quick setup.
2. **Explore & Learn (`Discover` & `Guides` tabs):**
   - Use **Search** to find topics, guides, templates, or resources.
   - Open **Online Harassment Awareness**, **Know Your Rights**, **Evidence Preservation Guide**, **Platform-Specific Guides**, and **Real-Life Examples**.
3. **Practice Your Skills:**
   - Take the **Interactive Safety Quiz**: pick an option, tap **Submit Answer** for instant feedback, and review your score breakdown at the end.
   - Play **Spot the Missing Proof** to practice spotting missing evidence across 5 sample harassment records.
4. **Document an Incident (`RecordBuilder` / `Activity` tab):**
   - Tap **Log Incident** or **`+`** to launch the **Guided Record Builder**.
   - Fill in headline, category, severity, platform, handle/URL, date/time, factual description, actions taken, and evidence checkboxes while watching the live completeness meter.
   - Save the record, then open it in **Incident Detail** to edit details, update status, append follow-up notes, or delete it.
5. **Track Progress & Export Reports (`Progress` tab):**
   - View your overall completion percentage, quiz best score, checklist status, and **Results Dashboard** suggestions.
   - Tap **Export Report** to select one or more records, adjust privacy toggles (*Notes*, *Contact Details*), preview the text, and generate a **PDF** or **plain-text report**.
6. **Protect Your Privacy & Find Help:**
   - Open **Profile → Privacy & Security Center** to enable a 4-digit PIN, optional biometric unlock, inspect local storage, redact emails/phones, export a JSON backup, or wipe all local data.
   - Tap **Quick Exit** on `Discover` or `Activity` anytime to immediately switch to the neutral *"Daily Notes"* cover screen.
   - Open **Help & Support** from `Guides`, `Profile`, or `Know Your Rights → Support` for helplines and structured resources.

---

## 10. Privacy and Security Features

- **Zero-Account, Local-Only Design:** No login, no email signup, no backend database, and no cloud telemetry/sync for user records.
- **Optional 4-Digit Vault PIN:** Stored strictly on-device to block casual access on shared phones.
- **Optional Biometric Unlock:** Uses Face ID or Fingerprint via `expo-local-authentication` on supported Android and iOS devices (gracefully falls back to PIN or informs web users).
- **Android Hardware Back Guard:** Pressing Back on `VaultLockScreen` is intercepted so the lock overlay cannot be bypassed accidentally.
- **One-Tap Quick Exit:** Instantly covers SafeTrace with a neutral *"Daily Notes"* checklist and locks the vault (when PIN or biometrics are enabled). Pressing Android Back on the cover exits the app cleanly.
- **Redaction Helper:** Masks email addresses and phone numbers inside text snippets before users paste or share them outside the app.
- **HTML Escaping in PDF Exports:** User-entered fields are escaped before generating HTML for PDF output, preventing script/HTML injection.
- **Export Privacy Toggles:** Users choose whether to include follow-up notes and personal contact details when generating reports.
- **Complete Local Wipe:** Erasing local data removes **all 8** SafeTrace `AsyncStorage` keys via `AsyncStorage.multiRemove()`.

---

## 11. Data Storage and Management

All data is persisted locally using `@react-native-async-storage/async-storage`. The exact keys tracked in [`src/utils/privacy.ts`](Source-Code/src/utils/privacy.ts) are:

| Storage Key | Data Stored |
| --- | --- |
| `@safetrace/state_v1` | Profile, preferences, Vault PIN/biometric flags, contacts, trips, trace points, incident logs, SOS history |
| `@safetrace/awareness_read_v1` | IDs of completed Online Harassment Awareness lessons |
| `@safetrace/platform_guides_reviewed_v1` | IDs of reviewed platform-specific reporting guides |
| `@safetrace/evidence_checklist_v1` | Completed steps in the 4-phase Evidence Preservation Guide |
| `@safetrace/standalone_evidence_checklist_v1` | Checked items in the 15-item Standalone Evidence Checklist |
| `@safetrace/quiz_stats_v1` | Quiz attempts, best percentage, and last score |
| `@safetrace/missing_proof_stats_v1` | Missing Proof game runs, perfect rounds, and best accuracy |
| `@safetrace/reminders_v1` | Optional reminder toggle, schedule, preferred time, and snooze timestamp |

**Data Management Actions (in Profile & Privacy Center):**
- **Live On-Device Storage Audit:** Displays per-key presence and byte size.
- **JSON Backup Export:** Shares a formatted JSON snapshot of `state_v1`.
- **Restore Sample Data:** Resets to preloaded demo records (contacts, sample trip, trace pins, and incidents).
- **Erase All Local Data:** Permanently clears all 8 keys from the device.

---

## 12. Screenshots of the Application

Screenshots are organized in [`assets/screenshots/`](assets/screenshots/). No screenshot images have been committed yet — capture screenshots from a running device, emulator, or web build and save them using the suggested filenames below:

| Screen | Suggested Path | Status |
| --- | --- | --- |
| Splash Screen & Welcome | `assets/screenshots/01-splash-welcome.png` | Pending capture |
| Home Dashboard (`Discover`) | `assets/screenshots/02-home-dashboard.png` | Pending capture |
| Guides & Categories | `assets/screenshots/03-guides-categories.png` | Pending capture |
| Interactive Quiz & Results | `assets/screenshots/04-quiz-results.png` | Pending capture |
| Guided Record Builder | `assets/screenshots/05-record-builder.png` | Pending capture |
| Evidence Checklist | `assets/screenshots/06-evidence-checklist.png` | Pending capture |
| Progress & Results Dashboard | `assets/screenshots/07-progress-results.png` | Pending capture |
| PDF / Text Report Export | `assets/screenshots/08-export-report.png` | Pending capture |
| Privacy Lock & Quick Exit | `assets/screenshots/09-privacy-lock.png` | Pending capture |
| Help & Support Directory | `assets/screenshots/10-help-support.png` | Pending capture |

---

## 13. Project Folder Structure

```text
Common-Template/
├── apk/                              # Destination for built Android APK files
├── assets/
│   └── screenshots/                  # Application screenshots folder
├── README.md                         # Project documentation (this file)
├── IMPLEMENTATION_PLAN.md            # Original architecture & implementation plan
└── Source-Code/                      # React Native + Expo application root
    ├── App.tsx                       # Entry shell (providers, splash, lock, quick exit)
    ├── app.json                      # Expo & Android/iOS config (com.safetrace.app)
    ├── eas.json                      # EAS Build profiles (debug APK, release APK, AAB)
    ├── ANDROID_DEPLOYMENT.md         # Detailed Android build & manual QA checklist
    ├── index.ts                      # Expo root registration
    ├── package.json                  # Dependencies & scripts
    ├── tsconfig.json                 # Strict TypeScript config
    ├── tests/
    │   └── safetyUtils.test.mjs      # 20 automated unit & data-integrity tests
    └── src/
        ├── components/               # Reusable UI kit (AppHeader, SurfaceCard, VaultLockScreen, QuickExitCover, SOSButton, SafeTraceLogo, etc.)
        ├── context/                  # SafeTraceContext (state + actions) & ThemeContext
        ├── data/                     # Offline static datasets (awareness, categories, rights, platforms, examples, quiz, game, checklist, helpSupport, searchCatalog, seedData)
        ├── navigation/               # RootNavigator & TypeScript route params
        ├── screens/                  # All screens grouped by feature:
        │   ├── awareness/            # AwarenessScreen
        │   ├── builder/              # RecordBuilderScreen
        │   ├── categories/           # CategoryDetailScreen
        │   ├── circle/               # CircleScreen, ContactDetailScreen
        │   ├── evidence/             # EvidenceGuideScreen, EvidenceChecklistScreen
        │   ├── examples/             # RealExamplesScreen
        │   ├── export/               # ExportReportScreen
        │   ├── game/                 # MissingProofGameScreen
        │   ├── guides/               # GuidesScreen
        │   ├── home/                 # HomeScreen
        │   ├── incidents/            # IncidentsScreen, ReportIncidentScreen, IncidentDetailScreen
        │   ├── onboarding/           # Welcome, Features, Privacy, Permissions, Contacts
        │   ├── platforms/            # PlatformGuidesScreen
        │   ├── privacy/              # PrivacySecurityScreen
        │   ├── progress/             # ProgressScreen
        │   ├── quiz/                 # QuizScreen
        │   ├── reminders/            # RemindersScreen
        │   ├── results/              # ResultsDashboardScreen
        │   ├── rights/               # RightsScreen
        │   ├── search/               # SearchScreen
        │   ├── settings/             # SettingsScreen (Profile)
        │   ├── sos/                  # SOSActiveScreen
        │   ├── splash/               # SplashScreen
        │   ├── support/              # HelpSupportScreen
        │   ├── trace/                # TraceScreen
        │   └── trips/                # TripsScreen, StartTripScreen, TripDetailScreen
        ├── storage/                  # AsyncStorage persistence helpers
        ├── theme/                    # Sage-mist & eucalyptus-teal colors, spacing, typography
        ├── types/                    # Shared TypeScript interfaces
        └── utils/                    # Pure utilities (format, geo, safety, dashboard, search, recordBuilder, results, reportExport, privacy, reminders)
```

---

## 14. Future Enhancements

The following features are **planned for future releases** and are not part of the current build:

- **Encrypted local media attachments:** Attach unedited screenshot files directly inside each incident record with optional SHA-256 integrity checksums.
- **OS-level scheduled local notifications:** Trigger optional system notifications for reminders using discreet neutral text (currently reminders are managed in-app).
- **Real device GPS integration:** Replace simulated route trace stepping with live foreground/background GPS coordinates when the user explicitly opts in.
- **Encrypted backup & restore:** Password-protect exported JSON backups and add an in-app backup import screen.
- **Multi-language localization (i18n):** Support additional regional languages for educational guides, quizzes, and checklists.
- **App icon & adaptive icon assets:** Custom production launcher icons and store graphic assets for Play Store / App Store publishing.
- **Automated component/E2E tests:** Add React Native Testing Library and Detox/Maestro end-to-end UI tests on Android emulators.

---

## 15. Testing Details

### Automated Verification Results

All automated checks were executed from `Source-Code/` and passed cleanly:

| Check | Command | Result |
| --- | --- | --- |
| **TypeScript Strict Check** | `npx tsc --noEmit` | **PASS** (`0` errors) |
| **Unit & Data-Integrity Tests** | `npm test` | **PASS** (**20 / 20** tests passed, `376ms`) |
| **Expo Config & Plugins Validation** | `npx expo config --type public` | **PASS** (validated `com.safetrace.app`, `versionCode: 1`, biometric permissions, `expo-sharing`, `expo-local-authentication`) |
| **Android Hermes Bundle Export** | `npx expo export --platform android --output-dir dist-android` | **PASS** (`1,029` modules, `36` assets, **3 MB** Hermes bytecode `.hbc` bundle) |
| **Web Production Bundle Export** | `npx expo export --platform web --output-dir dist` | **PASS** (`695` modules, `1.8 MB` JS bundle) |

### Test Suite Coverage (`tests/safetyUtils.test.mjs`)
- Formatting helpers (`getInitials`, coordinates, duration, phone sanitization, ETA countdowns)
- Geo calculations (Haversine distance, total route distance, bounds, canvas projection)
- Safety state derivation (`safe`, `trip_active`, `overdue`, `sos_active`), incident filtering, and share/SOS text builders
- Dashboard greeting, readiness score, recent activities builder, and overall activity progress aggregation
- Global search filtering and relevance ranking
- Quiz score calculation, topic breakdown, and answer-dataset integrity (12 questions, 4 options each)
- *Spot the Missing Proof* evaluation (hits, misses, false positives) and scenario integrity (5 records)
- Guided Record Builder completeness meter and structured report text formatting
- Standalone Evidence Checklist progress calculation and shareable summary generation
- Results Dashboard record quality scoring and personalized improvement suggestions
- Report export formatting and **HTML / XSS script escaping**
- Privacy storage audit across all 8 `@safetrace/*` keys, 4-digit PIN validation, email/phone redaction, and seed defaults
- Reminder snooze detection and targeted nudge generation
- Help & Support dataset integrity (all 5 categories and `112`, `1930`, `1091` helplines)

For the full manual device QA checklist, see [`Source-Code/ANDROID_DEPLOYMENT.md`](Source-Code/ANDROID_DEPLOYMENT.md).

---

## 16. APK Installation Instructions

> **Note on current build status:** A prebuilt `.apk` binary is not yet included in `apk/` because Java JDK, Android SDK, and Gradle are not installed on the development machine where this documentation was generated. The Android Hermes bundle (`dist-android/`) compiles cleanly with zero errors, and `eas.json` is preconfigured for Debug APK builds.

### Step 1 — Build the Debug APK

**Option A: EAS Cloud Build (Recommended — no local Android SDK required)**
```powershell
cd Source-Code
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile preview
```
The `preview` profile runs `:app:assembleDebug` and returns a direct download link for the `.apk` file. Save it to `apk/safetrace-1.0.0-debug.apk`.

*(For a signed standalone release APK, use `--profile release-apk` and save it to `release/SafeTrace-1.0.0-release.apk`; for a Play Store AAB, use `--profile production`.)*

**Option B: Local Android Build (Requires JDK 17 + Android Studio/SDK)**
```powershell
winget install EclipseAdoptium.Temurin.17.JDK
winget install Google.AndroidStudio
# Set ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk and add platform-tools to PATH, then restart terminal

cd Source-Code
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleDebug
Copy-Item .\app\build\outputs\apk\debug\app-debug.apk ..\..\apk\safetrace-1.0.0-debug.apk
```

### Step 2 — Install the APK on an Android Phone

**Method 1: Direct Install (Sideload)**
1. Copy `safetrace-1.0.0-debug.apk` to your Android device (USB transfer, email, or download link).
2. Open the file from your phone's **Files** app.
3. If prompted, allow **Install unknown apps** for your file manager or browser.
4. Tap **Install**, then **Open** SafeTrace.

**Method 2: Install via ADB (USB Debugging)**
```powershell
adb install -r apk\safetrace-1.0.0-debug.apk
```

---

## 17. Disclaimer

> **SafeTrace provides general educational information and personal documentation tools only. It is not a substitute for professional legal advice, law enforcement intervention, or mental health counseling.**
>
> SafeTrace does not guarantee legal outcomes, admissibility of records in any jurisdiction, or uninterrupted emergency dispatch. Helpline numbers shown inside the app (such as `112`, `1930`, and `1091`) may vary by country or region. **If you are in immediate physical danger, contact your local emergency services right away.**

---

## 18. Developer Information

| Field | Details |
| --- | --- |
| **Application Name** | SafeTrace – Online Harassment Record |
| **Developer / Team** | `<Your Name / Team Name>` |
| **Institution / Org** | `<Your College / Organization>` |
| **Email** | `<your-email@example.com>` |
| **Repository** | https://github.com/SOCS-Elite-WR-2027/Common-Template |
| **App Package** | `com.safetrace.app` (`v1.0.0`) |

---

*Built with care to help users stay informed, organized, and safe online — privately on their own device.*
