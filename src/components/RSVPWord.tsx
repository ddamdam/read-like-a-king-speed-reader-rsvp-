"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { splitWordAtOrp } from "@/lib/graphemes";

type Props = {
  word: string;
};

/** Pozioma linia + pionowa z przerwą; słowo przesuwa się pod ORP. */
export function RSVPWord({ word }: Props) {
  const { before, pivot, after } = splitWordAtOrp(word);

  const beforeRef = useRef<HTMLSpanElement>(null);
  const pivotRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const [focalOffset, setFocalOffset] = useState(0);
  const [gapH, setGapH] = useState(48);

  useLayoutEffect(() => {
    const beforeW = beforeRef.current?.getBoundingClientRect().width ?? 0;
    const pivotW = pivotRef.current?.getBoundingClientRect().width ?? 0;
    setFocalOffset(beforeW + pivotW / 2);

    const rect = wordRef.current?.getBoundingClientRect();
    if (rect) {
      setGapH(Math.max(rect.height + 18, 36));
    }
  }, [word, before, pivot, after]);

  const crosshairStyle = { "--gap-h": `${gapH}px` } as React.CSSProperties;

  return (
    <div className="relative h-40 w-full select-none sm:h-44" aria-label={word}>
      <div
        className="reader-focal-line-h pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2"
        aria-hidden
      />

      <div
        className="reader-focal-crosshair-v"
        style={crosshairStyle}
        aria-hidden
      >
        <span className="reader-focal-v-top" />
        <span className="reader-focal-v-bottom" />
      </div>

      <div
        ref={wordRef}
        className="font-reader absolute left-1/2 top-1/2 z-10 inline-flex items-baseline whitespace-nowrap text-5xl font-semibold tracking-tight sm:text-6xl"
        style={{ transform: `translate(calc(-${focalOffset}px), -50%)` }}
      >
        <span ref={beforeRef} className="text-zinc-100">
          {before}
        </span>
        <span
          ref={pivotRef}
          className="relative"
          style={{ color: "var(--reader-accent)" }}
        >
          {pivot}
        </span>
        <span className="text-zinc-100">{after}</span>
      </div>
    </div>
  );
}
