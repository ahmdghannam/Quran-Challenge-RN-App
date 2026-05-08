# Quran Challenge App — Design system

Agents and contributors should treat this file as the source of truth for visual and UX patterns. When in doubt, match existing screens (**Home**, **Settings**, **Challenge**) and shared components under `src/components/`.

## Tokens (colors, spacing)

- **Palette:** `src/theme/palettes.ts` (`lightColors` / `darkColors`) and Paper/React Navigation wiring in `src/theme/theme.ts`.
- **Do not** hardcode hex colors in screens except rare one-offs (e.g. onboarding gradient stops). Prefer `useAppPreferences().colors`.
- **Primary** is brand green; use **`primaryContainer` / `onPrimaryContainer`** for light-mode soft fills and dark text on CTAs. **`onPrimary`** is for icons/text on **solid** primary (e.g. center Play FAB).
- **Text:** `textPrimary` for main copy, `textSecondary` for supporting copy, labels, and icons in secondary nav slots.

## Layout shell

- **`Screen`** (`src/components/Screen.tsx`): gradient background, safe area on the gradient, horizontal padding **20** when `padded`.
- **Top spacing:** `contentTopPadding` — **28** for full-width hero headers (e.g. Home without `AppHeader`). Screens **with** `title` / `AppHeader` rely on default **20** below the status bar unless overridden.
- **Bottom inset:** use `respectBottomInset={false}` only when a bottom bar handles safe area (e.g. Home + `HomeBottomNav`).

## Headers

- **`AppHeader`:** Borderless, transparent; large title (**~26px, weight 800**), subtitle **bodyMedium** in `textSecondary`. Back chevron aligned to the start; no “card” wrapper around the title.
- **Home:** No `AppHeader`. Greeting and tagline sit **directly on the gradient** (large greeting + muted tagline).

## Section hierarchy

- **`SectionEyebrow`** (`src/components/SectionEyebrow.tsx`): section labels — **11px, weight 700, letterSpacing ~1.1**, `textSecondary`. **Uppercase only for English**; Arabic and other locales keep normal casing (component handles `language === "en"`).
- **In-card headings:** Prefer **~17px, weight 700** for card titles; **14px, weight 600** for field / toggle labels — not the same size as page titles.
- Avoid stacking multiple heavy **titleMedium** blocks without an eyebrow or clear grouping.

## Cards

- **`AnimatedCard`** (`src/components/AnimatedCard.tsx`):
  - **`default`:** `surface`, `outline` border, padding **18**, radius **18**.
  - **`featured`:** primary-tinted fill (`primaryContainer` light / `surfaceAlt` dark), **primary** border **1.5**, padding **20**. Use for the **primary focus** of the screen (e.g. “today” / timer / key empty state).
- Maintain **marginBottom ~14–16** between cards unless the screen needs tighter stacks.

## Lists and actions

- **Chevron rows:** `ChevronListRow` — icon (primary) + label + chevron; **20px** horizontal padding inside the row; **RTL:** `language === "ar"` → `row-reverse` + `chevron-left`.
- **Primary actions:** `PrimaryButton` — light theme uses **container** fill + **`onPrimaryContainer`**; dark theme uses solid **primary** + **`onPrimary`**.
- Prefer list-style rows for secondary navigation; reserve **PrimaryButton** for primary saves / main CTAs.

## Bottom navigation (Home)

- **`HomeBottomNav`:** Floating **dock** (rounded **28**, `surface` + `outline`, primary shadow). **Center circular Play** (primary, `onPrimary` icon) elevated above the dock; **History** and **Settings** as side items (icon + small label, `textSecondary`). **RTL:** reverse row so Play stays centered.

## Challenge / Arabic content

- Ayah text: large Arabic, **RTL** `writingDirection` / `textAlign` as in `ChallengeScreen`.
- Use **`t()`** for user-visible strings; add keys in `src/state/appPreferences.tsx` (`TranslationKey` + `en` / `ar`).

## Empty states

- Prefer **centered** content inside a **featured** (or prominent) card: icon (primary) + short title + supporting line — see **Home** and **History**.

## What to avoid

- Cramped tops: don’t place dense content immediately under the status bar; respect `Screen` / hero padding.
- **Boxed** headers that duplicate the old bordered `AppHeader` card look.
- **Pure `#FFFFFF`** “on” colors in light theme tokens without checking `theme.ts` / palette (contrast and brand rules live there).
- New bottom navigation patterns on Home that bypass **`HomeBottomNav`** unless product explicitly changes IA.

## File map (quick reference)

| Concern | Location |
|--------|----------|
| Colors | `src/theme/palettes.ts`, `src/theme/theme.ts` |
| Shell / scroll / safe area | `src/components/Screen.tsx` |
| Stack header row | `src/components/AppHeader.tsx` |
| Section label | `src/components/SectionEyebrow.tsx` |
| Cards | `src/components/AnimatedCard.tsx` |
| List row w/ chevron | `src/components/ChevronListRow.tsx` |
| Main CTA | `src/components/PrimaryButton.tsx` |
| Home bottom bar | `src/components/HomeBottomNav.tsx` |
| Copy / locale | `src/state/appPreferences.tsx` |

When adding a new screen, mirror **spacing**, **eyebrows + cards**, and **header** behavior from **Settings** or **Challenge** unless there is a strong reason not to.
