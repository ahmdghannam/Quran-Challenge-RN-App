import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAppPreferences } from "../state/appPreferences";

export type AppDialogAction = {
  label: string;
  onPress: () => void;
  /** Primary = filled green CTA; default = text button. */
  variant?: "primary" | "default";
};

type AppDialogProps = {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  message: string;
  actions: AppDialogAction[];
};

export function AppDialog({ visible, onDismiss, title, message, actions }: AppDialogProps) {
  const { colors, language, themeMode } = useAppPreferences();
  const rtl = language === "ar";
  const scrim = themeMode === "dark" ? "rgba(0,0,0,0.55)" : "rgba(15,23,42,0.45)";

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onDismiss}>
      <View style={styles.root} pointerEvents="box-none">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          style={[styles.scrim, { backgroundColor: scrim }]}
          onPress={onDismiss}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.outline,
            },
          ]}
          pointerEvents="auto"
        >
          <Text style={[styles.title, { color: colors.textPrimary }, rtl && styles.titleRtl]} numberOfLines={3}>
            {title}
          </Text>

          <ScrollView
            style={styles.messageScroll}
            contentContainerStyle={styles.messageScrollInner}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={message.length > 80}
            bounces={false}
          >
            <Text style={[styles.message, { color: colors.textSecondary }, rtl && styles.messageRtl]}>{message}</Text>
          </ScrollView>

          <View style={[styles.actions, rtl && styles.actionsRtl]}>
            {actions.map((a, i) => {
              const primary = a.variant === "primary";
              return (
                <Pressable
                  key={`${a.label}-${i}`}
                  accessibilityRole="button"
                  onPress={a.onPress}
                  style={({ pressed }) => [
                    primary ? styles.btnPrimary : styles.btnGhost,
                    primary
                      ? {
                          backgroundColor: pressed ? colors.primaryPressed : colors.primary,
                        }
                      : { opacity: pressed ? 0.72 : 1 },
                  ]}
                >
                  <Text
                    style={[
                      styles.btnLabel,
                      primary ? { color: colors.onPrimary } : { color: colors.primary },
                    ]}
                    numberOfLines={1}
                  >
                    {a.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    width: "100%",
    maxWidth: 340,
    alignSelf: "center",
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    paddingTop: 18,
    paddingHorizontal: 18,
    paddingBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
    marginBottom: 8,
  },
  titleRtl: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  messageScroll: {
    maxHeight: 168,
  },
  messageScrollInner: {
    paddingBottom: 2,
    flexGrow: 0,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
  },
  messageRtl: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
  },
  actionsRtl: {
    flexDirection: "row-reverse",
  },
  btnPrimary: {
    minWidth: 88,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  btnGhost: {
    minWidth: 72,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  btnLabel: {
    fontSize: 15,
    fontWeight: "700",
  },
});
