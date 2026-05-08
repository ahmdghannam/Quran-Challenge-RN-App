import { PropsWithChildren } from "react";
import { StyleSheet, ViewStyle } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useAppPreferences } from "../state/appPreferences";

type AnimatedCardProps = PropsWithChildren<{
  delay?: number;
  style?: ViewStyle;
}>;

export function AnimatedCard({ children, delay = 0, style }: AnimatedCardProps) {
  const { colors } = useAppPreferences();
  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(450)} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.outline }, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000000",
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
});
