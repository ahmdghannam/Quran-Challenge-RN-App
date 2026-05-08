import { PropsWithChildren, ReactNode, useMemo, useState } from "react";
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
  /** Content that stays pinned above the screen bottom instead of scrolling with children. */
  fixedFooter?: ReactNode;
  /** Extra scroll padding so fixed footers do not cover the last content. */
  fixedFooterBottomPadding?: number;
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
  fixedFooter,
  fixedFooterBottomPadding = 120,
}: ScreenProps) {
  const { colors, direction } = useAppPreferences();
  const insets = useSafeAreaInsets();
  const screenTopInset = useScreenTopInset();
  const [viewportHeight, setViewportHeight] = useState(0);
  const [bodyHeight, setBodyHeight] = useState(0);
  const [footerHeight, setFooterHeight] = useState(0);
  const bottomInset = respectBottomInset ? insets.bottom : 0;

  const titleExtra = title ? layout.screenTitleAdditionalPadding : 0;
  const optionalExtra = contentTopPadding ?? 0;
  const topPadding = fullBleedTop ? 0 : screenTopInset + titleExtra + optionalExtra;

  const startInset = direction === "rtl" ? insets.right : insets.left;
  const endInset = direction === "rtl" ? insets.left : insets.right;
  const padStart = fullBleedTop ? 0 : padded ? Math.max(startInset, layout.screenHorizontalGutter) : startInset;
  const padEnd = fullBleedTop ? 0 : padded ? Math.max(endInset, layout.screenHorizontalGutter) : endInset;

  const content = (
    <View
      style={[scrollable ? styles.scrollContainer : styles.container, padded && styles.paddedContent]}
      onLayout={(event) => setBodyHeight(event.nativeEvent.layout.height)}
    >
      {title ? <AppHeader title={title} subtitle={subtitle} onBack={onBack} /> : null}
      {children}
    </View>
  );

  const insetShellStyle = {
    paddingTop: topPadding,
    paddingStart: padStart,
    paddingEnd: padEnd,
  };
  const baseBottomPadding = Math.max(bottomInset, 12);
  const measuredContentHeight = topPadding + bodyHeight + baseBottomPadding;
  const measuredViewportHeight = viewportHeight;
  const shouldScroll = useMemo(
    () => measuredContentHeight > measuredViewportHeight + 1,
    [measuredContentHeight, measuredViewportHeight]
  );
  const scrollBottomPadding = shouldScroll
    ? baseBottomPadding + (fixedFooter ? Math.max(fixedFooterBottomPadding, footerHeight) : 0)
    : baseBottomPadding;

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
          contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPadding }]}
          scrollEnabled={shouldScroll}
          bounces={shouldScroll}
          alwaysBounceVertical={false}
          onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.insetShell, insetShellStyle]}>{content}</View>
        </ScrollView>
      ) : (
        <View style={[styles.flexFill, insetShellStyle, { paddingBottom: bottomInset }]}>{content}</View>
      )}
      {fixedFooter ? (
        <View style={styles.fixedFooter} onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}>
          {fixedFooter}
        </View>
      ) : null}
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
  scrollContainer: {},
  paddedContent: {
    paddingBottom: 8,
  },
  fixedFooter: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
});
