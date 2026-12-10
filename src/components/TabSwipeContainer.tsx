import { PropsWithChildren, useMemo } from "react";
import { PanResponder, StyleSheet, View } from "react-native";
import type { HomeTab } from "./HomeBottomNav";
import { getSwipeTarget } from "../navigation/tabNavigation";

type TabSwipeContainerProps = PropsWithChildren<{
  currentTab: HomeTab;
  isRtl: boolean;
  onNavigate: (tab: HomeTab) => void;
}>;

export function TabSwipeContainer({ children, currentTab, isRtl, onNavigate }: TabSwipeContainerProps) {
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_, gesture) =>
          Math.abs(gesture.dx) > 24 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 24 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25,
        onPanResponderRelease: (_, gesture) => {
          if (Math.abs(gesture.dx) < 72 || Math.abs(gesture.dx) < Math.abs(gesture.dy) * 1.25) {
            return;
          }
          const targetTab = getSwipeTarget(currentTab, gesture.dx, isRtl);
          if (targetTab) {
            onNavigate(targetTab);
          }
        },
      }),
    [currentTab, isRtl, onNavigate]
  );

  return (
    <View style={styles.root} {...panResponder.panHandlers}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
