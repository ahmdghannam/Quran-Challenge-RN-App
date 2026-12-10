import { StyleSheet, TextStyle } from "react-native";
import { useAppPreferences } from "../state/appPreferences";
import { DirectionalText as Text } from "./DirectionalText";

type SectionEyebrowProps = {
  children: string;
  style?: TextStyle;
  /** Extra bottom margin when stacked (e.g. before a looser block). */
  marginBottom?: number;
};

export function SectionEyebrow({ children, style, marginBottom }: SectionEyebrowProps) {
  const { colors } = useAppPreferences();
  return (
    <Text style={[styles.eyebrow, { color: colors.textSecondary, marginBottom: marginBottom ?? 12 }, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "500",
  },
});
