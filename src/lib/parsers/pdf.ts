import type { ParsedBook } from "@/types/book";
import { extractPageWordsAndBoxes } from "@/lib/pdf-word-boxes";
import { hashFileId } from "@/lib/tokenize";

export async function parsePdf(file: File): Promise<ParsedBook> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;

  const chapters: ParsedBook["chapters"] = [];
  const words: string[] = [];
  const wordBoxes: NonNullable<ParsedBook["wordBoxes"]> = [];
  const pageBoundaries: ParsedBook["pageBoundaries"] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const { words: pageWords, boxes: pageBoxes } =
      await extractPageWordsAndBoxes(page);

    pageBoundaries.push({ page: pageNum, wordIndex: words.length });
    chapters.push({
      id: `page-${pageNum}`,
      title: `Strona ${pageNum}`,
      words: pageWords,
      startIndex: words.length,
      page: pageNum,
    });
    words.push(...pageWords);
    wordBoxes.push(...pageBoxes);
  }

  const metadata = await pdf.getMetadata().catch(() => null);
  const title =
    (metadata?.info as { Title?: string } | undefined)?.Title?.trim() ||
    file.name.replace(/\.pdf$/i, "");

  return {
    id: hashFileId(file),
    title,
    format: "pdf",
    fileName: file.name,
    chapters,
    words,
    wordBoxes,
    totalPages: pdf.numPages,
    pageBoundaries,
  };
}
