import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Button } from "react-native-paper";
import { useAppPreferences } from "../state/appPreferences";
import { dateToHhmm, hhmmToLocalDate } from "../utils/timeHHmm";

type TimePickerFieldProps = {
  /** When omitted, only the tappable time row is shown (e.g. list rows). */
  label?: string;
  value: string;
  onChange: (hhmm: string) => void;
};

export function TimePickerField({ label, value, onChange }: TimePickerFieldProps) {
  const { colors, language, themeMode, t } = useAppPreferences();
  const scrim = themeMode === "dark" ? "rgba(0,0,0,0.55)" : "rgba(15,23,42,0.45)";
  const rtl = language === "ar";
  const [iosOpen, setIosOpen] = useState(false);
  const [iosDraft, setIosDraft] = useState(() => hhmmToLocalDate(value));

  const displayDate = hhmmToLocalDate(value);
  const displayLocale = language === "ar" ? "ar" : "en-US";
  const timeLabel = displayDate.toLocaleTimeString(displayLocale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const applyDate = useCallback(
    (d: Date) => {
      onChange(dateToHhmm(d));
    },
    [onChange]
  );

  const openPicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: displayDate,
        onChange: (event, selected) => {
          if (event.type === "set" && selected) {
            applyDate(selected);
          }
        },
        mode: "time",
        is24Hour: false,
      });
      return;
    }
    setIosDraft(displayDate);
    setIosOpen(true);
  };

  const closeIos = () => setIosOpen(false);

  const a11yLabel = label ? `${label}: ${timeLabel}` : timeLabel;

  return (
    <>
      {label ? (
        <Text style={[styles.staticLabel, { color: colors.textPrimary }, rtl && styles.staticLabelRtl]}>{label}</Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        onPress={openPicker}
        style={({ pressed }) => [
          styles.field,
          {
            borderColor: colors.outline,
            backgroundColor: colors.surfaceAlt,
            opacity: pressed ? 0.92 : 1,
          },
          rtl && styles.fieldRtl,
        ]}
      >
        <MaterialCommunityIcons name="clock-outline" size={22} color={colors.primary} />
        <Text style={[styles.timeText, { color: colors.textPrimary }]}>{timeLabel}</Text>
        <MaterialCommunityIcons
          name={rtl ? "chevron-left" : "chevron-right"}
          size={22}
          color={colors.textSecondary}
        />
      </Pressable>

      {Platform.OS === "ios" && (
        <Modal visible={iosOpen} animationType="slide" transparent onRequestClose={closeIos}>
          <View style={styles.modalRoot}>
            <Pressable style={[styles.backdrop, { backgroundColor: scrim }]} onPress={closeIos} />
            <View style={[styles.sheet, { backgroundColor: colors.surface, borderTopColor: colors.outline }]}>
              <View style={[styles.sheetHeader, rtl && styles.sheetHeaderRtl]}>
                <Button mode="text" onPress={closeIos} textColor={colors.textSecondary}>
                  {t("common.cancel")}
                </Button>
                <Button
                  mode="text"
                  onPress={() => {
                    applyDate(iosDraft);
                    closeIos();
                  }}
                  textColor={colors.primary}
                  labelStyle={styles.doneLabel}
                >
                  {t("common.done")}
                </Button>
              </View>
              <DateTimePicker
                value={iosDraft}
                mode="time"
                display="spinner"
                is24Hour={false}
                minuteInterval={1}
                onChange={(_, d) => {
                  if (d) {
                    setIosDraft(d);
                  }
                }}
                themeVariant={themeMode === "dark" ? "dark" : "light"}
                locale={displayLocale}
              />
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  staticLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
    letterSpacing: 0.4,
  },
  staticLabelRtl: {
    textAlign: "right",
    alignSelf: "stretch",
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  fieldRtl: {
    flexDirection: "row-reverse",
  },
  timeText: {
    flex: 1,
    fontSize: 17,
    fontWeight: "600",
  },
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderTopWidth: StyleSheet.hairlineWidth,
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 28,
    overflow: "hidden",
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  sheetHeaderRtl: {
    flexDirection: "row-reverse",
  },
  doneLabel: {
    fontWeight: "700",
  },
});
