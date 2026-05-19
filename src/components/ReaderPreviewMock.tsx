"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { splitWordAtOrp } from "@/lib/graphemes";

const DEMO_SENTENCES = [
  "Read like a king on your throne.",
  "One word at a time. Never look away.",
];

const DEMO_SEQUENCE = DEMO_SENTENCES.flatMap((sentence, sentenceIndex) =>
  (sentence.match(/[\p{L}\p{N}']+/gu) ?? []).map((word) => ({
    word,
    sentenceIndex,
  })),
);

const FADE_MS = 100;
const PAUSE_AFTER_SENTENCE_MS = 700;
const DEFAULT_WPM = 280;

function msPerWord(wpm: number) {
  return Math.round(60000 / Math.max(wpm, 60));
}

/** Animowany podgląd RSVP — dwa zdania, słowa po kolei. */
export function ReaderPreviewMock() {
  const [wordIndex, setWordIndex] = useState(0);
  const [fading, setFading] = useState(false);
  const [focalOffset, setFocalOffset] = useState(0);
  const [gapH, setGapH] = useState(28);
  const [wpm, setWpm] = useState(DEFAULT_WPM);

  const entry = DEMO_SEQUENCE[wordIndex] ?? DEMO_SEQUENCE[0];
  const word = entry.word;
  const { before, pivot, after } = splitWordAtOrp(word);
  const percent = Math.round(((wordIndex + 1) / DEMO_SEQUENCE.length) * 100);
  const sentenceNo = entry.sentenceIndex + 1;
  const wordMs = msPerWord(wpm);

  const beforeRef = useRef<HTMLSpanElement>(null);
  const pivotRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const beforeW = beforeRef.current?.getBoundingClientRect().width ?? 0;
    const pivotW = pivotRef.current?.getBoundingClientRect().width ?? 0;
    setFocalOffset(beforeW + pivotW / 2);

    const rect = wordRef.current?.getBoundingClientRect();
    if (rect) {
      setGapH(Math.max(rect.height + 14, 22));
    }
  }, [word, before, pivot, after, fading]);

  useEffect(() => {
    const nextIndex = (wordIndex + 1) % DEMO_SEQUENCE.length;
    const isLastInSentence =
      DEMO_SEQUENCE[nextIndex].sentenceIndex !== entry.sentenceIndex;
    const delay = isLastInSentence
      ? wordMs + PAUSE_AFTER_SENTENCE_MS
      : wordMs;

    let fadeTimer: ReturnType<typeof setTimeout>;

    const advanceTimer = setTimeout(() => {
      setFading(true);
      fadeTimer = setTimeout(() => {
        setWordIndex(nextIndex);
        setFading(false);
      }, FADE_MS);
    }, delay);

    return () => {
      clearTimeout(advanceTimer);
      clearTimeout(fadeTimer);
    };
  }, [wordIndex, entry.sentenceIndex, wordMs]);

  const crosshairStyle = { "--gap-h": `${gapH}px` } as React.CSSProperties;

  return (
    <div className="hero-preview w-full max-w-[19rem] select-none sm:max-w-[21rem]">
      <p className="pointer-events-none mb-2 text-center font-reader text-[10px] uppercase tracking-wider text-zinc-400">
        Sentence {sentenceNo} of {DEMO_SENTENCES.length}
      </p>

      <div className="relative flex h-[5.5rem] items-center justify-center overflow-hidden">
        <div
          className="hero-preview-focal-h pointer-events-none absolute inset-x-3 top-1/2 -translate-y-1/2"
          aria-hidden
        />

        <div
          className="hero-preview-crosshair-v pointer-events-none absolute top-3 bottom-3 left-1/2 -translate-x-1/2"
          style={crosshairStyle}
          aria-hidden
        >
          <span className="hero-preview-focal-v-top" />
          <span className="hero-preview-focal-v-bottom" />
        </div>

        <p
          ref={wordRef}
          className={`font-reader pointer-events-none absolute left-1/2 top-1/2 z-10 inline-flex items-baseline whitespace-nowrap text-[1.65rem] font-semibold tracking-tight transition-opacity duration-100 sm:text-[1.85rem] ${
            fading ? "opacity-0" : "opacity-100"
          }`}
          style={{ transform: `translate(calc(-${focalOffset}px), -50%)` }}
        >
          <span ref={beforeRef} className="text-zinc-900">
            {before}
          </span>
          <span ref={pivotRef} className="text-amber-600">
            {pivot}
          </span>
          <span className="text-zinc-900">{after}</span>
        </p>
      </div>

      <p className="pointer-events-none mt-3 text-center font-reader text-xs text-zinc-500">
        Word {wordIndex + 1} of {DEMO_SEQUENCE.length} · {percent}% ·{" "}
        <span className="font-semibold text-amber-700 tabular-nums">{wpm} WPM</span>
      </p>

      <div className="pointer-events-none mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200">
        <div
          className="h-full rounded-full bg-amber-500 transition-[width] duration-150 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <label className="mt-3 flex items-center gap-2.5">
        <span className="shrink-0 font-reader text-[10px] uppercase tracking-wide text-zinc-500">
          Speed
        </span>
        <input
          type="range"
          min={120}
          max={500}
          step={10}
          value={wpm}
          onChange={(e) => setWpm(Number(e.target.value))}
          className="hero-preview-wpm h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-zinc-200 accent-amber-600"
          aria-label="Demo reading speed in words per minute"
        />
        <span className="w-12 shrink-0 text-right font-reader text-xs font-semibold tabular-nums text-amber-700">
          {wpm}
        </span>
      </label>
    </div>
  );
}
