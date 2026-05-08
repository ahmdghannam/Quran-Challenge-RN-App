import { DarkTheme, DefaultTheme } from "@react-navigation/native";
import { MD3DarkTheme, MD3LightTheme } from "react-native-paper";
import type { AppColors } from "./palettes";
import { darkColors, lightColors } from "./palettes";

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  /** Default horizontal padding for screen content under edge-to-edge. */
  screenGutter: 20,
} as const;

export function createAppTheme(mode: "dark" | "light") {
  const base = mode === "dark" ? DarkTheme : DefaultTheme;
  const colors = mode === "dark" ? darkColors : lightColors;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.surfaceAlt,
      notification: colors.primary,
    },
  };
}

/**
 * Full MD3 token mapping so Paper components (SegmentedButtons, Switch, TextInput, Text)
 * never inherit default purple Material colors that clash with our palette in light mode.
 */
function md3PaperColors(c: AppColors, dark: boolean, elevation: (typeof MD3LightTheme.colors)["elevation"]) {
  if (dark) {
    return {
      primary: c.primary,
      onPrimary: c.onPrimary,
      primaryContainer: c.primaryContainer,
      onPrimaryContainer: c.onPrimaryContainer,
      secondary: c.secondary,
      onSecondary: "#0B1220",
      secondaryContainer: c.surfaceAlt,
      onSecondaryContainer: c.textPrimary,
      tertiary: c.secondary,
      onTertiary: "#0B1220",
      tertiaryContainer: "#1E2A45",
      onTertiaryContainer: "#BFDBFE",
      surface: c.surface,
      surfaceVariant: c.surfaceAlt,
      surfaceDisabled: "rgba(255,255,255,0.10)",
      background: c.background,
      error: c.danger,
      errorContainer: "#5C2626",
      onError: "#F0FDFA",
      onErrorContainer: "#FECACA",
      onSurface: c.textPrimary,
      onSurfaceVariant: c.textSecondary,
      onSurfaceDisabled: "rgba(255,255,255,0.38)",
      onBackground: c.textPrimary,
      outline: c.outline,
      outlineVariant: "#3D4F66",
      inverseSurface: "#E2E8F0",
      inverseOnSurface: "#0F172A",
      inversePrimary: "#34D399",
      shadow: "#000000",
      scrim: "rgba(0,0,0,0.55)",
      backdrop: "rgba(0,0,0,0.55)",
      elevation,
    };
  }

  return {
    primary: c.primary,
    onPrimary: c.onPrimary,
    primaryContainer: c.primaryContainer,
    onPrimaryContainer: c.onPrimaryContainer,
    secondary: c.secondary,
    onSecondary: "#E8F1FF",
    secondaryContainer: "#BFDBFE",
    onSecondaryContainer: "#1E3A8A",
    tertiary: c.secondary,
    onTertiary: "#E8F1FF",
    tertiaryContainer: "#E0E7FF",
    onTertiaryContainer: "#312E81",
    surface: c.surface,
    surfaceVariant: c.surfaceAlt,
    surfaceDisabled: "rgba(15, 23, 42, 0.08)",
    background: c.background,
    error: c.danger,
    errorContainer: "#FEE2E2",
    onError: "#FFEFEF",
    onErrorContainer: "#7F1D1D",
    onSurface: c.textPrimary,
    onSurfaceVariant: c.textSecondary,
    onSurfaceDisabled: "rgba(15, 23, 42, 0.52)",
    onBackground: c.textPrimary,
    outline: c.outline,
    outlineVariant: "#E2E8F0",
    inverseSurface: "#0F172A",
    inverseOnSurface: "#F8FAFC",
    inversePrimary: "#34D399",
    shadow: "#64748B",
    scrim: "rgba(0,0,0,0.45)",
    backdrop: "rgba(15, 23, 42, 0.45)",
    elevation,
  };
}

export function createPaperTheme(mode: "dark" | "light") {
  const base = mode === "dark" ? MD3DarkTheme : MD3LightTheme;
  const c = mode === "dark" ? darkColors : lightColors;
  const isDark = mode === "dark";
  return {
    ...base,
    dark: isDark,
    colors: {
      ...base.colors,
      ...md3PaperColors(c, isDark, base.colors.elevation),
    },
  };
}
