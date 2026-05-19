"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useReaderTheme } from "@/components/ReaderThemeProvider";
import { COLOR_PALETTE } from "@/lib/reader-theme";

type SettingsDrawerContextValue = {
  open: boolean;
  toggle: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const SettingsDrawerContext = createContext<SettingsDrawerContextValue | null>(
  null,
);

export function useSettingsDrawer(): SettingsDrawerContextValue {
  const ctx = useContext(SettingsDrawerContext);
  if (!ctx) {
    throw new Error("useSettingsDrawer must be used within SettingsDrawerProvider");
  }
  return ctx;
}

export function SettingsDrawerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  const openDrawer = useCallback(() => setOpen(true), []);
  const closeDrawer = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((v) => !v), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeDrawer]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <SettingsDrawerContext.Provider
      value={{ open, toggle, openDrawer, closeDrawer }}
    >
      {children}
      <SettingsDrawerPanel />
      <SettingsDrawerTab />
    </SettingsDrawerContext.Provider>
  );
}

function SettingsDrawerTab() {
  const { open, toggle } = useSettingsDrawer();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={open}
      aria-controls="settings-drawer"
      title="Panel wyglądu"
      className={`fixed top-1/2 z-50 flex -translate-y-1/2 items-center gap-1 rounded-r-xl border border-l-0 border-zinc-700 bg-zinc-900 px-2 py-4 text-xs font-medium text-zinc-300 shadow-lg transition hover:bg-zinc-800 hover:text-zinc-100 ${
        open ? "left-72" : "left-0"
      }`}
    >
      <span
        className="h-3 w-3 rounded-full border border-zinc-600"
        style={{ backgroundColor: "var(--reader-accent)" }}
        aria-hidden
      />
      <span className="hidden sm:inline [writing-mode:vertical-rl] rotate-180">
        Wygląd
      </span>
    </button>
  );
}

function SettingsDrawerPanel() {
  const { open, closeDrawer } = useSettingsDrawer();
  const { theme, setAccentColor, setLineOpacity } = useReaderTheme();
  const linePercent = Math.round(theme.lineOpacity * 100);

  return (
    <>
      <div
        role="presentation"
        onClick={closeDrawer}
        className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="settings-drawer"
        aria-label="Ustawienia wyglądu"
        className={`fixed left-0 top-0 z-50 flex h-full w-72 flex-col border-r border-zinc-800 bg-zinc-950 shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Wygląd</h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Kolor ORP, linie, akcenty
            </p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            aria-label="Zamknij panel"
          >
            ✕
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="space-y-6">
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-500">
                Kolor akcentu
              </p>
              <div className="grid grid-cols-4 gap-2.5">
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.name}
                    onClick={() => setAccentColor(c.hex)}
                    className="group flex flex-col items-center gap-1"
                  >
                    <span
                      className="h-10 w-10 rounded-full border-2 transition group-hover:scale-105"
                      style={{
                        backgroundColor: c.hex,
                        borderColor:
                          theme.accentColor === c.hex ? "#fff" : "transparent",
                        boxShadow:
                          theme.accentColor === c.hex
                            ? `0 0 0 2px ${c.hex}`
                            : undefined,
                      }}
                    />
                    <span className="text-[10px] text-zinc-600">{c.name}</span>
                  </button>
                ))}
              </div>

              <label className="mt-4 flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2.5">
                <input
                  type="color"
                  value={theme.accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-9 w-9 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="text-xs text-zinc-400">Własny kolor z palety</span>
              </label>
            </div>

            <label className="block">
              <span className="mb-2 flex justify-between text-xs text-zinc-500">
                <span>Przezroczystość linii</span>
                <span className="font-reader text-accent">{linePercent}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={linePercent}
                onChange={(e) => setLineOpacity(Number(e.target.value) / 100)}
                className="accent-theme w-full"
              />
            </label>

            <div
              className="rounded-lg border border-zinc-800 p-3 text-center font-reader text-2xl"
              aria-hidden
            >
              <span className="text-zinc-100">czy</span>
              <span style={{ color: "var(--reader-accent)" }}>t</span>
              <span className="text-zinc-100">anie</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
