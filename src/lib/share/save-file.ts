"use client";

/**
 * Downloads a file and resolves once it has been handed to the browser, so
 * the caller can show progress. A plain `<a download>` gives no signal while
 * the server is still generating the file. Throws if the request fails.
 */
export async function saveFile(path: string, filename: string): Promise<void> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Download failed with ${response.status}`);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  // Safari reads the blob after the click returns, so release it later.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
