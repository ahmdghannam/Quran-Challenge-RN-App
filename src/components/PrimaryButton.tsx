import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useAppPreferences } from "../state/appPreferences";
import { DirectionalText as Text } from "./DirectionalText";

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** `primary` = solid CTA; `secondary` = outlined / supporting action (e.g. Next ayah). */
  variant?: "primary" | "secondary";
  icon?: ComponentProps<typeof MaterialCommunityIcons>["name"];
};

export function PrimaryButton({ label, onPress, disabled = false, variant = "primary", icon }: PrimaryButtonProps) {
  const { colors, isRtl } = useAppPreferences();
  const secondary = variant === "secondary";

  const iconName = icon ?? (secondary ? "skip-next-outline" : isRtl ? "chevron-left" : "chevron-right");

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        secondary ? styles.buttonSecondary : styles.buttonPrimary,
        secondary
          ? {
              backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
              borderColor: colors.outline,
              opacity: disabled ? 0.5 : 1,
            }
          : {
              backgroundColor: pressed ? colors.primaryPressed : colors.primary,
              opacity: disabled ? 0.5 : 1,
            },
      ]}
    >
      <View style={styles.row}>
        <Text
          style={[
            styles.label,
            {
              color: secondary ? colors.textPrimary : colors.onPrimary,
            },
          ]}
          numberOfLines={2}
        >
          {label}
        </Text>
        <MaterialCommunityIcons
          name={iconName}
          size={20}
          color={secondary ? colors.textSecondary : colors.onPrimary}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: "center",
    marginBottom: 12,
  },
  buttonPrimary: {
    borderWidth: 0,
  },
  buttonSecondary: {
    borderWidth: 1,
    elevation: 0,
    shadowOpacity: 0,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  label: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
  },
});
