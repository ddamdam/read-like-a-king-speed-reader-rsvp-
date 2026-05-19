import type { ParsedBook } from "@/types/book";
import { hashFileId, htmlToPlainText, tokenizeText } from "@/lib/tokenize";

type SpineItem = { href: string; index: number };

export async function parseEpub(file: File): Promise<ParsedBook> {
  const ePub = (await import("epubjs")).default;
  const buffer = await file.arrayBuffer();
  const book = ePub(buffer as ArrayBuffer);
  await book.ready;

  const title =
    book.packaging?.metadata?.title?.trim() ||
    file.name.replace(/\.epub$/i, "");

  const chapters: ParsedBook["chapters"] = [];
  const words: string[] = [];
  const pageBoundaries: ParsedBook["pageBoundaries"] = [];

  const toc = book.navigation?.toc ?? [];
  const tocByHref = new Map<string, string>();
  const flattenToc = (
    items: { href?: string; label?: string; subitems?: unknown[] }[],
  ) => {
    for (const item of items) {
      if (item.href && item.label) {
        tocByHref.set(item.href.split("#")[0], item.label);
      }
      if (item.subitems?.length) {
        flattenToc(
          item.subitems as {
            href?: string;
            label?: string;
            subitems?: unknown[];
          }[],
        );
      }
    }
  };
  flattenToc(toc);

  const spineItems = (book.spine as { spineItems?: SpineItem[] }).spineItems ?? [];

  for (let i = 0; i < spineItems.length; i++) {
    const item = spineItems[i];
    const section = book.section(item.href);
    if (!section) continue;

    await section.load(book.load.bind(book));
    const html =
      section.document?.documentElement?.innerHTML ??
      section.document?.body?.innerHTML ??
      "";
    const plain = htmlToPlainText(html);
    const chapterWords = tokenizeText(plain);
    if (chapterWords.length === 0) continue;

    const hrefKey = item.href.split("#")[0];
    const chapterTitle =
      tocByHref.get(hrefKey) ?? tocByHref.get(item.href) ?? `Rozdział ${i + 1}`;

    chapters.push({
      id: item.href,
      title: chapterTitle,
      words: chapterWords,
      startIndex: words.length,
    });
    words.push(...chapterWords);
  }

  if (chapters.length === 0) {
    throw new Error("Nie udało się wyodrębnić tekstu z pliku EPUB.");
  }

  return {
    id: hashFileId(file),
    title,
    format: "epub",
    fileName: file.name,
    chapters,
    words,
    pageBoundaries,
  };
}
