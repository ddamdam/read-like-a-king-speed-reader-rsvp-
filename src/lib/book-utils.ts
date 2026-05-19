import type { Chapter, ParsedBook } from "@/types/book";

export function getChapterAtIndex(
  book: ParsedBook,
  wordIndex: number,
): Chapter {
  const chapters = book.chapters;
  for (let i = chapters.length - 1; i >= 0; i--) {
    if (wordIndex >= chapters[i].startIndex) {
      return chapters[i];
    }
  }
  return chapters[0];
}

export function getPageAtIndex(book: ParsedBook, wordIndex: number): number | undefined {
  if (book.pageBoundaries.length === 0) return undefined;
  let page = book.pageBoundaries[0].page;
  for (const boundary of book.pageBoundaries) {
    if (wordIndex >= boundary.wordIndex) {
      page = boundary.page;
    } else {
      break;
    }
  }
  return page;
}

export function getPercentComplete(book: ParsedBook, wordIndex: number): number {
  if (book.words.length === 0) return 0;
  return Math.min(100, Math.round((wordIndex / book.words.length) * 100));
}

/** Słowa od bieżącej pozycji do końca (włącznie z aktualnym). */
export function getWordsRemaining(
  book: ParsedBook,
  wordIndex: number,
  isFinished = false,
): number {
  if (isFinished || book.words.length === 0) return 0;
  return Math.max(0, book.words.length - wordIndex);
}

/** Szacowany czas do końca przy stałym WPM. */
export function formatTimeRemaining(wordsLeft: number, wpm: number): string {
  if (wordsLeft <= 0) return "0 min";
  if (wpm <= 0) return "—";

  const totalSeconds = Math.ceil((wordsLeft / wpm) * 60);

  if (totalSeconds < 60) {
    return `${totalSeconds} s`;
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours} h ${minutes} min` : `${hours} h`;
  }

  if (minutes > 0 && seconds > 0 && minutes < 10) {
    return `${minutes} min ${seconds} s`;
  }

  return minutes > 0 ? `${minutes} min` : `${seconds} s`;
}

export { splitWordAtOrp } from "@/lib/graphemes";
