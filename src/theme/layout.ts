import { spacing } from "./theme";

/**
 * Shared layout tokens for edge-to-edge: combine with `useSafeAreaInsets().top`
 * (via `useScreenTopInset`) so content clears the status bar / notch with consistent rhythm.
 */
export const layout = {
  /** Static breathing room below the system top inset (status bar / notch). */
  contentTopVisualBuffer: spacing.md,
  /** When `Screen` renders `AppHeader`, add this so total top padding matches prior ~20px rhythm. */
  screenTitleAdditionalPadding: spacing.xs,
  /** Extra top offset for the Home hero (in addition to `contentTopVisualBuffer`). */
  homeHeroAdditionalTop: spacing.md - spacing.xs,
  /** Space below the global top inset before onboarding hero copy. */
  onboardingHeroContentOffset: spacing.md - spacing.xs,
  /** Minimum horizontal gutter when `Screen` is `padded`. */
  screenHorizontalGutter: spacing.screenGutter,
} as const;
