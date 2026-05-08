import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppPreferences } from "../state/appPreferences";

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** `primary` = solid CTA; `secondary` = outlined / supporting action (e.g. Next ayah). */
  variant?: "primary" | "secondary";
};

export function PrimaryButton({ label, onPress, disabled = false, variant = "primary" }: PrimaryButtonProps) {
  const { colors, language } = useAppPreferences();
  const rtl = language === "ar";
  const secondary = variant === "secondary";

  const iconName = secondary ? "skip-next-outline" : rtl ? "chevron-left" : "chevron-right";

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
              borderColor: disabled ? colors.outline : colors.primary,
              opacity: disabled ? 0.5 : 1,
            }
          : {
              backgroundColor: pressed ? colors.primaryPressed : colors.primary,
              opacity: disabled ? 0.5 : 1,
            },
      ]}
    >
      <View style={[styles.row, rtl && styles.rowRtl]}>
        <Text
          style={[
            styles.label,
            {
              color: secondary ? colors.primary : colors.onPrimary,
              textAlign: rtl ? "right" : "left",
            },
          ]}
          numberOfLines={2}
        >
          {label}
        </Text>
        <MaterialCommunityIcons
          name={iconName}
          size={22}
          color={secondary ? colors.primary : colors.onPrimary}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    justifyContent: "center",
    marginBottom: 12,
  },
  buttonPrimary: {
    borderWidth: 0,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  buttonSecondary: {
    borderWidth: 2,
    elevation: 0,
    shadowOpacity: 0,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  rowRtl: {
    flexDirection: "row-reverse",
  },
  label: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
  },
});
