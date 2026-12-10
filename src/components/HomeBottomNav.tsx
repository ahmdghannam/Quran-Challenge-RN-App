import type { ComponentProps } from "react";
import { Pressable, StyleSheet, View } from "react-native";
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
  labels: Record<HomeTab, string>;
  onTabPress: (tab: HomeTab) => void;
};

type TabItemProps = {
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  label: string;
  selected: boolean;
  onPress: () => void;
  colors: AppColors;
};

const tabs: { id: HomeTab; icon: ComponentProps<typeof MaterialCommunityIcons>["name"] }[] = [
  { id: "home", icon: "home-variant-outline" },
  { id: "games", icon: "book-open-variant" },
  { id: "schedule", icon: "calendar-clock" },
  { id: "history", icon: "history" },
];

function TabItem({ icon, label, selected, onPress, colors }: TabItemProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tab,
        {
          backgroundColor: selected || pressed ? colors.surfaceAlt : "transparent",
        },
      ]}
    >
      <MaterialCommunityIcons
        name={icon}
        size={21}
        color={selected ? colors.primary : colors.textSecondary}
      />
      <Text
        style={[
          styles.label,
          { color: selected ? colors.primary : colors.textSecondary },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function HomeBottomNav({ activeTab, labels, onTabPress }: HomeBottomNavProps) {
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
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: 4,
    borderRadius: 12,
  },
  label: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "500",
    textAlign: "center",
  },
});
