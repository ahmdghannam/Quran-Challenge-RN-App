import { Text as NativeText, type TextProps, type TextStyle } from "react-native";
import { useAppPreferences } from "../state/appPreferences";

export function getDirectionalTextStyle(direction: "ltr" | "rtl"): TextStyle {
  return {
    writingDirection: direction,
    textAlign: direction === "rtl" ? "right" : "left",
  };
}

export function DirectionalText({ style, ...props }: TextProps) {
  const { direction } = useAppPreferences();
  return <NativeText {...props} style={[getDirectionalTextStyle(direction), style]} />;
}
