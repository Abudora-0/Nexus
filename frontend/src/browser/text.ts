import workerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

export async function extractText(file: File) {
  if (!file.name.toLowerCase().endsWith(".pdf")) return file.text();

  // loaded on demand: most visits never open a PDF
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const pdf = await task.promise;
  const pages: string[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    pages.push(items.map((i) => ("str" in i ? i.str + (i.hasEOL ? "\n" : "") : "")).join(""));
  }
  await task.destroy();
  return pages.join("\n\n");
}

/** Sentence-aware chunks, matching the Python ingestor. */
export function chunkText(text: string, size = 800, overlap = 80) {
  const sentences = text
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .split(/(?<=[.!?])\s+/)
    // tables and lists can run for pages without punctuation
    .flatMap((s) => s.match(new RegExp(`[\\s\\S]{1,${size}}`, "g")) ?? []);

  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if (current && current.length + sentence.length > size) {
      chunks.push(current);
      current = current.slice(-overlap);
    }
    current = current ? `${current} ${sentence}` : sentence;
  }
  if (current) chunks.push(current);
  return chunks.filter((c) => c.trim().length > 30);
}
