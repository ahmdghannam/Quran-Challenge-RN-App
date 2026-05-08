import { StyleSheet, Text, TextStyle } from "react-native";
import { useAppPreferences } from "../state/appPreferences";

type SectionEyebrowProps = {
  children: string;
  style?: TextStyle;
  /** Extra bottom margin when stacked (e.g. before a looser block). */
  marginBottom?: number;
};

export function SectionEyebrow({ children, style, marginBottom }: SectionEyebrowProps) {
  const { colors, language } = useAppPreferences();
  const text = language === "en" ? children.toUpperCase() : children;
  return (
    <Text style={[styles.eyebrow, { color: colors.textSecondary, marginBottom: marginBottom ?? 10 }, style]}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
});
