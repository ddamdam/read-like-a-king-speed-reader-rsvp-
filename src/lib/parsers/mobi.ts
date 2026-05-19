import type { ParsedBook } from "@/types/book";
import { hashFileId, htmlToPlainText, tokenizeText } from "@/lib/tokenize";

export async function parseMobi(file: File): Promise<ParsedBook> {
  const { initMobiFile } = await import("@lingo-reader/mobi-parser");
  const mobi = await initMobiFile(file);

  const metadata = mobi.getMetadata?.() ?? {};
  const title =
    (metadata as { title?: string }).title?.trim() ||
    file.name.replace(/\.(mobi|azw3?)$/i, "");

  const spine = mobi.getSpine();
  const toc = mobi.getToc?.() ?? [];
  const tocById = new Map<string, string>();

  const flattenToc = (
    items: { id?: string; label?: string; children?: unknown[] }[],
  ) => {
    for (const item of items) {
      if (item.id && item.label) tocById.set(item.id, item.label);
      if (item.children?.length) {
        flattenToc(
          item.children as {
            id?: string;
            label?: string;
            children?: unknown[];
          }[],
        );
      }
    }
  };
  flattenToc(toc as { id?: string; label?: string; children?: unknown[] }[]);

  const chapters: ParsedBook["chapters"] = [];
  const words: string[] = [];

  for (let i = 0; i < spine.length; i++) {
    const item = spine[i];
    const loaded = mobi.loadChapter(item.id);
    const html =
      typeof loaded === "string"
        ? loaded
        : ((loaded as { html?: string }).html ?? "");
    const plain = htmlToPlainText(html);
    const chapterWords = tokenizeText(plain);
    if (chapterWords.length === 0) continue;

    chapters.push({
      id: item.id,
      title: tocById.get(item.id) ?? `Rozdział ${i + 1}`,
      words: chapterWords,
      startIndex: words.length,
    });
    words.push(...chapterWords);
  }

  if (chapters.length === 0) {
    throw new Error("Nie udało się wyodrębnić tekstu z pliku MOBI.");
  }

  return {
    id: hashFileId(file),
    title,
    format: "mobi",
    fileName: file.name,
    chapters,
    words,
    pageBoundaries: [],
  };
}
