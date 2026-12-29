# SafeTrace — Implementation Plan

## 1. Goal

**SafeTrace** is an offline-first personal safety, emergency SOS, live location tracing, and incident logging mobile application built with **React Native + Expo + TypeScript**.

- **Who it is for:** Individuals commuting, traveling solo, jogging, or navigating unfamiliar areas who want instant emergency response access, trip check-in timers, trusted contact coordination, and a structured incident trace log.
- **Outcome:** Opening the app lands directly into a polished, responsive safety dashboard with zero login friction, preloaded realistic sample data, full local persistence (`AsyncStorage`), smooth Light/Dark theming, and end-to-end connected workflows across Home, Live Trace, SafeTrips, Safety Circle, Incident Log, SOS Active Mode, and Settings.

> **Environment Note:** Flutter/Dart is not installed on this workstation; Node.js `v24.12.0` and npm `11.6.2` are available, so the mobile application is built in `Source-Code/` using **React Native + Expo (TypeScript)** targeting Android, iOS, and Web.

---

## 2. Screen Inventory & Navigation Architecture

### Navigation Tree
```text
RootNavigator (Native Stack)
├── OnboardingStack (shown on first launch; replayable in Settings)
│   ├── OnboardingWelcome       — App value proposition & offline-first privacy overview
│   ├── OnboardingContacts      — Quick preview/add of first trusted contact
│   └── OnboardingPermissions   — Location, notifications & check-in reminder readiness
├── MainTabs (Bottom Tab Navigator — 5 tabs)
│   ├── HomeTab      (HomeScreen)      — Safety status, Hold-for-SOS trigger, quick actions, active trip card
│   ├── TraceTab     (TraceScreen)     — Live route breadcrumb map canvas, GPS readout, geofences, simulation
│   ├── TripsTab     (TripsScreen)     — Active/scheduled/completed SafeTrips with ETA & check-in controls
│   ├── CircleTab    (CircleScreen)    — Trusted emergency contacts with roles, alerts & quick call/SMS
│   └── LogTab       (IncidentsScreen) — Searchable, filterable incident trace & evidence log
├── SOSActive        (Full-screen urgent modal) — Countdown / active SOS beacon, broadcast status, dialers, cancel
├── StartTrip        (Modal stack)              — Create a SafeTrip with ETA, check-in interval & circle contacts
├── TripDetail       (Stack)                    — Live countdown, checkpoints, extend ETA, check-in, trigger SOS
├── ReportIncident   (Modal stack)              — Guided incident report linked to current trace coordinates
├── IncidentDetail   (Stack)                    — Incident record, status transitions, follow-up notes, share
├── ContactDetail    (Modal stack)              — Add / edit / delete trusted Safety Circle contact
└── Settings         (Stack)                    — Safety profile, medical note, SOS timer, theme, data controls
```

### Bottom Navigation Items

| Tab | Icon | Label | Purpose |
|---|---|---|---|
| 1 | `shield-checkmark` | **Home** | Safety dashboard, hold-to-SOS button, active trip & quick actions |
| 2 | `navigate-circle` | **Trace** | Interactive offline route map, live GPS simulation & breadcrumb pins |
| 3 | `time` | **Trips** | Timed SafeTrip sessions, overdue alerts & "I'm Safe" check-ins |
| 4 | `people` | **Circle** | Emergency contact management & quick call/message actions |
| 5 | `document-text` | **Log** | Incident reports, severity filters & chronological trace notes |

---

## 3. Data Model & Offline-First Persistence

All data lives locally via a repository/storage abstraction (`src/storage/storage.ts` backed by `@react-native-async-storage/async-storage`, with safe fallback for tests/web).

### Core Entities (`src/types/safetrace.ts`)
- **`UserProfile`** — `fullName`, `phone`, `email`, `bloodGroup`, `medicalNotes`, `emergencyAlias`
- **`AppPreferences`** — `themeMode` (`system` | `light` | `dark`), `sosCountdownSeconds` (`3` | `5` | `10`), `silentSosMode`, `defaultCheckInIntervalMinutes`, `shareLiveLocationByDefault`, `hapticsEnabled`, `onboardingCompleted`
- **`EmergencyContact`** — `id`, `name`, `relationship`, `phone`, `priority` (`primary` | `secondary` | `backup`), `receiveSosAlerts`, `receiveTripAlerts`, `shareLiveTrace`, `lastNotifiedAt`
- **`TracePoint`** — `id`, `latitude`, `longitude`, `accuracyMeters`, `timestamp`, `label`, `speedKmh`, `kind` (`auto` | `checkpoint` | `trip_start` | `trip_end` | `incident` | `sos`)
- **`SafeTrip`** — `id`, `title`, `origin`, `destination`, `status` (`active` | `completed` | `overdue` | `cancelled`), `startedAt`, `etaAt`, `checkInIntervalMinutes`, `lastCheckInAt`, `contactIds`, `notes`, `checkpoints`
- **`IncidentNote`** — `id`, `text`, `createdAt`
- **`IncidentReport`** — `id`, `title`, `category` (`suspicious_activity` | `harassment` | `medical` | `accident` | `unsafe_area` | `sos_triggered` | `other`), `severity` (`low` | `medium` | `high` | `critical`), `status` (`open` | `monitoring` | `resolved`), `description`, `locationLabel`, `latitude`, `longitude`, `createdAt`, `updatedAt`, `isPrivate`, `notifiedContactIds`, `notes`
- **`SOSSession`** — `id`, `startedAt`, `activatedAt`, `endedAt`, `status` (`countdown` | `active` | `resolved` | `cancelled`), `triggerSource` (`home` | `trip` | `trace`), `latitude`, `longitude`, `locationLabel`, `notifiedContactIds`, `linkedIncidentId`, `sirenEnabled`

