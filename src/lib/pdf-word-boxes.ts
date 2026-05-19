import { normalizeText } from "@/lib/graphemes";
import type { WordBox } from "@/types/book";

type TextItem = {
  str: string;
  transform: number[];
  width: number;
  height?: number;
};

type ViewportLike = { height: number };

export function textItemToBox(item: TextItem, viewport: ViewportLike): WordBox {
  const [, , , scaleY, x, y] = item.transform;
  const height = item.height ?? Math.abs(scaleY) ?? 12;
  const width = item.width > 0 ? item.width : height * item.str.length * 0.55;
  const canvasY = viewport.height - y - height;

  return { x, y: canvasY, width, height };
}

export function splitItemIntoWordBoxes(
  str: string,
  itemBox: WordBox,
): { word: string; box: WordBox }[] {
  const normalized = normalizeText(str);
  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  if (tokens.length === 1) {
    return [{ word: tokens[0], box: itemBox }];
  }

  const result: { word: string; box: WordBox }[] = [];
  let searchFrom = 0;

  for (const token of tokens) {
    const idx = normalized.indexOf(token, searchFrom);
    const startRatio = idx / normalized.length;
    const widthRatio = token.length / normalized.length;
    result.push({
      word: token,
      box: {
        x: itemBox.x + itemBox.width * startRatio,
        y: itemBox.y,
        width: Math.max(itemBox.width * widthRatio, 2),
        height: itemBox.height,
      },
    });
    searchFrom = idx + token.length;
  }

  return result;
}

export async function extractPageWordsAndBoxes(
  page: {
    getTextContent: () => Promise<{ items: unknown[] }>;
    getViewport: (p: { scale: number }) => ViewportLike;
  },
): Promise<{ words: string[]; boxes: WordBox[] }> {
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const words: string[] = [];
  const boxes: WordBox[] = [];

  for (const raw of content.items) {
    if (!raw || typeof raw !== "object" || !("str" in raw)) continue;
    const item = raw as TextItem;
    const str = item.str;
    if (!str.trim()) continue;

    const itemBox = textItemToBox(item, viewport);
    const parts = splitItemIntoWordBoxes(str, itemBox);
    for (const part of parts) {
      words.push(part.word);
      boxes.push(part.box);
    }
  }

  return { words, boxes };
}
