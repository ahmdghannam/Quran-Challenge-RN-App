import { Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Icon, Text } from "react-native-paper";
import { useAppPreferences } from "../state/appPreferences";

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PrimaryButton({ label, onPress, disabled = false }: PrimaryButtonProps) {
  const { colors, themeMode } = useAppPreferences();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isLight = themeMode === "light";
  const fillDefault = isLight ? colors.primaryContainer : colors.primary;
  const fillPressed = isLight ? colors.primaryContainerPressed : colors.primaryPressed;
  const labelColor = isLight ? colors.onPrimaryContainer : colors.onPrimary;
  const borderColor = isLight ? colors.primary : colors.outline;

  return (
    <AnimatedPressable
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed ? fillPressed : fillDefault,
          borderColor,
        },
        pressed && styles.pressed,
        disabled && styles.disabled,
        animatedStyle,
      ]}
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => {
        scale.value = withSpring(0.97);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
    >
      <View style={styles.contentRow}>
        <Text style={[styles.text, { color: labelColor }]}>{label}</Text>
        <Icon source="chevron-right" size={20} color={labelColor} />
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "transparent",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
    minHeight: 52,
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.55,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  text: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "left",
    flex: 1,
  },
});
