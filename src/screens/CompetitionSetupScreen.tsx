import { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { ComponentProps } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { TextInput, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { DirectionalText as Text } from "../components/DirectionalText";
import { RootStackParamList } from "../navigation/types";
import { useAppPreferences } from "../state/appPreferences";
import {
  COMPETITION_DEFAULT_DURATION_SEC,
  COMPETITION_DEFAULT_MEMBERS_COUNT,
  COMPETITION_DEFAULT_QUESTION_COUNT,
  COMPETITION_DEFAULT_TEAMS_COUNT,
  COMPETITION_MEMBERS_MAX,
  COMPETITION_MEMBERS_MIN,
  COMPETITION_TEAMS_MAX,
  COMPETITION_TEAMS_MIN,
  type CompetitionConfig,
  type CompetitionMode,
  type CompetitionQuestionType,
} from "../types/competition";
import { assignDistinctColors } from "../utils/distinctColors";

type Props = NativeStackScreenProps<RootStackParamList, "CompetitionSetup">;

function newParticipantId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CompetitionSetupScreen({ navigation }: Props) {
  const { colors, isRtl, t } = useAppPreferences();
  const paperTheme = useTheme();
  const inputTheme = {
    ...paperTheme,
    colors: { ...paperTheme.colors, surface: colors.surfaceAlt },
  };

  const [mode, setMode] = useState<CompetitionMode>("teams");
  const [teamNames, setTeamNames] = useState<string[]>(() =>
    Array.from({ length: COMPETITION_DEFAULT_TEAMS_COUNT }, (_, i) =>
      t("competition.defaultTeamName").replace("{n}", String(i + 1))
    )
  );
  const [memberCount, setMemberCount] = useState(COMPETITION_DEFAULT_MEMBERS_COUNT);
  const [memberNames, setMemberNames] = useState<string[]>(() =>
    Array.from({ length: COMPETITION_DEFAULT_MEMBERS_COUNT }, (_, i) =>
      t("competition.defaultPlayer").replace("{n}", String(i + 1))
    )
  );
  const [questionCountRaw, setQuestionCountRaw] = useState(String(COMPETITION_DEFAULT_QUESTION_COUNT));
  const [durationRaw, setDurationRaw] = useState(String(COMPETITION_DEFAULT_DURATION_SEC));
  const [questionKinds, setQuestionKinds] = useState<CompetitionQuestionType[]>(["guessSurah"]);

  const toggleQuestionKind = (kind: CompetitionQuestionType) => {
    setQuestionKinds((prev) => {
      const has = prev.includes(kind);
      if (has && prev.length === 1) {
        return prev;
      }
      if (has) {
        return prev.filter((k) => k !== kind);
      }
      return [...prev, kind];
    });
  };

  const participantCount = mode === "teams" ? teamNames.length : memberCount;

  const applyMode = useCallback(
    (next: CompetitionMode) => {
      setMode(next);
      if (next === "teams") {
        setTeamNames(
          Array.from({ length: COMPETITION_DEFAULT_TEAMS_COUNT }, (_, i) =>
            t("competition.defaultTeamName").replace("{n}", String(i + 1))
          )
        );
      } else {
        const n = memberCount;
        setMemberNames(Array.from({ length: n }, (_, i) => t("competition.defaultPlayer").replace("{n}", String(i + 1))));
      }
    },
    [memberCount, t]
  );

  const bumpTeams = (delta: number) => {
    setTeamNames((names) => {
      const nextLen = Math.min(COMPETITION_TEAMS_MAX, Math.max(COMPETITION_TEAMS_MIN, names.length + delta));
      if (nextLen > names.length) {
        const added = Array.from({ length: nextLen - names.length }, (_, i) =>
          t("competition.defaultTeamName").replace("{n}", String(names.length + i + 1))
        );
        return [...names, ...added];
      }
      if (nextLen < names.length) {
        return names.slice(0, nextLen);
      }
      return names;
    });
  };

  const bumpMembers = (delta: number) => {
    setMemberCount((prev) => {
      const next = Math.min(COMPETITION_MEMBERS_MAX, Math.max(COMPETITION_MEMBERS_MIN, prev + delta));
      setMemberNames((names) => {
        if (next > names.length) {
          const added = Array.from({ length: next - names.length }, (_, i) =>
            t("competition.defaultPlayer").replace("{n}", String(names.length + i + 1))
          );
          return [...names, ...added];
        }
        if (next < names.length) {
          return names.slice(0, next);
        }
        return names;
      });
      return next;
    });
  };

  const setTeamNameAt = (index: number, value: string) => {
    setTeamNames((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const setMemberNameAt = (index: number, value: string) => {
    setMemberNames((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  useEffect(() => {
    setQuestionCountRaw((prev) => {
      const digits = prev.replace(/\D/g, "");
      if (digits === "") {
        return prev;
      }
      const n = parseInt(digits, 10);
      if (Number.isNaN(n)) {
        return prev;
      }
      if (n < participantCount) {
        return String(participantCount);
      }
      return prev;
    });
  }, [participantCount]);

  const questionCount = useMemo(() => {
    const n = parseInt(questionCountRaw.replace(/\D/g, ""), 10);
    const fallback = Math.max(COMPETITION_DEFAULT_QUESTION_COUNT, participantCount);
    if (Number.isNaN(n)) {
      return Math.min(50, Math.max(participantCount, fallback));
    }
    return Math.min(50, Math.max(participantCount, n));
  }, [questionCountRaw, participantCount]);

  const durationSec = useMemo(() => {
    const n = parseInt(durationRaw.replace(/\D/g, ""), 10);
    if (Number.isNaN(n)) {
      return COMPETITION_DEFAULT_DURATION_SEC;
    }
    return Math.min(300, Math.max(10, n));
  }, [durationRaw]);

  const start = () => {
    const count = mode === "teams" ? teamNames.length : memberNames.length;
    const colorsAssigned = assignDistinctColors(count);
    let participants: CompetitionConfig["participants"];
    if (mode === "teams") {
      participants = teamNames.map((raw, i) => {
        const name = raw.trim() || t("competition.defaultTeamName").replace("{n}", String(i + 1));
        const color = colorsAssigned[i] ?? "#1565C0";
        return { id: newParticipantId(), name, color };
      });
    } else {
      participants = memberNames.map((raw, i) => {
        const name = raw.trim() || t("competition.defaultPlayer").replace("{n}", String(i + 1));
        const color = colorsAssigned[i] ?? "#1565C0";
        return { id: newParticipantId(), name, color };
      });
    }

    const config: CompetitionConfig = {
      mode,
      participants,
      questionCount,
      questionDurationSec: durationSec,
      questionKinds,
    };
    navigation.navigate("CompetitionPlay", { config });
  };

  const questionPlaceholder = String(Math.max(COMPETITION_DEFAULT_QUESTION_COUNT, participantCount));

  return (
    <Screen
      title={t("competition.setupTitle")}
      onBack={() => navigation.goBack()}
      keyboardAvoiding
      scrollResetKey={mode}
    >
      <Text style={[styles.intro, { color: colors.textSecondary }, isRtl && styles.rtlText]}>
        {t("competition.setupSubtitle")}
      </Text>
      <SectionEyebrow marginBottom={10}>{t("competition.eyebrowMode")}</SectionEyebrow>
      <View style={[styles.modeRow, { direction: isRtl ? "rtl" : "ltr" }]}>
        <ModeChip
          active={mode === "teams"}
          label={t("competition.modeTeams")}
          icon="account-group-outline"
          onPress={() => applyMode("teams")}
          colors={colors}
        />
        <ModeChip
          active={mode === "members"}
          label={t("competition.modeMembers")}
          icon="account-multiple-outline"
          onPress={() => applyMode("members")}
          colors={colors}
        />
      </View>
      <Text style={[styles.modeHint, { color: colors.textSecondary }]}>{t("competition.modeHint")}</Text>

      <SectionEyebrow marginBottom={10}>{t("competition.eyebrowNames")}</SectionEyebrow>
      <AnimatedCard delay={50}>
        {mode === "teams" ? (
          <>
            <View style={[styles.membersToolbar, { direction: isRtl ? "rtl" : "ltr" }]}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginBottom: 0, flex: 1 }]}>
                {t("competition.teamsCountLabel").replace("{n}", String(teamNames.length))}
              </Text>
              <View style={styles.stepper}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("competition.removeTeamA11y")}
                  onPress={() => bumpTeams(-1)}
                  disabled={teamNames.length <= COMPETITION_TEAMS_MIN}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      borderColor: colors.outline,
                      backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                      opacity: teamNames.length <= COMPETITION_TEAMS_MIN ? 0.4 : 1,
                    },
                  ]}
                >
                  <MaterialCommunityIcons name="minus" size={22} color={colors.textPrimary} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("competition.addTeamA11y")}
                  onPress={() => bumpTeams(1)}
                  disabled={teamNames.length >= COMPETITION_TEAMS_MAX}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      borderColor: colors.outline,
                      backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                      opacity: teamNames.length >= COMPETITION_TEAMS_MAX ? 0.4 : 1,
                    },
                  ]}
                >
                  <MaterialCommunityIcons name="plus" size={22} color={colors.textPrimary} />
                </Pressable>
              </View>
            </View>
            {teamNames.map((name, i) => {
              const label = `${t("competition.teamNameLabel")} ${String(i + 1)}`;
              return (
                <View key={i} style={styles.memberField}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
                  <TextInput
                    accessibilityLabel={label}
                    mode="outlined"
                    value={name}
                    onChangeText={(v) => setTeamNameAt(i, v)}
                    textColor={colors.textPrimary}
                    theme={inputTheme}
                    style={styles.input}
                    contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
                  />
                </View>
              );
            })}
          </>
        ) : (
          <>
            <View style={[styles.membersToolbar, { direction: isRtl ? "rtl" : "ltr" }]}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginBottom: 0, flex: 1 }]}>
                {t("competition.membersCountLabel").replace("{n}", String(memberCount))}
              </Text>
              <View style={styles.stepper}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("competition.removeMemberA11y")}
                  onPress={() => bumpMembers(-1)}
                  disabled={memberCount <= COMPETITION_MEMBERS_MIN}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      borderColor: colors.outline,
                      backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                      opacity: memberCount <= COMPETITION_MEMBERS_MIN ? 0.4 : 1,
                    },
                  ]}
                >
                  <MaterialCommunityIcons name="minus" size={22} color={colors.textPrimary} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("competition.addMemberA11y")}
                  onPress={() => bumpMembers(1)}
                  disabled={memberCount >= COMPETITION_MEMBERS_MAX}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      borderColor: colors.outline,
                      backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                      opacity: memberCount >= COMPETITION_MEMBERS_MAX ? 0.4 : 1,
                    },
                  ]}
                >
                  <MaterialCommunityIcons name="plus" size={22} color={colors.textPrimary} />
                </Pressable>
              </View>
            </View>
            {memberNames.map((name, i) => {
              const label = t("competition.playerNameLabel").replace("{n}", String(i + 1));
              return (
                <View key={i} style={styles.memberField}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
                  <TextInput
                    accessibilityLabel={label}
                    mode="outlined"
                    value={name}
                    onChangeText={(v) => setMemberNameAt(i, v)}
                    textColor={colors.textPrimary}
                    theme={inputTheme}
                    style={styles.input}
                    contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
                  />
                </View>
              );
            })}
          </>
        )}
        <Text style={[styles.colorsNote, { color: colors.textSecondary }]}>{t("competition.colorsNote")}</Text>
      </AnimatedCard>

      <SectionEyebrow marginBottom={10}>{t("competition.eyebrowRules")}</SectionEyebrow>
      <AnimatedCard delay={70}>
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{t("competition.questionCountLabel")}</Text>
        <Text style={[styles.minHint, { color: colors.textSecondary }]}>
          {t("competition.questionMinHint").replace("{n}", String(participantCount))}
        </Text>
        <TextInput
          mode="outlined"
          keyboardType="number-pad"
          accessibilityLabel={t("competition.questionCountLabel")}
          value={questionCountRaw}
          onChangeText={setQuestionCountRaw}
          textColor={colors.textPrimary}
          theme={inputTheme}
          style={styles.input}
          contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
          placeholder={questionPlaceholder}
        />
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{t("competition.durationLabel")}</Text>
        <TextInput
          mode="outlined"
          keyboardType="number-pad"
          accessibilityLabel={t("competition.durationLabel")}
          value={durationRaw}
          onChangeText={setDurationRaw}
          textColor={colors.textPrimary}
          theme={inputTheme}
          style={styles.input}
          contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
          placeholder={String(COMPETITION_DEFAULT_DURATION_SEC)}
        />
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{t("competition.questionTypeLabel")}</Text>
        <Text style={[styles.minHint, { color: colors.textSecondary }]}>{t("competition.questionTypesHint")}</Text>
        <View style={[styles.modeRow, { direction: isRtl ? "rtl" : "ltr" }]}>
          <ModeChip
            active={questionKinds.includes("guessSurah")}
            label={t("competition.typeGuessSurah")}
            icon="book-search-outline"
            onPress={() => toggleQuestionKind("guessSurah")}
            colors={colors}
          />
          <ModeChip
            active={questionKinds.includes("missingWord")}
            label={t("competition.typeMissingWord")}
            icon="alphabetical-variant"
            onPress={() => toggleQuestionKind("missingWord")}
            colors={colors}
          />
        </View>
      </AnimatedCard>

      <PrimaryButton label={t("competition.start")} onPress={start} />
    </Screen>
  );
}

