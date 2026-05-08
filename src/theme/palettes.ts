export const darkColors = {
  background: "#090B10",
  surface: "#131722",
  surfaceAlt: "#1D2332",
  primary: "#35D07F",
  primaryPressed: "#29B86E",
  primaryContainer: "#153526",
  primaryContainerPressed: "#1B3D2C",
  onPrimaryContainer: "#A7F3D0",
  secondary: "#6EA8FE",
  /** Text / icons on solid primary (green) in dark mode. */
  onPrimary: "#F0FFF7",
  textPrimary: "#F7F8FA",
  textSecondary: "#AFB7C7",
  success: "#32D583",
  danger: "#F97066",
  warning: "#FEC84B",
  outline: "#2D3748",
} as const;

export const lightColors = {
  background: "#F5F7FB",
  surface: "#FFFFFF",
  surfaceAlt: "#E8EDF5",
  primary: "#18864F",
  primaryPressed: "#146C40",
  /** Soft CTA fill in light mode — pair with onPrimaryContainer, not white labels. */
  primaryContainer: "#D1FAE5",
  primaryContainerPressed: "#A8E8C8",
  onPrimaryContainer: "#064E3B",
  secondary: "#2457D6",
  /** On solid primary in light: green-tinted (not #FFF) for remaining Paper controls. */
  onPrimary: "#E8FFF4",
  /** High contrast on white / tinted surfaces (secondary must stay dark on surfaceAlt + hero gradients). */
  textPrimary: "#0B1220",
  textSecondary: "#334155",
  success: "#0F9D58",
  danger: "#D93025",
  warning: "#B7791F",
  outline: "#CDD6E6",
} as const;

export type AppColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  primaryPressed: string;
  primaryContainer: string;
  primaryContainerPressed: string;
  onPrimaryContainer: string;
  secondary: string;
  onPrimary: string;
  textPrimary: string;
  textSecondary: string;
  success: string;
  danger: string;
  warning: string;
  outline: string;
};
