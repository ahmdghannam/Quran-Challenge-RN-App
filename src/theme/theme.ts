import { DarkTheme } from "@react-navigation/native";
import { MD3DarkTheme } from "react-native-paper";
import { colors } from "./colors";

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const appTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.surfaceAlt,
    notification: colors.primary,
  },
};

export const paperTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: colors.primary,
    secondary: colors.secondary,
    background: colors.background,
    surface: colors.surface,
    surfaceVariant: colors.surfaceAlt,
    outline: colors.outline,
    error: colors.danger,
    onPrimary: "#08130D",
    onSurface: colors.textPrimary,
    onSurfaceVariant: colors.textSecondary,
  },
};
