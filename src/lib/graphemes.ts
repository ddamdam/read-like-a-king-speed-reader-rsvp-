/** Normalizacja NFC — łączy np. Z + ˇ w jeden znak Ź (ważne dla PDF/EPUB). */
export function normalizeText(text: string): string {
  return text.normalize("NFC");
}

type GraphemeSlot = { segment: string; index: number };

function getGraphemeSlots(text: string): GraphemeSlot[] {
  const normalized = normalizeText(text);
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("pl", { granularity: "grapheme" });
    return Array.from(segmenter.segment(normalized), (part) => ({
      segment: part.segment,
      index: part.index,
    }));
  }
  return [...normalized].map((segment, index) => ({ segment, index }));
}

function getOrpRank(letterCount: number): number {
  if (letterCount <= 1) return 0;
  if (letterCount <= 5) return 1;
  if (letterCount <= 9) return 2;
  if (letterCount <= 13) return 3;
  return 4;
}

/** Dzieli słowo na części w punkcie ORP (pełne grafemy: ć, ź, ł, ó…). */
export function splitWordAtOrp(word: string): {
  before: string;
  pivot: string;
  after: string;
} {
  const normalized = normalizeText(word);
  if (!normalized) {
    return { before: "", pivot: "—", after: "" };
  }

  const slots = getGraphemeSlots(normalized);
  const letters = slots.filter((s) => /[\p{L}\p{N}]/u.test(s.segment));
  const count = letters.length > 0 ? letters.length : slots.length;
  const rank = getOrpRank(count);

  const target =
    letters.length > 0
      ? letters[Math.min(rank, letters.length - 1)]!
      : slots[Math.min(rank, slots.length - 1)]!;

  const pivotStart = target.index;
  const pivotEnd = pivotStart + target.segment.length;

  return {
    before: normalized.slice(0, pivotStart),
    pivot: target.segment,
    after: normalized.slice(pivotEnd),
  };
}
