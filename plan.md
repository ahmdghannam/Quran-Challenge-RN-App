---
name: RN Quran Challenge App Plan
overview: Build a cross-platform React Native (TypeScript) mobile app inspired by the Discord bot idea, focused on no-login challenge flows with scheduled and random challenge notifications, modern Spotify-inspired visuals, and deep-link navigation to challenge screens.
todos:
  - id: scaffold-expo-ts
    content: Create Expo React Native TypeScript app scaffold with navigation, linting, and base folder structure.
    status: pending
  - id: build-core-screens
    content: Implement onboarding, home, scheduled setup, random setup, challenge, history, and settings screens with Spotify-inspired theming.
    status: pending
  - id: implement-scheduling-notifs
    content: Build notification service and challenge scheduler for fixed-time and random-between events, including notification tap redirect.
    status: pending
  - id: integrate-bot-api
    content: Integrate bot Quran source API via typed app API client with retry, timeout, and fallback handling.
    status: pending
  - id: persist-config-state
    content: Persist challenge settings, notification IDs, and local progress via AsyncStorage with safe defaults/migrations.
    status: pending
  - id: test-cross-platform
    content: Run unit/integration/manual tests on Android and iOS devices for notifications, routing, and persistence reliability.
    status: pending
  - id: polish-release
    content: Finalize animations, accessibility, error handling, and release-ready configs/assets for internal distribution.
    status: pending
isProject: false
---

# React Native Quran Challenge App Implementation Plan

## Goals

- Deliver a polished mobile app for iOS and Android using React Native + TypeScript.
- No account creation, no login, and no personal user data collection.
- Provide three challenge entry points:
  - Scheduled challenge at user-selected times.
  - Random-between challenge within a daily time window.
  - Instant challenge (start now).
- Send local notifications for scheduled/random events and navigate users directly to the challenge screen when tapped.
- Use modern UI, motion, and a Spotify-inspired color system.

## Technical Decisions (Defaults)

- Framework: Expo (managed workflow) with React Native + TypeScript.
- Navigation: React Navigation (`@react-navigation/native`, native-stack, tabs if needed).
- State: Lightweight local state + persistent storage via `@react-native-async-storage/async-storage`.
- API integration: Use the same Quran source used by the bot (`https://api.alquran.cloud/v1/ayah/{ayah_num}/ar`) via a typed app-side API service.
- Notifications: `expo-notifications` with local scheduled notifications.
- Background/task timing: use OS scheduling supported by Expo notifications (no always-on background service).
- Animations: Reanimated (`react-native-reanimated`) + subtle screen transitions and micro-interactions.
- Theming: Spotify-inspired dark palette with green accents and high contrast accessibility checks.

## Bot API Alignment

- Existing bot API usage to mirror:
  - Bot fetches ayah payload from `https://api.alquran.cloud/v1/ayah/{ayah_num}/ar`.
  - Random mode selects ayah number in range 1-6236.
  - Daily and random-between challenge concepts map to `set_at` and `set_random_between`.
- Mobile app API strategy:
  - Build `quranApiService.ts` with `fetchAyahByNumber(ayahNum)` and `fetchRandomAyah()`.
  - Keep request timeout and retry-with-backoff behavior aligned with bot robustness.
  - Normalize API response into app domain type:
    - `ayahNumber`, `ayahTextArabic`, `surahNumber`, `surahNameArabic`.
  - Add fallback behavior for network/API failure:
    - Show retry CTA and non-blocking message on challenge screen.
    - Optionally cache last successful ayah for offline fallback.

## App Information Architecture

- Primary entities (local only):
  - `ChallengeConfig`: challenge mode settings, schedule times, random window, recurrence, enabled flags.
  - `ChallengeEvent`: generated event metadata for pending/triggered challenges.
  - `AyahPayload`: normalized ayah data mapped from bot API response.
  - `UserProgress`: optional local streak/history stats (anonymous, device-only).
  - `AppPreferences`: theme tweaks, notification permissions status, onboarding completion.
