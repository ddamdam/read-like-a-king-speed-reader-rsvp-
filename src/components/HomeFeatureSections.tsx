"use client";

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { splitWordAtOrp } from "@/lib/graphemes";

function useReveal(threshold = 0.2) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

function ScanVsRsvpAnim() {
  return (
    <div className="feature-anim-scan grid w-full max-w-md grid-cols-2 gap-3 sm:gap-4">
      <div className="feature-anim-panel rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 sm:p-4">
        <p className="mb-2 font-reader text-[10px] uppercase tracking-wider text-zinc-500">
          Normal read
        </p>
        <div className="feature-anim-lines space-y-1.5 opacity-70">
          <span className="feature-anim-line block h-2 w-full rounded bg-zinc-700" />
          <span className="feature-anim-line block h-2 w-[88%] rounded bg-zinc-700" />
          <span className="feature-anim-line block h-2 w-[72%] rounded bg-zinc-700" />
        </div>
        <span className="feature-anim-eye mt-3 inline-block text-xl" aria-hidden>
          👀
        </span>
      </div>

      <div className="feature-anim-panel relative overflow-hidden rounded-xl border border-amber-900/40 bg-zinc-900/80 p-3 sm:p-4">
        <p className="mb-2 font-reader text-[10px] uppercase tracking-wider text-amber-600/90">
          RSVP
        </p>
        <div className="relative flex h-16 items-center justify-center">
          <span className="reader-focal-line-h absolute inset-x-2 top-1/2 -translate-y-1/2 opacity-80" />
          <div
            className="reader-focal-crosshair-v opacity-90"
            style={{ "--gap-h": "1.75rem" } as React.CSSProperties}
          >
            <span className="reader-focal-v-top" />
            <span className="reader-focal-v-bottom" />
          </div>
          <span className="feature-anim-rsvp-word font-reader relative z-10 text-lg font-semibold text-zinc-100">
            focus
          </span>
        </div>
      </div>
    </div>
  );
}

const ORP_WORDS = ["throne", "reading", "king", "flow"];

function OrpPulseAnim() {
  const [index, setIndex] = useState(0);
  const word = ORP_WORDS[index];
  const { before, pivot, after } = splitWordAtOrp(word);

  const beforeRef = useRef<HTMLSpanElement>(null);
  const pivotRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const [focalOffset, setFocalOffset] = useState(0);
  const [gapH, setGapH] = useState(36);

  useLayoutEffect(() => {
    const beforeW = beforeRef.current?.getBoundingClientRect().width ?? 0;
    const pivotW = pivotRef.current?.getBoundingClientRect().width ?? 0;
    setFocalOffset(beforeW + pivotW / 2);

    const rect = wordRef.current?.getBoundingClientRect();
    if (rect) {
      setGapH(Math.max(rect.height + 14, 28));
    }
  }, [word, before, pivot, after]);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % ORP_WORDS.length);
    }, 900);
    return () => clearInterval(id);
  }, []);

  const crosshairStyle = { "--gap-h": `${gapH}px` } as React.CSSProperties;

  return (
    <div className="feature-anim-orp relative mx-auto h-36 w-full max-w-xs overflow-hidden rounded-xl border border-amber-900/35 bg-zinc-900/70">
      <div className="relative flex h-full items-center justify-center pb-8">
        <div
          className="reader-focal-crosshair-v opacity-80"
          style={crosshairStyle}
          aria-hidden
        >
          <span className="reader-focal-v-top" />
          <span className="reader-focal-v-bottom" />
        </div>

        <p
          ref={wordRef}
          className="font-reader absolute left-1/2 top-1/2 z-10 inline-flex items-baseline whitespace-nowrap text-3xl font-semibold tracking-tight"
          style={{ transform: `translate(calc(-${focalOffset}px), -50%)` }}
        >
          <span ref={beforeRef} className="text-zinc-100">
            {before}
          </span>
          <span ref={pivotRef} className="feature-anim-orp-letter text-amber-400">
            {pivot}
          </span>
          <span className="text-zinc-100">{after}</span>
        </p>
      </div>

      <p className="absolute bottom-3 left-0 right-0 text-center font-reader text-[10px] uppercase tracking-widest text-zinc-500">
        ORP · fixation point
      </p>
    </div>
  );
}

type FeatureBlockProps = {
  tag: string;
  line1: string;
  gradient: string;
  body: ReactNode;
  animation: React.ReactNode;
  reverse?: boolean;
};

