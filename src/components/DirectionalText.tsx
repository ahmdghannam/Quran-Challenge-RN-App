import { StyleSheet, Text as NativeText, type TextProps, type TextStyle } from "react-native";
import { useAppPreferences } from "../state/appPreferences";

export function getDirectionalTextStyle(direction: "ltr" | "rtl"): TextStyle {
  return {
    direction,
    writingDirection: direction,
    textAlign: "start",
  };
}

export function DirectionalText({ style, ...props }: TextProps) {
  const { direction } = useAppPreferences();
  const resolvedStyle = StyleSheet.flatten(style);
  const requestedWritingDirection = resolvedStyle?.writingDirection;
  const writingDirection =
    requestedWritingDirection === "ltr" || requestedWritingDirection === "rtl" ? requestedWritingDirection : direction;
  const alignSelf = resolvedStyle?.alignSelf ?? "stretch";
  const requestedAlignment = resolvedStyle?.textAlign;
  const textAlign =
    requestedAlignment === "center" || requestedAlignment === "justify"
      ? requestedAlignment
      : "start";

  return (
    <NativeText
      {...props}
      style={[
        style,
        {
          alignSelf,
          direction: writingDirection,
          writingDirection,
          textAlign,
        },
      ]}
    />
  );
}
