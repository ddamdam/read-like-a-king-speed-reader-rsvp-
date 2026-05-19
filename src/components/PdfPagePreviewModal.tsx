"use client";

import { useEffect, useMemo, useState } from "react";
import { useReaderTheme } from "@/components/ReaderThemeProvider";
import { hexWithAlpha } from "@/lib/reader-theme";
import { renderPdfPageToDataUrl } from "@/lib/pdf-page-render";
import type { WordBox } from "@/types/book";

type Props = {
  file: File;
  page: number;
  totalPages?: number;
  highlightWord?: string;
  highlightBox?: WordBox;
  open: boolean;
  onClose: () => void;
};

export function PdfPagePreviewModal({
  file,
  page,
  totalPages,
  highlightWord,
  highlightBox,
  open,
  onClose,
}: Props) {
  const { theme } = useReaderTheme();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const highlightColor = useMemo(
    () => hexWithAlpha(theme.accentColor, 0.45),
    [theme.accentColor],
  );

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setImageUrl(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    renderPdfPageToDataUrl(file, page, {
      highlightBox,
      highlightColor,
    })
      .then((url) => {
        if (!cancelled) setImageUrl(url);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Błąd renderowania strony.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, file, page, highlightBox, highlightColor]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal
      aria-label={`Podgląd strony ${page}`}
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <div>
            <h2 className="text-sm font-medium text-zinc-100">
              Strona {page}
              {totalPages != null && (
                <span className="text-zinc-500"> / {totalPages}</span>
              )}
            </h2>
            {highlightWord && (
              <p className="mt-0.5 text-xs text-accent">
                Podświetlone: „{highlightWord}”
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            Zamknij
          </button>
        </header>

        <div className="flex flex-1 items-center justify-center overflow-auto bg-zinc-900/50 p-4">
          {loading && (
            <p className="text-sm text-zinc-400">Ładowanie podglądu…</p>
          )}
          {error && <p className="text-sm text-red-400">{error}</p>}
          {imageUrl && !loading && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={`Strona ${page} dokumentu PDF`}
              className="max-h-[75vh] w-auto rounded border border-zinc-800 shadow-lg"
            />
          )}
        </div>
      </div>
    </div>
  );
}
