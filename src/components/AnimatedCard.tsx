import { PropsWithChildren } from "react";
import { StyleSheet, ViewStyle } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useAppPreferences } from "../state/appPreferences";

type AnimatedCardProps = PropsWithChildren<{
  delay?: number;
  style?: ViewStyle;
  /** Stronger border / fill for primary content (e.g. today’s focus). */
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
  const borderColor = featured ? (themeMode === "light" ? colors.outline : colors.primary) : colors.outline;
  const borderWidth = featured ? (themeMode === "light" ? 1 : 1.5) : 1;
  const padding = featured ? 20 : 18;

  return (
    <Animated.View
      entering={reducedMotion ? undefined : FadeInUp.delay(delay).duration(450)}
      style={[
        styles.card,
        { backgroundColor, borderColor, borderWidth, padding },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    marginBottom: 14,
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
});