- Storage strategy:
  - AsyncStorage for persisted config/preferences/history.
  - In-memory cache hydrated on app startup for fast rendering.

## Screen-Level Scope (Basic Screens)

- Splash / bootstrap screen
  - Load fonts/theme/preferences.
  - Restore persisted challenge config and notification IDs.
- Onboarding (1-3 simple slides)
  - Explain app purpose, no-login policy, and notification permissions.
  - Request notification permission with graceful fallback.
- Home dashboard
  - Quick status cards: next scheduled challenge, random window status, streak.
  - CTA buttons: `Start Instant Challenge`, `Set Scheduled Challenge`, `Set Random Challenge`.
- Scheduled challenge setup screen
  - Time picker(s), recurrence (daily / selected weekdays), enable/disable toggle.
  - Save action reschedules notifications.
- Random-between setup screen
  - Start/end time window, count/frequency per day (sensible capped range), enable/disable toggle.
  - Save action generates randomized trigger times for today/tomorrow and schedules notifications.
- Challenge screen
  - Fetches/displays ayah content from bot API-aligned service.
  - Shows loading/skeleton, error/retry states, and controls: start, timer/progress (optional), complete/skip.
  - Entry source badge (instant/scheduled/random).
- History / progress screen
  - Local challenge completion timeline and streaks.
- Settings screen
  - Notification test button, reset local data, animation preference, about/no-data statement.

## Navigation and Notification Redirect Flow

```mermaid
flowchart TD
appLaunch[AppLaunch] --> bootstrap[BootstrapState]
bootstrap --> home[HomeScreen]
home --> instant[ChallengeScreen_Instant]
home --> schedSetup[ScheduledSetupScreen]
home --> randomSetup[RandomSetupScreen]

schedSetup --> schedSave[SaveSchedule]
randomSetup --> randomSave[SaveRandomWindow]

schedSave --> notifSchedule[LocalNotificationScheduler]
randomSave --> notifRandom[RandomizedNotificationScheduler]

notifSchedule --> osDelivery[OSNotificationDelivery]
notifRandom --> osDelivery

osDelivery -->|"TapNotificationPayload(challengeType)"| notifOpen[NotificationOpenHandler]
notifOpen --> challengeEntry[ChallengeScreen_FromNotification]
challengeEntry --> apiFetch[AyahApiServiceFetch]
apiFetch --> challengeRender[RenderChallengeState]
challengeEntry --> history[HistoryScreen]
```

## API Data Flow

```mermaid
flowchart TD
challengeTrigger[ChallengeTrigger_InstantOrNotif] --> requestBuild[BuildAyahRequest]
requestBuild --> randomNum[GenerateRandomAyahNumber_1to6236]
randomNum --> httpCall[GET_api_alqurancloud_ayah_num_ar]
httpCall --> parseJson[ParseAndValidateResponse]
parseJson --> mapDomain[MapToAyahPayload]
mapDomain --> uiState[ChallengeScreenDataState]
httpCall -->|"NetworkOrApiError"| retryLogic[RetryWithBackoff]
retryLogic -->|"Failed"| errorUi[ShowRetryAndFallbackUI]
```

## Scheduling Logic Details

- Scheduled-on-specific-time challenge
  - Accept one or multiple fixed times/day.
  - Generate repeating local notifications for each enabled time.
  - Store notification IDs to cancel/recreate safely when settings change.
- Random-between challenge
  - User chooses window (e.g., 08:00-22:00) and N random triggers/day.
  - Generate N unique random timestamps inside window.
  - Schedule notifications for those timestamps.
  - Regenerate next day’s timestamps at app open and after each trigger (best effort under mobile background limits).
- Reliability constraints
  - Document that strict to-the-second random background generation may vary by OS power policies.
  - Use deterministic regeneration strategy and defensive rescheduling on app foreground.

## Visual Design System (Spotify-Inspired)

