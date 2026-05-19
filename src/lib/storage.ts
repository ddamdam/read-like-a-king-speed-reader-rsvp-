import type { ReadingProgress } from "@/types/book";

const STORAGE_KEY = "rsvp-reading-progress";
const WPM_KEY = "rsvp-default-wpm";

export function getAllProgress(): ReadingProgress[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ReadingProgress[];
  } catch {
    return [];
  }
}

export function getProgress(bookId: string): ReadingProgress | null {
  return getAllProgress().find((p) => p.bookId === bookId) ?? null;
}

export function saveProgress(progress: ReadingProgress): void {
  if (typeof window === "undefined") return;
  const all = getAllProgress().filter((p) => p.bookId !== progress.bookId);
  all.unshift({ ...progress, lastReadAt: new Date().toISOString() });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all.slice(0, 50)));
}

export function deleteProgress(bookId: string): void {
  if (typeof window === "undefined") return;
  const all = getAllProgress().filter((p) => p.bookId !== bookId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function getDefaultWpm(): number {
  if (typeof window === "undefined") return 300;
  const v = localStorage.getItem(WPM_KEY);
  return v ? Number(v) : 300;
}

export function setDefaultWpm(wpm: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(WPM_KEY, String(wpm));
}
