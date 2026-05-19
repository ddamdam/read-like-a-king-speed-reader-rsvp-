"use client";

import { useRef, useState } from "react";
import type { ParsedBook } from "@/types/book";
import { parseBookFile } from "@/lib/parsers";
import { getProgress } from "@/lib/storage";
import { HomeFeatureSections } from "./HomeFeatureSections";
import { HomeHero } from "./HomeHero";
import { RSVPReader } from "./RSVPReader";

export function HomeApp() {
  const [book, setBook] = useState<ParsedBook | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [resumeIndex, setResumeIndex] = useState(0);
  const [resumeWpm, setResumeWpm] = useState<number | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setLoading(true);
    setError(null);
    const result = await parseBookFile(file);
    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    const saved = getProgress(result.book.id);
    setBook(result.book);
    setSourceFile(file);
    setResumeIndex(saved?.wordIndex ?? 0);
    setResumeWpm(saved?.wpm);
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleFile(file);
    e.target.value = "";
  };

  if (book) {
    return (
      <RSVPReader
        book={book}
        sourceFile={sourceFile}
        initialWordIndex={resumeIndex}
        initialWpm={resumeWpm}
        onExit={() => {
          setBook(null);
          setSourceFile(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <HomeHero
        loading={loading}
        fileInputRef={fileInputRef}
        onFileChange={onFileChange}
      />

      <HomeFeatureSections />

      {error && (
        <p className="mx-auto mb-16 max-w-2xl px-4 text-center text-sm text-red-300">
          <span className="inline-block rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3">
            {error}
          </span>
        </p>
      )}
    </div>
  );
}
