import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { AppColors } from "../theme/palettes";
import { useAppPreferences } from "../state/appPreferences";

type HomeBottomNavProps = {
  labels: { schedule: string; play: string; history: string };
  onSchedule: () => void;
  onPlay: () => void;
  onHistory: () => void;
};

type SideItemProps = {
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  label: string;
  onPress: () => void;
  colors: AppColors;
};

function SideNavItem({ icon, label, onPress, colors }: SideItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.sideItem,
        { backgroundColor: pressed ? colors.surfaceAlt : "transparent" },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={20} color={colors.textSecondary} />
      <Text style={[styles.sideLabel, { color: colors.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function HomeBottomNav({ labels, onSchedule, onPlay, onHistory }: HomeBottomNavProps) {
  const { colors, direction } = useAppPreferences();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 12);

  return (
    <View style={[styles.shell, { paddingBottom: bottomPad }]}>
      <View
        style={[
          styles.dock,
          {
            backgroundColor: colors.surface,
            borderColor: colors.outline,
          },
        ]}
      >
        <View style={[styles.dockRow, { direction }]}>
          <SideNavItem icon="calendar-clock" label={labels.schedule} onPress={onSchedule} colors={colors} />
          <CenterPlay label={labels.play} onPress={onPlay} colors={colors} />
          <SideNavItem icon="history" label={labels.history} onPress={onHistory} colors={colors} />
        </View>
      </View>
    </View>
  );
}

function CenterPlay({ label, onPress, colors }: { label: string; onPress: () => void; colors: AppColors }) {
  return (
    <View style={styles.playWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        hitSlop={12}
        onPress={onPress}
        style={({ pressed }) => [
          styles.playFab,
          {
            backgroundColor: pressed ? colors.primaryPressed : colors.primary,
            borderColor: colors.surface,
          },
        ]}
      >
        <MaterialCommunityIcons name="play" size={24} color={colors.onPrimary} />
      </Pressable>
      <Text style={[styles.playCaption, { color: colors.textSecondary }]} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    marginTop: "auto",
    paddingHorizontal: 20,
    overflow: "visible",
  },
  dock: {
    borderRadius: 20,
    borderWidth: 1,
  },
  dockRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 8,
  },
  sideItem: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 4,
  },
  sideLabel: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "500",
    textAlign: "center",
  },
  playWrap: {
    width: 80,
    alignItems: "center",
    marginTop: -24,
    gap: 4,
  },
  playCaption: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "500",
    textAlign: "center",
    maxWidth: 80,
  },
  playFab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
  },
});