- Palette proposal:
  - Background: near-black tones (`#121212`, `#181818`).
  - Surfaces/cards: `#1F1F1F` / `#242424`.
  - Primary accent: Spotify green-inspired (`#1DB954`) with toned variants for states.
  - Text: high-contrast white/gray scale.
- Typography and spacing
  - Clean sans-serif with 8pt spacing grid.
- Motion
  - Subtle card entrance, button press scale, progress transitions.
  - Keep animations under 250ms for responsiveness; honor reduced motion settings.

## Project Structure for Implementing Agent

- `[app-root]/app/` or `[app-root]/src/` (choose one convention and keep consistent)
  - `navigation/` (stack/tab setup, linking config)
  - `screens/` (Home, SetupScheduled, SetupRandom, Challenge, History, Settings, Onboarding)
  - `components/` (cards, buttons, time pickers, challenge widgets)
  - `services/`
    - `notificationService.ts` (permission handling, schedule/cancel APIs)
    - `challengeScheduler.ts` (fixed/random event generation)
    - `quranApiService.ts` (bot API client, response mapping, retry/timeouts)
    - `storageService.ts` (AsyncStorage adapters)
  - `state/` (store/hooks for config + runtime state)
  - `theme/` (tokens, palette, typography)
  - `types/` (ChallengeConfig, ChallengeEvent, payload types)
  - `utils/` (time math, random unique generation, date formatting)

## Implementation Phases

1. Bootstrap and scaffolding
   - Initialize Expo TypeScript app, install core deps, configure lint/format, setup navigation shell.
2. Theme and UI primitives
   - Implement tokens, base components, and animated primitives.
3. Core screens
   - Build onboarding, home, setup screens, challenge screen, settings, history.
4. Scheduling + notifications
   - Implement local notification permission flow.
   - Implement scheduled fixed-time notifications.
   - Implement random-between generator and scheduling.
   - Add tap handling redirect to Challenge screen with typed payload.
5. API integration
   - Implement typed Quran API service against bot source endpoint.
   - Add request timeout, retry/backoff, and payload validation.
   - Wire challenge screen to fetch ayah on instant/scheduled/random entry.
   - Add graceful network error states and retry UX.
6. Persistence
   - Save/restore all configs and notification IDs.
   - Add migration-safe storage keys and defaults.
7. QA + platform validation
   - Android physical device notification tests.
   - iOS physical device notification tests and permission behavior.
   - Cold start/deep link notification open behavior.
8. Polish and release prep
   - Accessibility pass, animation tuning, icon/splash, build profiles, internal testing artifacts.

## Testing Strategy

- Unit tests
  - Random time generation (uniqueness, bounds, count).
  - Schedule payload creation and parsing.
  - API response mapping and retry behavior for transient failures/timeouts.
  - Storage serialization/deserialization with defaults.
- Integration tests
  - Screen flows: setup -> save -> persistence reload.
  - Challenge open flow triggers API fetch and renders success/error paths.
  - Notification open event routes to correct challenge mode.
- Manual device matrix
  - Android: latest + one older API level.
  - iOS: at least one recent iPhone.
  - Validate behavior after app kill/reopen and timezone changes.

## Definition of Done

- App runs on both Android and iOS with no login/user info requirement.
- All basic screens implemented and connected.
- Challenge content is sourced through the same Quran API pattern used by the bot.
- Scheduled and random-between challenge notifications fire reliably within OS constraints.
- Notification tap always opens the app to the challenge screen.
- Instant challenge flow works from Home.
- Spotify-inspired modern design with smooth but restrained animations.
- Persisted settings survive app restarts; users can reset all data in Settings.

## Risks and Mitigations

- OS background limitations for random scheduling:
  - Mitigation: pre-schedule upcoming events and reschedule on foreground/open.
- Notification permission denial:
  - Mitigation: in-app guidance + non-blocking manual challenge usage.
- Timezone/daylight changes:
  - Mitigation: recalculate upcoming triggers on app foreground and daily boundary checks.
