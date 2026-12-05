/**
 * iOS Large is 1. Body copy keeps scaling with no cap.
 * Layouts switch to a stacked arrangement once text reaches
 * xxxLarge / the first accessibility sizes (~1.3 and up, through AX5 ~3.1).
 * Dialogs and the navigation title sit in a tighter frame, so they scale
 * only up to a point and then wrap.
 */
export const LARGE_TEXT_SCALE = 1.3;

export function isLargeText(fontScale: number) {
  return fontScale >= LARGE_TEXT_SCALE;
}

export function fontScaleCap(role: "body" | "tab" | "nav" | "dialog"): number | undefined {
  if (role === "dialog") {
    return 1.8;
  }
  if (role === "nav") {
    return 1.5;
  }
  if (role === "tab") {
    return 1.4;
  }
  return undefined;
}

export function tabBarContentHeight(fontScale: number) {
  const scale = Math.max(fontScale, 1);
  if (scale === 1) {
    return 50;
  }
  const labelScale = Math.min(scale, fontScaleCap("tab") ?? scale);
  const iconScale = Math.min(scale, 1.8);
  return Math.round(8 + 26 * iconScale + 14 * labelScale * 2);
}

export function iconSizeForFontScale(fontScale: number, base = 26) {
  const scale = Math.min(Math.max(fontScale, 1), 1.8);
  return Math.round(base * scale);
}
