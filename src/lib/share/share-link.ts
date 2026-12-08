"use client";

/**
 * Opens the native share sheet when there is one, otherwise copies the link.
 * Returns how it was shared, or null if the person dismissed the sheet and
 * the copy failed too.
 */
export async function shareLink(path: string, title: string): Promise<"native" | "copy" | null> {
  const url = new URL(path, window.location.origin).toString();
  if ("share" in navigator) {
    try {
      await navigator.share({ title, url });
      return "native";
    } catch {
      // Dismissed share sheet: fall through to copying.
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copy";
  } catch {
    return null;
  }
}
