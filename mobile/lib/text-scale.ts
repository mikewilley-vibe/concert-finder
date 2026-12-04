/**
 * Body copy scales with the system text size with no cap.
 * Tab labels and the navigation title sit in fixed chrome, so they scale
 * only up to a point and then wrap.
 */
export function fontScaleCap(role: "body" | "tab" | "nav"): number | undefined {
  if (role === "tab") {
    return 1.3;
  }
  if (role === "nav") {
    return 1.5;
  }
  return undefined;
}

export function tabBarContentHeight(fontScale: number) {
  const cap = fontScaleCap("tab") ?? 1;
  const scale = Math.min(Math.max(fontScale, 1), cap);
  return Math.round(50 * scale);
}
