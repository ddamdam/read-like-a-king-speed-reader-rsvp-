"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ParsedBook } from "@/types/book";
import {
  formatTimeRemaining,
  getChapterAtIndex,
  getPageAtIndex,
  getPercentComplete,
  getWordsRemaining,
} from "@/lib/book-utils";
import { getDefaultWpm, saveProgress, setDefaultWpm } from "@/lib/storage";
import { FocusMusic } from "./FocusMusic";
import { PdfPagePreviewModal } from "./PdfPagePreviewModal";
import { IconPage } from "./ReaderIcons";
import { PlaybackControls } from "./PlaybackControls";
import { RSVPWord } from "./RSVPWord";

type Props = {
  book: ParsedBook;
  sourceFile?: File | null;
  initialWordIndex?: number;
  initialWpm?: number;
  onExit: () => void;
};

export function RSVPReader({
  book,
  sourceFile,
  initialWordIndex = 0,
  initialWpm,
  onExit,
}: Props) {
  const [wordIndex, setWordIndex] = useState(initialWordIndex);
  const [wpm, setWpm] = useState(initialWpm ?? getDefaultWpm());
  const [playing, setPlaying] = useState(false);
  const [showPauseInfo, setShowPauseInfo] = useState(true);
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentWord = book.words[wordIndex] ?? "";
  const chapter = getChapterAtIndex(book, wordIndex);
  const page = getPageAtIndex(book, wordIndex);
  const percent = getPercentComplete(book, wordIndex);
  const isFinished = wordIndex >= book.words.length - 1;
  const wordsLeft = getWordsRemaining(book, wordIndex, isFinished);
  const timeLeft = useMemo(
    () => formatTimeRemaining(wordsLeft, wpm),
    [wordsLeft, wpm],
  );

  const persistProgress = useCallback(
    (index: number, speed: number) => {
      const ch = getChapterAtIndex(book, index);
      const pg = getPageAtIndex(book, index);
      saveProgress({
        bookId: book.id,
        fileName: book.fileName,
        title: book.title,
        format: book.format,
        wordIndex: index,
        chapterId: ch.id,
        chapterTitle: ch.title,
        page: pg,
        wpm: speed,
        lastReadAt: new Date().toISOString(),
        percentComplete: getPercentComplete(book, index),
      });
    },
    [book],
  );

  const scheduleSave = useCallback(
    (index: number, speed: number) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(
        () => persistProgress(index, speed),
        400,
      );
    },
    [persistProgress],
  );

  const pause = useCallback(() => {
    setPlaying(false);
    setShowPauseInfo(true);
    persistProgress(wordIndex, wpm);
  }, [wordIndex, wpm, persistProgress]);

  const play = useCallback(() => {
    if (isFinished) return;
    setPlaying(true);
    setShowPauseInfo(false);
  }, [isFinished]);

  const step = useCallback(
    (delta: number) => {
      setWordIndex((i) => {
        const next = Math.max(0, Math.min(book.words.length - 1, i + delta));
        scheduleSave(next, wpm);
        return next;
      });
    },
    [book.words.length, wpm, scheduleSave],
  );

  const jumpToChapter = useCallback(
    (chapterId: string) => {
      const ch = book.chapters.find((c) => c.id === chapterId);
      if (!ch) return;
      setWordIndex(ch.startIndex);
      scheduleSave(ch.startIndex, wpm);
      setShowPauseInfo(true);
      setPlaying(false);
    },
    [book.chapters, wpm, scheduleSave],
  );

  useEffect(() => {
    setDefaultWpm(wpm);
  }, [wpm]);

  useEffect(() => {
    if (!playing || isFinished) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const ms = 60000 / wpm;
    intervalRef.current = setInterval(() => {
      setWordIndex((i) => {
        if (i >= book.words.length - 1) {
          setPlaying(false);
          setShowPauseInfo(true);
          persistProgress(i, wpm);
          return i;
        }
        const next = i + 1;
        scheduleSave(next, wpm);
        return next;
      });
    }, ms);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [
    playing,
    wpm,
    book.words.length,
    isFinished,
    persistProgress,
    scheduleSave,
  ]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (playing) pause();
        else play();
      } else if (e.code === "ArrowLeft") {
        step(-10);
      } else if (e.code === "ArrowRight") {
        step(10);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing, pause, play, step]);

  useEffect(() => {
    const onBeforeUnload = () => persistProgress(wordIndex, wpm);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [wordIndex, wpm, persistProgress]);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-accent opacity-70">Kosiarka Kosiorka</p>
          <p className="truncate text-sm text-zinc-500">{book.fileName}</p>
          <h1 className="truncate text-lg font-semibold">{book.title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-accent-muted px-3 py-1 font-reader text-accent">
            {wpm} WPM
          </span>
          <span className="font-reader text-zinc-400">
            {wordIndex + 1} / {book.words.length.toLocaleString("pl-PL")}
          </span>
          <span className="text-zinc-400">{percent}%</span>
          <span
            className="rounded-full border border-zinc-700 px-3 py-1 font-reader text-zinc-300"
            title="Szacowany czas przy obecnym WPM"
          >
            ~{timeLeft}
          </span>
          <FocusMusic compact />
          {book.format === "pdf" && sourceFile && page != null && (
            <button
              type="button"
              onClick={() => {
                pause();
                setPdfPreviewOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-full border border-zinc-700 px-3 py-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
              title="Podgląd strony PDF"
            >
              <IconPage className="h-4 w-4" />
              <span className="font-reader text-xs">str. {page}</span>
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            pause();
            onExit();
          }}
          className="rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-zinc-800"
        >
          Wyjście
        </button>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        {showPauseInfo && (
          <div className="mb-8 w-full max-w-lg rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 text-center text-sm">
            <p className="font-medium text-accent">Zatrzymano — zapisano postęp</p>
            <p className="mt-2 text-zinc-300">
              {chapter.title}
              {page != null && ` · strona ${page}`}
            </p>
            <p className="mt-1 text-zinc-500">
              Słowo {wordIndex + 1} z {book.words.length.toLocaleString("pl-PL")}
              {!isFinished && ` · ~${timeLeft} do końca`}
            </p>
          </div>
        )}

        <RSVPWord word={currentWord || "—"} />

        <p className="mt-4 font-reader text-sm text-zinc-500">
          Słowo {wordIndex + 1} z {book.words.length.toLocaleString("pl-PL")} · {percent}%
          {!isFinished && (
            <>
              {" "}
              · zostało ~{timeLeft} ({wordsLeft.toLocaleString("pl-PL")} słów)
            </>
          )}
        </p>

        <div className="mt-4 h-2 w-full max-w-md overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full bg-accent transition-all duration-150"
            style={{ width: `${percent}%` }}
          />
        </div>
      </main>

      <footer className="border-t border-zinc-800 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="flex justify-between text-sm text-zinc-400">
              <span>Prędkość czytania</span>
              <span className="font-reader text-accent">{wpm} WPM</span>
            </span>
            <input
              type="range"
              min={100}
              max={900}
              step={25}
              value={wpm}
              onChange={(e) => setWpm(Number(e.target.value))}
              className="accent-theme w-full"
            />
            {!isFinished && (
              <p className="text-xs text-zinc-600">
                Przy {wpm} WPM: ~{timeLeft} do końca (
                {wordsLeft.toLocaleString("pl-PL")} słów)
              </p>
            )}
          </label>

          <label className="flex flex-col gap-1 text-sm text-zinc-400">
            Rozdział
            <select
              value={chapter.id}
              onChange={(e) => jumpToChapter(e.target.value)}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100"
            >
              {book.chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.title}
                  {ch.page != null ? ` (str. ${ch.page})` : ""}
                </option>
              ))}
            </select>
          </label>

          <PlaybackControls
            playing={playing}
            isFinished={isFinished}
            onPlay={play}
            onPause={pause}
            onStepBack={() => step(-25)}
            onStepForward={() => step(25)}
            showPdfPreview={book.format === "pdf" && !!sourceFile}
            pdfPage={page}
            onPdfPreview={() => {
              pause();
              setPdfPreviewOpen(true);
            }}
          />

          <p className="text-center text-xs text-zinc-600">
            Spacja — odtwarzanie / pauza · ← → — przeskok o 10 słów
          </p>
        </div>
      </footer>

      {sourceFile && page != null && (
        <PdfPagePreviewModal
          file={sourceFile}
          page={page}
          totalPages={book.totalPages}
          highlightWord={currentWord}
          highlightBox={book.wordBoxes?.[wordIndex]}
          open={pdfPreviewOpen}
          onClose={() => setPdfPreviewOpen(false)}
        />
      )}
    </div>
  );
}
