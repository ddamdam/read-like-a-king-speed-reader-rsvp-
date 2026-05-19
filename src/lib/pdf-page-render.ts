import type { WordBox } from "@/types/book";

export async function renderPdfPageToDataUrl(
  file: File,
  pageNumber: number,
  options?: {
    scale?: number;
    highlightBox?: WordBox;
    highlightColor?: string;
  },
): Promise<string> {
  const scale = options?.scale ?? 1.4;
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;
  const pageIndex = Math.min(Math.max(1, pageNumber), pdf.numPages);
  const page = await pdf.getPage(pageIndex);
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Nie można utworzyć podglądu strony.");

  await page.render({ canvas, canvasContext: ctx, viewport }).promise;

  const box = options?.highlightBox;
  if (box) {
    const pad = 2 * scale;
    ctx.fillStyle = options?.highlightColor ?? "rgba(251, 191, 36, 0.42)";
    ctx.fillRect(
      box.x * scale - pad,
      box.y * scale - pad,
      box.width * scale + pad * 2,
      box.height * scale + pad * 2,
    );
  }

  return canvas.toDataURL("image/png");
}