function FeatureBlock({
  tag,
  line1,
  gradient,
  body,
  animation,
  reverse = false,
}: FeatureBlockProps) {
  const { ref, visible } = useReveal();

  return (
    <section
      ref={ref as React.RefObject<HTMLElement>}
      className={`hero-section relative overflow-hidden px-4 py-24 sm:py-32 ${
        visible ? "hero-section-visible" : ""
      }`}
    >
      <div className="hero-section-glow pointer-events-none absolute inset-0" aria-hidden />

      <div
        className={`relative z-10 mx-auto grid max-w-5xl items-center gap-12 lg:gap-16 ${
          reverse
            ? "lg:grid-cols-2 lg:[&>*:first-child]:order-2"
            : "lg:grid-cols-2"
        }`}
      >
        <div className="text-center lg:text-left">
          <p className="hero-brand mb-6">{tag}</p>
          <h2 className="hero-section-headline">
            <span className="hero-line-1 !text-[clamp(2rem,7vw,4.25rem)]">{line1}</span>
            <span className="hero-line-2 !mt-3 !text-[clamp(2.1rem,7.5vw,4.5rem)]">
              <span className="hero-king">{gradient}</span>
            </span>
          </h2>
          <p className="mt-8 max-w-lg text-base leading-relaxed text-zinc-400 sm:text-lg lg:mx-0 mx-auto">
            {body}
          </p>
        </div>

        <div className="flex justify-center">{animation}</div>
      </div>
    </section>
  );
}

const TYPICAL_WPM = 230;
const RSVP_WPM_STEPS = [320, 420, 520, 620] as const;

function RsvpSpeedBoostAnim() {
  const [rsvpWpm, setRsvpWpm] = useState<number>(RSVP_WPM_STEPS[0]);

  useEffect(() => {
    let step = 0;
    const id = setInterval(() => {
      step = (step + 1) % RSVP_WPM_STEPS.length;
      setRsvpWpm(RSVP_WPM_STEPS[step]);
    }, 1100);
    return () => clearInterval(id);
  }, []);

  const boost = Math.round((rsvpWpm / TYPICAL_WPM - 1) * 100);

  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:gap-4">
      <div className="feature-anim-panel rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-center sm:p-5">
        <p className="font-reader text-[10px] uppercase tracking-wider text-zinc-500">
          Page reading
        </p>
        <p className="mt-3 font-reader text-3xl font-semibold tabular-nums text-zinc-400 sm:text-4xl">
          ~{TYPICAL_WPM}
        </p>
        <p className="mt-1 font-reader text-sm text-zinc-600">WPM</p>
        <p className="mt-4 font-reader text-[10px] leading-snug text-zinc-600">
          Saccades · regressions · line jumps
        </p>
      </div>

      <div className="feature-anim-panel relative overflow-hidden rounded-xl border border-amber-900/40 bg-zinc-900/80 p-4 text-center sm:p-5">
        <p className="font-reader text-[10px] uppercase tracking-wider text-amber-600/90">
          RSVP technique
        </p>
        <p className="feature-anim-rsvp-word mt-3 font-reader text-3xl font-semibold tabular-nums text-amber-400 transition-all duration-300 sm:text-4xl">
          {rsvpWpm}
        </p>
        <p className="mt-1 font-reader text-sm text-amber-600/80">WPM</p>
        <p className="mt-4 font-reader text-[10px] leading-snug text-zinc-500">
          One word · fixed focal point
        </p>
        <p className="absolute bottom-3 left-0 right-0 font-reader text-[10px] uppercase tracking-widest text-amber-500/90">
          +{boost}% vs typical
        </p>
      </div>
    </div>
  );
}

function ProgressAnim() {
  return (
    <div className="relative mx-auto w-full max-w-xs rounded-xl border border-amber-900/35 bg-zinc-900/70 p-6">
      <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
        <div className="feature-anim-line h-full w-[68%] rounded-full bg-amber-500/85" />
      </div>
      <p className="mt-4 text-center font-reader text-sm text-zinc-400">
        <strong className="font-semibold text-zinc-200">68%</strong>
        <span className="text-zinc-600"> · </span>
        <span className="text-zinc-500">autosaved</span>
      </p>
    </div>
  );
}

