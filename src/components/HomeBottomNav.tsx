import type { ComponentProps } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { AppColors } from "../theme/palettes";
import { useAppPreferences } from "../state/appPreferences";
import type { HomeTabParamList } from "../navigation/types";
import { DirectionalText as Text } from "./DirectionalText";

export type HomeTab = "home" | "games" | "schedule" | "history";
export const homeTabRouteNames: Record<HomeTab, keyof HomeTabParamList> = {
  home: "Home",
  games: "GameModes",
  schedule: "Scheduling",
  history: "History",
};

type HomeBottomNavProps = {
  activeTab: HomeTab;
  position?: Animated.AnimatedInterpolation<number>;
  labels: Record<HomeTab, string>;
  onTabPress: (tab: HomeTab) => void;
};

type TabItemProps = {
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  label: string;
  selected: boolean;
  selectedOpacity: Animated.AnimatedInterpolation<number> | number;
  onPress: () => void;
  colors: AppColors;
};

const tabs: { id: HomeTab; icon: ComponentProps<typeof MaterialCommunityIcons>["name"] }[] = [
  { id: "home", icon: "home-variant-outline" },
  { id: "games", icon: "gamepad-variant-outline" },
  { id: "schedule", icon: "calendar-clock" },
  { id: "history", icon: "history" },
];

function TabItem({ icon, label, selected, selectedOpacity, onPress, colors }: TabItemProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tab,
        {
          backgroundColor: pressed ? colors.surfaceAlt : "transparent",
        },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          styles.selectedSurface,
          { backgroundColor: colors.surfaceAlt, opacity: selectedOpacity },
        ]}
      />
      <View style={styles.tabContent}>
        <MaterialCommunityIcons name={icon} size={21} color={colors.textSecondary} />
        <Text style={[styles.label, { color: colors.textSecondary }]} numberOfLines={1}>
          {label}
        </Text>
        <Animated.View
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.selectedContent, { opacity: selectedOpacity }]}
        >
          <MaterialCommunityIcons name={icon} size={21} color={colors.primary} />
          <Text style={[styles.label, { color: colors.primary }]} numberOfLines={1}>
            {label}
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

export function HomeBottomNav({ activeTab, position, labels, onTabPress }: HomeBottomNavProps) {
  const { colors, direction } = useAppPreferences();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.outline,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      <View style={[styles.row, { direction }]}>
        {tabs.map((tab) => (
          <TabItem
            key={tab.id}
            icon={tab.icon}
            label={labels[tab.id]}
            selected={activeTab === tab.id}
            selectedOpacity={
              position
                ? position.interpolate({
                    inputRange: tabs.map((_, index) => index),
                    outputRange: tabs.map((item) => (item.id === tab.id ? 1 : 0)),
                    extrapolate: "clamp",
                  })
                : activeTab === tab.id
                  ? 1
                  : 0
            }
            onPress={() => onTabPress(tab.id)}
            colors={colors}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    paddingHorizontal: 4,
    borderRadius: 12,
  },
  selectedSurface: {
    borderRadius: 12,
  },
  tabContent: {
    flex: 1,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  selectedContent: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  label: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "500",
    textAlign: "center",
  },
});
