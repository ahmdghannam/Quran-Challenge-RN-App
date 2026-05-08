import { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useAppPreferences } from "../state/appPreferences";
import { AppHeader } from "./AppHeader";

type ScreenProps = PropsWithChildren<{
  padded?: boolean;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  scrollable?: boolean;
  /** Extra bottom inset for tab bars (handled automatically via safe area when false). */
  respectBottomInset?: boolean;
}>;

export function Screen({
  children,
  padded = true,
  title,
  subtitle,
  onBack,
  scrollable = true,
  respectBottomInset = true,
}: ScreenProps) {
  const { colors } = useAppPreferences();
  const insets = useSafeAreaInsets();
  const bottomInset = respectBottomInset ? insets.bottom : 0;

  const content = (
    <View style={[styles.container, padded && styles.padded]}>
      {title ? <AppHeader title={title} subtitle={subtitle} onBack={onBack} /> : null}
      {children}
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.surfaceAlt, colors.background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={[styles.gradient, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }]}
      >
        {scrollable ? (
          <ScrollView
            contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset, 12) }]}
            keyboardShouldPersistTaps="handled"
          >
            {content}
          </ScrollView>
        ) : (
          <View style={[styles.flexFill, { paddingBottom: bottomInset }]}>{content}</View>
        )}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  flexFill: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
});
