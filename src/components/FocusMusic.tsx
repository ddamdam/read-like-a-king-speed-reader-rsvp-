"use client";

import { useEffect, useRef, useState } from "react";
import { SOUNDSCAPES, type SoundscapeId, startSoundscape } from "@/lib/focus-audio";

const STORAGE_KEY = "kosiarka-soundscape";
const VOLUME_KEY = "kosiarka-soundscape-volume";

type Props = { compact?: boolean };

export function FocusMusic({ compact = false }: Props) {
  const [soundscape, setSoundscape] = useState<SoundscapeId>("off");
  const [volume, setVolume] = useState(0.35);
  const [enabled, setEnabled] = useState(false);
  const nodesRef = useRef<ReturnType<typeof startSoundscape> | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as SoundscapeId | null;
    const savedVol = localStorage.getItem(VOLUME_KEY);
    if (saved && SOUNDSCAPES.some((s) => s.id === saved)) setSoundscape(saved);
    if (savedVol) setVolume(Number(savedVol));
  }, []);

  useEffect(() => {
    nodesRef.current?.stop();
    nodesRef.current = null;
    if (!enabled || soundscape === "off") return;
    nodesRef.current = startSoundscape(soundscape, volume);
    return () => {
      nodesRef.current?.stop();
      nodesRef.current = null;
    };
  }, [enabled, soundscape, volume]);

  const toggle = () => {
    if (!enabled && soundscape === "off") setSoundscape("brown");
    setEnabled((e) => !e);
  };

  const onSoundscapeChange = (id: SoundscapeId) => {
    setSoundscape(id);
    localStorage.setItem(STORAGE_KEY, id);
    if (id !== "off") setEnabled(true);
    else setEnabled(false);
  };

  const onVolumeChange = (v: number) => {
    setVolume(v);
    localStorage.setItem(VOLUME_KEY, String(v));
    if (nodesRef.current?.master) nodesRef.current.master.gain.value = v;
  };

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={toggle}
          className={
            enabled
              ? "rounded-lg border border-emerald-600/50 bg-emerald-950/40 px-3 py-1.5 text-sm text-emerald-300"
              : "rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-400 hover:bg-zinc-800"
          }
          title="Focus Music"
        >
          {enabled ? "♫ ON" : "♫ Muzyka"}
        </button>
        {enabled && (
          <select
            value={soundscape}
            onChange={(e) => onSoundscapeChange(e.target.value as SoundscapeId)}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-200"
          >
            {SOUNDSCAPES.filter((s) => s.id !== "off").map((s) => (
              <option key={s.id} value={s.id}>
                {s.emoji} {s.label}
              </option>
            ))}
          </select>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-medium text-zinc-100">Focus Music</h3>
        <button
          type="button"
          onClick={toggle}
          className={
            enabled
              ? "rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-500"
              : "rounded-full bg-zinc-800 px-4 py-1.5 text-sm font-medium text-zinc-300 hover:bg-zinc-700"
          }
        >
          {enabled ? "Włączone" : "Włącz"}
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SOUNDSCAPES.filter((s) => s.id !== "off").map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSoundscapeChange(s.id)}
            className={
              soundscape === s.id && enabled
                ? "rounded-lg border border-emerald-600/60 bg-emerald-950/30 px-2 py-3 text-center text-sm font-medium text-emerald-200"
                : "rounded-lg border border-zinc-800 px-2 py-3 text-center text-sm font-medium text-zinc-300 hover:border-zinc-600"
            }
          >
            <span aria-hidden>{s.emoji}</span> {s.label}
          </button>
        ))}
      </div>
      {enabled && (
        <label className="mt-3 flex items-center gap-2 text-sm text-zinc-300">
          Głośność
          <input
            type="range"
            min={0.05}
            max={0.7}
            step={0.05}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="flex-1 accent-emerald-500"
          />
        </label>
      )}
    </div>
  );
}
