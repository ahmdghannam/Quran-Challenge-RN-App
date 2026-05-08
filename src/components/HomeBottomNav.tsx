import type { ComponentProps } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAppPreferences } from "../state/appPreferences";

type TabKey = "play" | "history" | "settings";

type HomeBottomNavProps = {
  labels: { play: string; history: string; settings: string };
  onPlay: () => void;
  onHistory: () => void;
  onSettings: () => void;
};

export function HomeBottomNav({ labels, onPlay, onHistory, onSettings }: HomeBottomNavProps) {
  const { colors, themeMode } = useAppPreferences();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 14);

  const items: Array<{ key: TabKey; label: string; icon: ComponentProps<typeof MaterialCommunityIcons>["name"]; onPress: () => void }> = [
    { key: "play", label: labels.play, icon: "play-circle", onPress: onPlay },
    { key: "history", label: labels.history, icon: "history", onPress: onHistory },
    { key: "settings", label: labels.settings, icon: "cog-outline", onPress: onSettings },
  ];

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: colors.surface,
          borderColor: colors.outline,
          paddingBottom: bottomPad,
          shadowColor: themeMode === "light" ? "rgba(15, 23, 42, 0.14)" : "rgba(0, 0, 0, 0.5)",
        },
      ]}
    >
      <View style={[styles.handle, { backgroundColor: colors.outline }]} />
      <View style={styles.row}>
        {items.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.item,
              {
                backgroundColor: pressed ? colors.surfaceAlt : "transparent",
                borderColor: item.key === "play" ? colors.primary : colors.outline,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={item.icon}
              size={26}
              color={item.key === "play" ? colors.primary : colors.textSecondary}
            />
            <Text
              variant="labelMedium"
              style={[styles.itemLabel, { color: item.key === "play" ? colors.primary : colors.textPrimary }]}
              numberOfLines={1}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: "auto",
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 8,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 12,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 5,
    borderRadius: 99,
    marginBottom: 12,
    opacity: 0.85,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  itemLabel: {
    fontWeight: "700",
    textAlign: "center",
  },
});
