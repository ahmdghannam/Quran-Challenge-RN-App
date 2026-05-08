import { StyleSheet, View } from "react-native";
import { IconButton, Text } from "react-native-paper";
import { useAppPreferences } from "../state/appPreferences";

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
};

export function AppHeader({ title, subtitle, onBack, rightIcon, onRightPress }: AppHeaderProps) {
  const { colors, isRtl } = useAppPreferences();
  return (
    <View style={styles.row}>
      <View style={[styles.side, styles.sideStart]}>
        {onBack ? <IconButton icon={isRtl ? "arrow-right" : "arrow-left"} size={22} onPress={onBack} iconColor={colors.textPrimary} /> : null}
      </View>
      <View style={styles.center}>
        <Text variant="titleLarge" style={[styles.title, { color: colors.textPrimary }, isRtl && styles.rtlText]}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodyMedium" style={[styles.subtitle, { color: colors.textSecondary }, isRtl && styles.rtlText]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={[styles.side, styles.sideEnd]}>{rightIcon ? <IconButton icon={rightIcon} size={20} onPress={onRightPress} iconColor={colors.textPrimary} /> : null}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 18,
    paddingTop: 2,
  },
  side: {
    width: 48,
    minHeight: 48,
    justifyContent: "center",
  },
  sideStart: {
    marginStart: -10,
  },
  sideEnd: {
    marginEnd: -10,
  },
  center: {
    flex: 1,
    paddingHorizontal: 4,
    justifyContent: "center",
    minHeight: 48,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  subtitle: {
    marginTop: 4,
    lineHeight: 20,
    fontWeight: "500",
  },
  rtlText: {
    writingDirection: "rtl",
  },
});
