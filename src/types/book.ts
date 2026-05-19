export type BookFormat = "pdf" | "epub" | "mobi";

/** Pozycja słowa na stronie PDF (współrzędne przy skali 1). */
export type WordBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Chapter = {
  id: string;
  title: string;
  words: string[];
  startIndex: number;
  page?: number;
};

export type ParsedBook = {
  id: string;
  title: string;
  format: BookFormat;
  fileName: string;
  chapters: Chapter[];
  words: string[];
  totalPages?: number;
  pageBoundaries: { page: number; wordIndex: number }[];
  /** Równolegle do `words` — tylko dla PDF. */
  wordBoxes?: WordBox[];
};

export type ReadingProgress = {
  bookId: string;
  fileName: string;
  title: string;
  format: BookFormat;
  wordIndex: number;
  chapterId: string;
  chapterTitle: string;
  page?: number;
  wpm: number;
  lastReadAt: string;
  percentComplete: number;
};
