import type { ComponentProps } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAppPreferences } from "../state/appPreferences";
import { DirectionalText as Text } from "./DirectionalText";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type ChevronListRowProps = {
  icon: IconName;
  label: string;
  /** Optional subtitle clarifying how this mode differs from others. */
  hint?: string;
  onPress: () => void;
};

export function ChevronListRow({ icon, label, hint, onPress }: ChevronListRowProps) {
  const { colors, isRtl } = useAppPreferences();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint ? `${label}. ${hint}` : label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          borderColor: colors.outline,
          backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={20} color={colors.textSecondary} />
      <View style={styles.textCol}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
        {hint ? (
          <Text style={[styles.hint, { color: colors.textSecondary }]} numberOfLines={2}>
            {hint}
          </Text>
        ) : null}
      </View>
      <MaterialCommunityIcons name={isRtl ? "chevron-left" : "chevron-right"} size={20} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
  },
  hint: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
    marginTop: 4,
  },
});
