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
  const { colors } = useAppPreferences();
  return (
    <View style={[styles.container, { borderColor: colors.outline, backgroundColor: colors.surface }]}>
      <View style={styles.leftArea}>
        {onBack ? <IconButton icon="arrow-left" size={22} onPress={onBack} iconColor={colors.textPrimary} /> : null}
      </View>
      <View style={styles.centerArea}>
        <Text variant="titleLarge" style={[styles.title, { color: colors.textPrimary }]}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySmall" style={[styles.subtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.rightArea}>
        {rightIcon ? <IconButton icon={rightIcon} size={20} onPress={onRightPress} iconColor={colors.textPrimary} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 6,
    paddingVertical: 10,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
  },
  leftArea: {
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  centerArea: {
    flex: 1,
  },
  rightArea: {
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontWeight: "700",
  },
  subtitle: {},
});
