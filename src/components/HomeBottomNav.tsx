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
      <MaterialCommunityIcons name={icon} size={22} color={colors.textSecondary} />
      <Text style={[styles.sideLabel, { color: colors.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function HomeBottomNav({ labels, onSchedule, onPlay, onHistory }: HomeBottomNavProps) {
  const { colors } = useAppPreferences();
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
            shadowColor: colors.primary,
          },
        ]}
      >
        <View style={styles.dockRow}>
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
            shadowColor: colors.primary,
          },
        ]}
      >
        <MaterialCommunityIcons name="play" size={28} color={colors.onPrimary} />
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
    borderRadius: 28,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 18,
  },
  dockRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingTop: 4,
    paddingBottom: 12,
  },
  sideItem: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 18,
    gap: 4,
  },
  sideLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.4,
    textAlign: "center",
  },
  playWrap: {
    width: 88,
    alignItems: "center",
    marginBottom: 2,
    marginTop: -34,
    gap: 4,
  },
  playCaption: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.2,
    textAlign: "center",
    maxWidth: 88,
    lineHeight: 12,
  },
  playFab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 16,
    elevation: 12,
  },
});
