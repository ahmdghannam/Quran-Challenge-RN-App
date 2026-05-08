import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAppPreferences } from "../state/appPreferences";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type ChevronListRowProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
};

export function ChevronListRow({ icon, label, onPress }: ChevronListRowProps) {
  const { colors, language } = useAppPreferences();
  const rtl = language === "ar";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        rtl && styles.rowRtl,
        {
          borderColor: colors.outline,
          backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
      <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
      <MaterialCommunityIcons name={rtl ? "chevron-left" : "chevron-right"} size={22} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  rowRtl: {
    flexDirection: "row-reverse",
  },
  label: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
  },
});
