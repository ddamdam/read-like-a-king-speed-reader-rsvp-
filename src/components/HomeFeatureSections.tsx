"use client";

import { useEffect, useRef, useState } from "react";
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

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % ORP_WORDS.length);
    }, 900);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="feature-anim-orp relative mx-auto flex h-36 w-full max-w-xs items-center justify-center rounded-xl border border-amber-900/35 bg-zinc-900/70">
      <span className="reader-focal-line-h absolute inset-x-6 top-1/2 -translate-y-1/2 opacity-70" />
      <div
        className="reader-focal-crosshair-v"
        style={{ "--gap-h": "2rem" } as React.CSSProperties}
      >
        <span className="reader-focal-v-top" />
        <span className="reader-focal-v-bottom" />
      </div>
      <p className="font-reader relative z-10 text-3xl font-semibold tracking-tight">
        <span className="text-zinc-100">{before}</span>
        <span className="feature-anim-orp-letter text-amber-400">{pivot}</span>
        <span className="text-zinc-100">{after}</span>
      </p>
      <p className="absolute bottom-3 font-reader text-[10px] uppercase tracking-widest text-zinc-500">
        ORP · fixation point
      </p>
    </div>
  );
}

type FeatureBlockProps = {
  tag: string;
  line1: string;
  gradient: string;
  body: string;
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

export function HomeFeatureSections() {
  return (
    <>
      <FeatureBlock
        tag="Why RSVP"
        line1="EYES STILL."
        gradient="MIND FAST."
        body="Normal reading sends your eyes jumping across every line — saccades steal focus and speed. RSVP shows one word at the focal point. Less movement, more flow, higher WPM without skimming past the meaning."
        animation={<ScanVsRsvpAnim />}
      />

      <FeatureBlock
        tag="Precision focus"
        line1="LOCK THE"
        gradient="ORP."
        body="Each word highlights its optimal recognition point — the letter your brain wants to land on. The text shifts to you; your gaze stays anchored. Polish typography included: ą, ć, ź and friends render as real graphemes, not broken pairs."
        animation={<OrpPulseAnim />}
        reverse
      />
    </>
  );
}
