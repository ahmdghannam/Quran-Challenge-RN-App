import { StyleSheet, View } from "react-native";
import { IconButton, Text } from "react-native-paper";
import { colors } from "../theme/colors";

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
};

export function AppHeader({ title, subtitle, onBack, rightIcon, onRightPress }: AppHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.leftArea}>
        {onBack ? <IconButton icon="arrow-left" size={22} onPress={onBack} iconColor={colors.textPrimary} /> : null}
      </View>
      <View style={styles.centerArea}>
        <Text variant="titleLarge" style={styles.title}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySmall" style={styles.subtitle}>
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
    paddingHorizontal: 8,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 62,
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
    color: colors.textPrimary,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.textSecondary,
  },
});
