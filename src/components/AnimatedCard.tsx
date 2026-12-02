import { PropsWithChildren } from "react";
import { StyleSheet, ViewStyle } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useAppPreferences } from "../state/appPreferences";

type AnimatedCardProps = PropsWithChildren<{
  delay?: number;
  style?: ViewStyle;
  /** Raised fill for primary content (e.g. today’s focus). */
  variant?: "default" | "featured";
}>;

export function AnimatedCard({ children, delay = 0, style, variant = "default" }: AnimatedCardProps) {
  const { colors, reducedMotion, themeMode } = useAppPreferences();
  const featured = variant === "featured";
  const backgroundColor = featured
    ? themeMode === "light"
      ? colors.surface
      : colors.surfaceAlt
    : colors.surface;
  const padding = featured ? 20 : 16;

  return (
    <Animated.View
      entering={reducedMotion ? undefined : FadeInUp.delay(delay).duration(240)}
      style={[
        styles.card,
        {
          backgroundColor,
          borderColor: colors.outline,
          borderWidth: 1,
          padding,
          shadowOpacity: themeMode === "dark" ? 0 : 0.06,
          elevation: themeMode === "dark" ? 0 : 1,
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000000",
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
