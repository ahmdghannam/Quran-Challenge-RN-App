import { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useScreenTopInset } from "../hooks/useScreenTopInset";
import { useAppPreferences } from "../state/appPreferences";
import { layout } from "../theme/layout";
import { AppHeader } from "./AppHeader";

type ScreenProps = PropsWithChildren<{
  padded?: boolean;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  scrollable?: boolean;
  /** Extra bottom inset for tab bars (handled automatically via safe area when false). */
  respectBottomInset?: boolean;
  /** Additional pixels below the global top inset + buffer (see `layout` tokens). */
  contentTopPadding?: number;
  /** Children draw into the status-bar region (e.g. full-bleed hero); top inset is applied inside children as needed. */
  fullBleedTop?: boolean;
}>;

export function Screen({
  children,
  padded = true,
  title,
  subtitle,
  onBack,
  scrollable = true,
  respectBottomInset = true,
  contentTopPadding,
  fullBleedTop = false,
}: ScreenProps) {
  const { colors, direction } = useAppPreferences();
  const insets = useSafeAreaInsets();
  const screenTopInset = useScreenTopInset();
  const bottomInset = respectBottomInset ? insets.bottom : 0;

  const titleExtra = title ? layout.screenTitleAdditionalPadding : 0;
  const optionalExtra = contentTopPadding ?? 0;
  const topPadding = fullBleedTop ? 0 : screenTopInset + titleExtra + optionalExtra;

  const startInset = direction === "rtl" ? insets.right : insets.left;
  const endInset = direction === "rtl" ? insets.left : insets.right;
  const padStart = fullBleedTop ? 0 : padded ? Math.max(startInset, layout.screenHorizontalGutter) : startInset;
  const padEnd = fullBleedTop ? 0 : padded ? Math.max(endInset, layout.screenHorizontalGutter) : endInset;

  const content = (
    <View style={[styles.container, padded && styles.paddedContent]}>
      {title ? <AppHeader title={title} subtitle={subtitle} onBack={onBack} /> : null}
      {children}
    </View>
  );

  const insetShellStyle = {
    paddingTop: topPadding,
    paddingStart: padStart,
    paddingEnd: padEnd,
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, direction }]}>
      <LinearGradient
        colors={[colors.surfaceAlt, colors.background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {scrollable ? (
        <ScrollView
          style={styles.flexFill}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset, 12) }]}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.insetShell, insetShellStyle]}>{content}</View>
        </ScrollView>
      ) : (
        <View style={[styles.flexFill, insetShellStyle, { paddingBottom: bottomInset }]}>{content}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flexFill: {
    flex: 1,
  },
  insetShell: {
    flexGrow: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
  },
  paddedContent: {
    paddingBottom: 8,
  },
});