### Service Layer Boundary
- `src/storage/storage.ts` — Typed load/save/reset/export helpers with JSON versioning (`schemaVersion: 1`)
- `src/context/SafeTraceContext.tsx` — Centralized reducer + async persistence + derived selectors (active trip, primary contacts, open incidents, current location, simulated trace ticker)
- `src/context/ThemeContext.tsx` — System/Light/Dark mode resolution synced with user preferences
- `src/data/seedData.ts` — Realistic initial contacts, active route breadcrumbs, past/active SafeTrips, and incident records

---

## 4. Design System & Theme

High-contrast, calm-by-default personal safety palette with unmistakable emergency accents:
- **Primary (Trust Teal / Slate):** `#0F766E` (light) / `#2DD4BF` (dark)
- **Safety / Safe Status (Emerald):** `#16A34A` (light) / `#4ADE80` (dark)
- **Warning / Overdue (Amber):** `#D97706` (light) / `#FBBF24` (dark)
- **Emergency / SOS (Crimson):** `#DC2626` (light) / `#F87171` (dark)
- **Neutrals:** Crisp slate surfaces (`#F8FAFC` / `#FFFFFF` in light; `#0B1120` / `#111827` in dark) with clear elevation borders and strong text contrast.
- **Typography & Spacing:** Consistent spacing scale (`4 / 8 / 12 / 16 / 20 / 24 / 32`), rounded cards (`16px`), touch targets ≥ `48px` for stressful one-handed use.

---

## 5. Folder Structure (`Source-Code/`)

```text
Source-Code/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
├── index.ts
├── src/
│   ├── types/
│   │   └── safetrace.ts
│   ├── theme/
│   │   ├── colors.ts
│   │   ├── spacing.ts
│   │   └── index.ts
│   ├── data/
│   │   └── seedData.ts
│   ├── storage/
│   │   └── storage.ts
│   ├── utils/
│   │   ├── format.ts
│   │   ├── geo.ts
│   │   └── safety.ts
│   ├── context/
│   │   ├── ThemeContext.tsx
│   │   └── SafeTraceContext.tsx
│   ├── navigation/
│   │   ├── types.ts
│   │   └── RootNavigator.tsx
│   ├── components/
│   │   ├── ScreenContainer.tsx
│   │   ├── AppHeader.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── SectionHeader.tsx
│   │   ├── EmptyState.tsx
│   │   ├── PrimaryButton.tsx
│   │   ├── SOSButton.tsx
│   │   ├── MetricCard.tsx
│   │   ├── RouteMapCanvas.tsx
│   │   └── ConfirmDialog.tsx
│   └── screens/
│       ├── onboarding/
│       │   ├── OnboardingWelcomeScreen.tsx
│       │   ├── OnboardingContactsScreen.tsx
│       │   └── OnboardingPermissionsScreen.tsx
│       ├── home/
│       │   └── HomeScreen.tsx
│       ├── trace/
│       │   └── TraceScreen.tsx
│       ├── trips/
│       │   ├── TripsScreen.tsx
│       │   ├── StartTripScreen.tsx
│       │   └── TripDetailScreen.tsx
│       ├── circle/
│       │   ├── CircleScreen.tsx
│       │   └── ContactDetailScreen.tsx
│       ├── incidents/
│       │   ├── IncidentsScreen.tsx
│       │   ├── ReportIncidentScreen.tsx
│       │   └── IncidentDetailScreen.tsx
│       ├── sos/
│       │   └── SOSActiveScreen.tsx
│       └── settings/
│           └── SettingsScreen.tsx
└── tests/
    └── safetyUtils.test.mjs
```

---

## 6. Milestones

| Milestone | Scope | Verification |
|---|---|---|
| **M1 — Architecture & Plan** | `IMPLEMENTATION_PLAN.md`, navigation map, data schema | User review |
| **M2 — Project Scaffold** | Expo TypeScript setup in `Source-Code/`, dependencies installed | `package.json` & config ready |
| **M3 — Core Foundation** | Types, theme, seed data, AsyncStorage layer, utility helpers, contexts | `npx tsc --noEmit` |
| **M4 — Navigation & UI Kit** | Root stack + 5-tab navigator, reusable safety components & SVG/View map canvas | `npx tsc --noEmit` |
| **M5 — Screens & Workflows** | Onboarding, Home, SOS Active, Trace, Trips, Circle, Incidents, Settings | Full connected flows |
| **M6 — Verification** | TypeScript check, unit tests on geo/format/safety utils, web export bundle check | `npx tsc --noEmit`, `npm test` |

---

## 7. Risks & Future Integration Notes

- **Live GPS & Background Services:** Currently simulated offline in `SafeTraceContext` with realistic breadcrumb progression so the app works reliably in Expo Go, Android, iOS, and Web without API keys. Swapping to `expo-location` and `expo-notifications` can happen cleanly inside a service adapter without changing screen UIs.
- **Emergency Calls/SMS:** Uses `Linking.openURL('tel:...')` / `Linking.openURL('sms:...')` with graceful in-app confirmation when running on web or simulators without telephony support.
- **Map Rendering:** `RouteMapCanvas` renders an interactive, high-contrast offline SVG-free (pure React Native View/transform) vector grid with route polylines, geofence rings, and clickable pins so it works identically on Web, Android, and iOS with zero map API keys.
- **Git / Commit Workflow:** No files are staged, committed, or pushed automatically; awaiting explicit user approval per repository policy.
