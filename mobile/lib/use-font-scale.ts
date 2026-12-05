import { useWindowDimensions } from "react-native";

import { isLargeText } from "@/lib/text-scale";

export function useFontScale() {
  const { fontScale } = useWindowDimensions();
  return { fontScale, isLargeText: isLargeText(fontScale) };
}