function ModeChip({
  active,
  label,
  icon,
  onPress,
  colors,
}: {
  active: boolean;
  label: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  onPress: () => void;
  colors: ReturnType<typeof useAppPreferences>["colors"];
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.modeChip,
        {
          borderColor: active ? colors.primary : colors.outline,
          backgroundColor: active ? (pressed ? colors.primaryPressed : colors.primary) : pressed ? colors.surfaceAlt : colors.surface,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={18} color={active ? colors.onPrimary : colors.textSecondary} />
      <Text style={[styles.modeChipLabel, { color: active ? colors.onPrimary : colors.textPrimary }]} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 20,
  },
  rtlText: {
    writingDirection: "rtl",
    textAlign: "right",
  },
  modeRow: {
    flexDirection: "row",
    gap: 8,
  },
  modeHint: {
    marginTop: 10,
    marginBottom: 16,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "400",
  },
  modeChip: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  modeChipLabel: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  },
  fieldLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    marginBottom: 6,
    marginTop: 4,
  },
  minHint: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "400",
    marginBottom: 8,
    marginTop: -2,
  },
  input: {
    marginBottom: 8,
  },
  inputContent: {
    textAlign: "left",
    writingDirection: "ltr",
  },
  inputContentRtl: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  membersToolbar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 12,
  },
  stepper: {
    flexDirection: "row",
    gap: 8,
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  memberField: {
    marginBottom: 4,
  },
  colorsNote: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "400",
  },
});
