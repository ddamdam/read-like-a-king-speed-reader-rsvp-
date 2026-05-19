import { normalizeText } from "@/lib/graphemes";

export function tokenizeText(text: string): string[] {
  return normalizeText(text)
    .replace(/\s+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

export function htmlToPlainText(html: string): string {
  if (typeof DOMParser === "undefined") {
    return normalizeText(html.replace(/<[^>]+>/g, " "));
  }
  const doc = new DOMParser().parseFromString(html, "text/html");
  return normalizeText(doc.body.textContent ?? "");
}

export function hashFileId(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}
