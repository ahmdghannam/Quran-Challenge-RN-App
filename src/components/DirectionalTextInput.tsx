import type { ComponentProps } from "react";
import { TextInput as PaperTextInput } from "react-native-paper";
import { useAppPreferences } from "../state/appPreferences";

type DirectionalTextInputProps = ComponentProps<typeof PaperTextInput>;

export function DirectionalTextInput(props: DirectionalTextInputProps) {
  const { direction } = useAppPreferences();
  const textAlign = "start";

  return (
    <PaperTextInput
      {...props}
      textAlign={textAlign}
      contentStyle={[
        props.contentStyle,
        {
          direction,
          textAlign,
          writingDirection: direction,
        },
      ]}
    />
  );
}
