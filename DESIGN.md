# Quran Challenge App — Design system

The interface should feel like a quiet place to return to Quran practice: warm neutral surfaces, clear Arabic typography and a single, restrained green accent. The content and the user's progress carry the visual interest.

## Colors and surfaces

- **Palette:** `src/theme/palettes.ts`; Paper and React Navigation mappings live in `src/theme/theme.ts`.
- Light mode uses a soft paper background, near-white cards, a muted raised surface and forest green for primary actions and selection.
- Dark mode uses neutral charcoal surfaces and a softer green accent.
- Use `textPrimary` for main copy, `textSecondary` for supporting copy and icons, and `outline` for quiet borders.
- Keep surfaces solid. Do not add gradients, glows or decorative color washes.
- Prefer theme tokens over hard-coded colors in screens. Use semantic colors only for success, warnings and errors.

## Layout

- `Screen` provides the solid theme background, safe-area spacing and a 24px minimum content gutter.
- Use a 4px spacing rhythm. Keep related items close and separate sections with more space.
- Use logical start/end padding and the `direction` value from `useAppPreferences()` so English and Arabic layouts mirror correctly.
- Screen titles use a clear, medium-weight hierarchy rather than heavy display weights.

## Home

- Keep the order: app title and settings, a single prominent quick-practice action, progress, then the remaining practice modes.
- The quick action starts the existing instant Surah challenge; its book icon and green field are the screen's visual focus.
- Progress remains factual and compact: streak days and completed correct challenges.
- Keep the group, missing-word and custom-session modes as distinct, accessible list rows.
- Preserve `HomeBottomNav` for schedule, quick play and history.

## Components

- `AnimatedCard`: quiet surface, hairline border and modest radius. Use `featured` only for the main content on a screen.
- `AppHeader`: transparent title row with a directional back action.
- `ChevronListRow`: secondary navigation with a consistent icon size and spacing.
- `PrimaryButton`: reserve the solid green fill for the main action; use the outlined variant for supporting actions.
- `SectionEyebrow`: short section labels in sentence case, without tracking.
- Keep controls comfortable to tap and make labels and icons follow the current text direction.

## Arabic and Quran content

- Arabic screens are right-to-left. Keep directional icons, row order and alignment mirrored; isolate mixed-direction values where needed.
- Do not add letter spacing to Arabic. Give Arabic text enough line height for readable marks.
- Quranic text must come from the app's verified Quran data and must never be paraphrased or used as decoration.
- Use `t()` for user-facing copy and add new strings to both English and Arabic dictionaries in `src/state/appPreferences.tsx`.
