import { StyleSheet, View } from "react-native";
import { IconButton, Text } from "react-native-paper";
import { useAppPreferences } from "../state/appPreferences";
import { getDirectionalTextStyle } from "./DirectionalText";

type AppHeaderProps = {
  title: string;
  onBack?: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
};

export function AppHeader({ title, onBack, rightIcon, onRightPress }: AppHeaderProps) {
  const { colors, isRtl, direction } = useAppPreferences();
  return (
    <View style={styles.row}>
      <View style={[styles.side, styles.sideStart]}>
        {onBack ? <IconButton icon={isRtl ? "arrow-right" : "arrow-left"} size={22} onPress={onBack} iconColor={colors.textPrimary} /> : null}
      </View>
      <View style={styles.center}>
        <Text
          variant="titleLarge"
          style={[
            styles.title,
            { color: colors.textPrimary, letterSpacing: direction === "rtl" ? 0 : undefined },
            getDirectionalTextStyle(direction),
          ]}
        >
          {title}
        </Text>
      </View>
      <View style={[styles.side, styles.sideEnd]}>{rightIcon ? <IconButton icon={rightIcon} size={20} onPress={onRightPress} iconColor={colors.textPrimary} /> : null}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 0,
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
    minHeight: 44,
  },
  title: {
    fontSize: 25,
    fontWeight: "500",
    lineHeight: 36,
  },
});
