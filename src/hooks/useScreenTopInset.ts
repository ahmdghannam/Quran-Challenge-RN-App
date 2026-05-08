import { useSafeAreaInsets } from "react-native-safe-area-context";
import { layout } from "../theme/layout";

/** System top inset + global visual buffer; use for root content offset under edge-to-edge. */
export function useScreenTopInset() {
  const insets = useSafeAreaInsets();
  return insets.top + layout.contentTopVisualBuffer;
}
