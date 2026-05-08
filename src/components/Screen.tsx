import { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme/colors";
import { AppHeader } from "./AppHeader";

type ScreenProps = PropsWithChildren<{
  padded?: boolean;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  scrollable?: boolean;
}>;

export function Screen({ children, padded = true, title, subtitle, onBack, scrollable = true }: ScreenProps) {
  const content = (
    <View style={[styles.container, padded && styles.padded]}>
      {title ? <AppHeader title={title} subtitle={subtitle} onBack={onBack} /> : null}
      {children}
    </View>
  );
  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={["#111827", colors.background]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 1 }} style={styles.gradient}>
        {scrollable ? <ScrollView contentContainerStyle={styles.scrollContent}>{content}</ScrollView> : content}
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  gradient: {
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
    paddingVertical: 8,
  },
});
