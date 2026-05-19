"use client";

import { ReaderPreviewMock } from "./ReaderPreviewMock";

type Props = {
  loading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export function HomeHero({ loading, fileInputRef, onFileChange }: Props) {
  return (
    <section className="hero-bg relative flex min-h-[min(88vh,900px)] flex-col items-center justify-center overflow-hidden px-4 pb-16 pt-12">
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden />

      <p className="hero-brand relative z-10 mb-10 text-xs font-medium uppercase tracking-[0.32em] text-accent/85 sm:text-sm">
        Kosiarka Kosiorka
      </p>

      <h1 className="hero-headline relative z-10">
        <span className="hero-line-1">READ LIKE A</span>
        <span className="hero-line-2">
          <span className="hero-crown" aria-hidden>
            👑
          </span>
          <span className="hero-king">KING</span>
        </span>
      </h1>

      <p className="relative z-10 mt-8 max-w-lg text-center text-base leading-relaxed text-zinc-300 sm:text-lg">
        Read without leaving your throne.
      </p>

      <div className="relative z-10 mt-10 flex w-full max-w-md flex-col items-center gap-10">
        <ReaderPreviewMock />

        <label className="group cursor-pointer">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.epub,.mobi,.azw,.azw3"
            className="sr-only"
            disabled={loading}
            onChange={onFileChange}
          />
          <span className="btn-king inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-bold uppercase tracking-widest group-hover:scale-[1.02] sm:px-10 sm:py-4 sm:text-base">
            {loading ? "Loading…" : "Upload book"}
          </span>
        </label>
      </div>

      <p className="relative z-10 mt-8 text-xs tracking-wide text-zinc-500 sm:text-sm">
        PDF · EPUB · MOBI
      </p>
    </section>
  );
}
