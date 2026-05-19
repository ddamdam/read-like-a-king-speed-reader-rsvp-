import type { ParsedBook } from "@/types/book";
import { parseEpub } from "./epub";
import { parseMobi } from "./mobi";
import { parsePdf } from "./pdf";

export type ParseResult = { book: ParsedBook } | { error: string };

export async function parseBookFile(file: File): Promise<ParseResult> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

  try {
    if (ext === "pdf") {
      return { book: await parsePdf(file) };
    }
    if (ext === "epub") {
      return { book: await parseEpub(file) };
    }
    if (ext === "mobi" || ext === "azw" || ext === "azw3") {
      return { book: await parseMobi(file) };
    }
    return {
      error: "Nieobsługiwany format. Wybierz PDF, EPUB lub MOBI.",
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Nieznany błąd parsowania pliku.";
    return { error: message };
  }
}
