"use client";

import {
  IconPage,
  IconPause,
  IconPlay,
  IconSkipBack,
  IconSkipForward,
} from "./ReaderIcons";

type Props = {
  playing: boolean;
  isFinished: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  showPdfPreview?: boolean;
  pdfPage?: number;
  onPdfPreview?: () => void;
};

const iconBtn =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition hover:bg-zinc-800 hover:text-zinc-100 [&_svg]:pointer-events-none";

export function PlaybackControls({
  playing,
  isFinished,
  onPlay,
  onPause,
  onStepBack,
  onStepForward,
  showPdfPreview,
  pdfPage,
  onPdfPreview,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        onClick={onStepBack}
        className={iconBtn}
        title="Cofnij 25 słów"
        aria-label="Cofnij 25 słów"
      >
        <IconSkipBack />
      </button>

      <button
        type="button"
        onClick={playing ? onPause : onPlay}
        disabled={!playing && isFinished}
        className="btn-accent flex h-14 w-14 shrink-0 items-center justify-center rounded-full shadow-lg disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:pointer-events-none"
        title={playing ? "Pauza" : isFinished ? "Koniec" : "Start"}
        aria-label={playing ? "Pauza" : isFinished ? "Koniec" : "Start"}
      >
        {playing ? (
          <IconPause className="h-7 w-7" />
        ) : (
          <IconPlay className="h-7 w-7" />
        )}
      </button>

      <button
        type="button"
        onClick={onStepForward}
        className={iconBtn}
        title="Przeskocz 25 słów"
        aria-label="Przeskocz 25 słów"
      >
        <IconSkipForward />
      </button>

      {showPdfPreview && pdfPage != null && onPdfPreview && (
        <button
          type="button"
          onClick={onPdfPreview}
          className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-zinc-700 px-4 text-sm text-zinc-300 transition hover:border-zinc-500 hover:bg-zinc-800 hover:text-zinc-100 [&_svg]:pointer-events-none"
          title={`Podgląd strony ${pdfPage}`}
          aria-label={`Podgląd strony ${pdfPage} PDF`}
        >
          <IconPage />
          <span className="hidden sm:inline">Str. {pdfPage}</span>
        </button>
      )}
    </div>
  );
}