function FocusMusicAnim() {
  const heights = ["h-5", "h-9", "h-12", "h-7", "h-10"] as const;
  return (
    <div className="relative flex h-36 w-full max-w-xs items-end justify-center gap-2 rounded-xl border border-amber-900/35 bg-zinc-900/70 px-8 pb-8 pt-4">
      {heights.map((h, i) => (
        <span
          key={i}
          className={`w-2 rounded-full bg-amber-500/70 ${h} animate-pulse`}
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
      <p className="pointer-events-none absolute bottom-3 font-reader text-[10px] uppercase tracking-widest text-zinc-500">
        Optional loops
      </p>
    </div>
  );
}

function PdfPagePreviewAnim() {
  return (
    <div className="relative mx-auto w-full max-w-xs">
      <span className="absolute -right-1 -top-2 z-10 rounded-full border border-amber-900/50 bg-zinc-900 px-2.5 py-0.5 font-reader text-[10px] font-semibold uppercase tracking-wider text-amber-400">
        p. 42
      </span>
      <div className="feature-anim-panel relative aspect-[3/4] overflow-hidden rounded-xl border border-amber-900/35 bg-zinc-100/95 p-4 shadow-inner sm:p-5">
        <div className="space-y-2 opacity-80">
          <span className="block h-1.5 w-full rounded-sm bg-zinc-300" />
          <span className="block h-1.5 w-[92%] rounded-sm bg-zinc-300" />
          <span className="block h-1.5 w-[88%] rounded-sm bg-zinc-300" />
          <span className="block h-1.5 w-[70%] rounded-sm bg-zinc-300" />
        </div>
        <div className="relative mt-4 space-y-2">
          <span className="block h-1.5 w-full rounded-sm bg-zinc-300" />
          <span className="relative inline-block">
            <span className="feature-anim-orp-letter absolute -inset-x-0.5 -inset-y-1 rounded bg-amber-400/35 ring-1 ring-amber-500/50" />
            <span className="relative z-10 block h-1.5 w-14 rounded-sm bg-zinc-400" />
          </span>
          <span className="block h-1.5 w-[85%] rounded-sm bg-zinc-300" />
          <span className="block h-1.5 w-[78%] rounded-sm bg-zinc-300" />
        </div>
        <p className="absolute bottom-3 left-0 right-0 text-center font-reader text-[9px] uppercase tracking-widest text-zinc-500">
          Page preview · word highlight
        </p>
      </div>
    </div>
  );
}

export function HomeFeatureSections() {
  return (
    <>
      <FeatureBlock
        tag="Why RSVP"
        line1="EYES STILL."
        gradient="MIND FAST."
        body={
          <>
            Normal reading sends your eyes <strong className="font-semibold text-zinc-200">jumping across every line</strong>{" "}
            — saccades steal focus and speed. RSVP shows{" "}
            <strong className="font-semibold text-zinc-200">one word at the focal point</strong>. Less movement, more flow,{" "}
            <strong className="font-semibold text-zinc-200">higher WPM</strong> without skimming past the meaning.
          </>
        }
        animation={<ScanVsRsvpAnim />}
      />

      <FeatureBlock
        tag="Faster by design"
        line1="A SPEED-READING"
        gradient="TECHNIQUE."
        body={
          <>
            <strong className="font-semibold text-zinc-200">RSVP</strong> (Rapid Serial Visual Presentation) is a real
            speed-reading method: words appear <strong className="font-semibold text-zinc-200">one at a time at a fixed point</strong>,
            so your eyes stop hunting the page. That removes the saccades and regressions that usually cap silent reading
            around <strong className="font-semibold text-zinc-200">~200–250 WPM</strong> — many readers comfortably reach{" "}
            <strong className="font-semibold text-zinc-200">400–600+ WPM</strong> on the same text, still word by word. The WPM
            slider lets you <strong className="font-semibold text-zinc-200">train the pace</strong>; the technique is what
            unlocks the gain.
          </>
        }
        animation={<RsvpSpeedBoostAnim />}
        reverse
      />

      <FeatureBlock
        tag="Precision focus"
        line1="LOCK THE"
        gradient="ORP."
        body={
          <>
            Each word highlights its <strong className="font-semibold text-zinc-200">optimal recognition point</strong> — the
            letter your brain wants to land on. The text shifts; your gaze stays{" "}
            <strong className="font-semibold text-zinc-200">anchored</strong>.{" "}
            <strong className="font-semibold text-zinc-200">Grapheme-aware</strong> splitting keeps accented letters and
            multi-part characters intact, in <strong className="font-semibold text-zinc-200">any language you read</strong>.
          </>
        }
        animation={<OrpPulseAnim />}
      />

      <FeatureBlock
        tag="Always on"
        line1="YOUR PLACE"
        gradient="REMEMBERED."
        body={
          <>
            Word index, WPM, and chapter are <strong className="font-semibold text-zinc-200">saved automatically</strong> —
            close the tab and resume <strong className="font-semibold text-zinc-200">exactly where you left off</strong>.
            Progress stays <strong className="font-semibold text-zinc-200">on your device</strong>; no accounts required.
          </>
        }
        animation={<ProgressAnim />}
        reverse
      />

      <FeatureBlock
        tag="Deep work"
        line1="FOCUS"
        gradient="SOUNDS."
        body={
          <>
            Optional <strong className="font-semibold text-zinc-200">ambient loops</strong> sit behind the reader so silence
            does not break your rhythm. Toggle from the bar and{" "}
            <strong className="font-semibold text-zinc-200">stay in flow</strong>.
          </>
        }
        animation={<FocusMusicAnim />}
      />

      <FeatureBlock
        tag="PDF ready"
        line1="SEE THE"
        gradient="PAGE."
        body={
          <>
            Upload a <strong className="font-semibold text-zinc-200">PDF</strong> and read with real page numbers. Open{" "}
            <strong className="font-semibold text-zinc-200">page preview</strong> anytime — the current word is{" "}
            <strong className="font-semibold text-zinc-200">highlighted on the original layout</strong> so you never lose
            where you are in the document.
          </>
        }
        animation={<PdfPagePreviewAnim />}
        reverse
      />
    </>
  );
}
