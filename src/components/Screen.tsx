import {
  type MutableRefObject,
  PropsWithChildren,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  type Ref,
} from "react";
import {
  KeyboardAvoidingView,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useScreenTopInset } from "../hooks/useScreenTopInset";
import { useAppPreferences } from "../state/appPreferences";
import { layout } from "../theme/layout";
import { spacing } from "../theme/theme";
import { AppHeader } from "./AppHeader";

type ScreenProps = PropsWithChildren<{
  padded?: boolean;
  title?: string;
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
  /** When true, shifts scroll content so focused fields stay above the software keyboard. */
  keyboardAvoiding?: boolean;
  /** When this value changes, the scroll view scrolls to the top (e.g. toggle tabs that change content height). */
  scrollResetKey?: string | number;
  /** Fires for every scroll tick (use with `scrollViewRef` for custom scroll UX). */
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  /** Receive the inner `ScrollView` ref for imperative scroll (e.g. keyboard focus). */
  scrollViewRef?: Ref<ScrollView>;
  /** Renders above scroll content; use `pointerEvents` on children so touches pass through empty areas. */
  overlay?: ReactNode;
}>;

export function Screen({
  children,
  padded = true,
  title,
  onBack,
  scrollable = true,
  respectBottomInset = true,
  contentTopPadding,
  fullBleedTop = false,
  fixedFooter,
  fixedFooterBottomPadding = 120,
  keyboardAvoiding = false,
  scrollResetKey,
  onScroll: onScrollProp,
  scrollViewRef,
  overlay,
}: ScreenProps) {
  const { colors, direction } = useAppPreferences();
  const insets = useSafeAreaInsets();
  const screenTopInset = useScreenTopInset();
  const bottomInset = respectBottomInset ? insets.bottom : 0;
  const scrollRef = useRef<ScrollView | null>(null);
  const scrollResetPrevRef = useRef<typeof scrollResetKey>(undefined);
  const [appBarElevated, setAppBarElevated] = useState(false);

  const assignScrollRef = useCallback(
    (node: ScrollView | null) => {
      scrollRef.current = node;
      const r = scrollViewRef;
      if (typeof r === "function") {
        r(node);
      } else if (r != null) {
        (r as MutableRefObject<ScrollView | null>).current = node;
      }
    },
    [scrollViewRef],
  );

  const needsScrollHandler = Boolean(onScrollProp) || Boolean(scrollable && title);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      onScrollProp?.(event);
      if (scrollable && title) {
        const y = event.nativeEvent.contentOffset.y;
        setAppBarElevated(y > 1);
      }
    },
    [onScrollProp, scrollable, title],
  );

  useEffect(() => {
    if (scrollResetKey === undefined) {
      return;
    }
    if (scrollResetPrevRef.current === scrollResetKey) {
      return;
    }
    scrollResetPrevRef.current = scrollResetKey;
    setAppBarElevated(false);
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    });
  }, [scrollResetKey]);

  const titleExtra = title ? layout.screenTitleAdditionalPadding : 0;
  const optionalExtra = contentTopPadding ?? 0;
  const topPadding = fullBleedTop ? 0 : screenTopInset + titleExtra + optionalExtra;

  const startInset = direction === "rtl" ? insets.right : insets.left;
  const endInset = direction === "rtl" ? insets.left : insets.right;
  const padStart = fullBleedTop ? 0 : padded ? Math.max(startInset, layout.screenHorizontalGutter) : startInset;
  const padEnd = fullBleedTop ? 0 : padded ? Math.max(endInset, layout.screenHorizontalGutter) : endInset;

  const insetShellStyle = {
    paddingTop: topPadding,
    paddingStart: padStart,
    paddingEnd: padEnd,
  };

  const content = (
    <View style={[styles.container, padded && styles.paddedContent]}>
      {!scrollable && title ? (
        <View style={styles.headerBelowSpacing}>
          <AppHeader title={title} onBack={onBack} />
        </View>
      ) : null}
      {children}
    </View>
  );

  const scrollBottomPadding = Math.max(bottomInset, 12) + (fixedFooter ? fixedFooterBottomPadding : 0);
  const stickyHeader =
    scrollable && title ? (
      <View
        style={[
          styles.stickyHeader,
          {
            paddingTop: topPadding,
            paddingStart: padStart,
            paddingEnd: padEnd,
            backgroundColor: appBarElevated ? colors.surfaceAlt : "transparent",
          },
          appBarElevated ? styles.stickyHeaderElevated : null,
        ]}
      >
        <AppHeader title={title} onBack={onBack} />
      </View>
    ) : null;

  const scrollBody = (
    <ScrollView
      ref={assignScrollRef}
      style={styles.flexFill}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingBottom: scrollBottomPadding,
          paddingStart: padStart,
          paddingEnd: padEnd,
          paddingTop: scrollable && title ? spacing.md : topPadding,
        },
      ]}
      contentInsetAdjustmentBehavior="never"
      automaticallyAdjustContentInsets={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets={keyboardAvoiding}
      onScroll={needsScrollHandler ? handleScroll : undefined}
      scrollEventThrottle={16}
    >
      <View style={[styles.container, padded && styles.paddedContent]}>{children}</View>
    </ScrollView>
  );

  const scrollColumn = (
    <View style={styles.flexFill}>
      {stickyHeader}
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          style={styles.flexFill}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          {scrollBody}
        </KeyboardAvoidingView>
      ) : (
        scrollBody
      )}
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background, direction }]}>
      <LinearGradient
        colors={[colors.surfaceAlt, colors.background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {scrollable ? (
        scrollColumn
      ) : (
        <View style={[styles.flexFill, insetShellStyle, { paddingBottom: bottomInset }]}>{content}</View>
      )}
      {fixedFooter ? <View style={styles.fixedFooter}>{fixedFooter}</View> : null}
      {overlay ? (
        <View style={styles.overlayShell} pointerEvents="box-none">
          {overlay}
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
  stickyHeader: {
    flexShrink: 0,
    zIndex: 1,
  },
  stickyHeaderElevated: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.14,
      shadowRadius: 5,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }),
  /** Space below the app bar before main content (matches scroll `paddingTop` when header is sticky). */
  headerBelowSpacing: {
    marginBottom: spacing.md,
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
  fixedFooter: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  overlayShell: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
});
