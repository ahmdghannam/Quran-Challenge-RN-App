import { PropsWithChildren } from "react";
import { StyleSheet, ViewStyle } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { colors } from "../theme/colors";

type AnimatedCardProps = PropsWithChildren<{
  delay?: number;
  style?: ViewStyle;
}>;

export function AnimatedCard({ children, delay = 0, style }: AnimatedCardProps) {
  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(450)} style={[styles.card, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000000",
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
});
