import type { HomeTab } from "../components/HomeBottomNav";

export type TabAnimation = "slide_from_left" | "slide_from_right";

const tabOrder: HomeTab[] = ["home", "games", "schedule", "history"];

export function getTabAnimation(currentTab: HomeTab, targetTab: HomeTab, isRtl: boolean): TabAnimation {
  const currentIndex = tabOrder.indexOf(currentTab);
  const targetIndex = tabOrder.indexOf(targetTab);
  const targetIsRight = (targetIndex > currentIndex) !== isRtl;
  return targetIsRight ? "slide_from_right" : "slide_from_left";
}

export function getSwipeTarget(currentTab: HomeTab, deltaX: number, isRtl: boolean): HomeTab | null {
  const currentIndex = tabOrder.indexOf(currentTab);
  const forward = isRtl ? deltaX > 0 : deltaX < 0;
  const targetIndex = currentIndex + (forward ? 1 : -1);
  return tabOrder[targetIndex] ?? null;
}
