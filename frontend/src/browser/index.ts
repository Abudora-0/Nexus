import { readEvents, type Backend } from "../api";
import { allDocs, docIds, getDoc, putDoc, removeDoc, type Doc } from "./db";
import { embed } from "./embed";
import { chunkText, extractText } from "./text";

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_CHUNKS = 800;
const SAMPLE = "artificial-intelligence-notes.txt";
const SEEDED_KEY = "nexus-seeded";

async function makeDocId(name: string, data: ArrayBuffer) {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  const hex = Array.from(hash.slice(0, 4), (b) => b.toString(16).padStart(2, "0")).join("");
  return `${name.replace(/[ .]/g, "_")}_${hex}`;
}

// Stored without vectors so a first visit does not download the model.
async function addSample() {
  if (localStorage.getItem(SEEDED_KEY)) return;
  const res = await fetch(`/samples/${SAMPLE}`);
  if (!res.ok) return;
  const data = await res.arrayBuffer();
  const text = new TextDecoder().decode(data);
  await putDoc({ id: await makeDocId(SAMPLE, data), head: text.slice(0, 4000), chunks: chunkText(text) });
  localStorage.setItem(SEEDED_KEY, "1");
}

let seeding: Promise<void> | undefined;

async function withVectors(doc: Doc) {
  if (!doc.vectors) {
    doc.vectors = await embed(doc.chunks);
    await putDoc(doc);
  }
  return doc.chunks.map((text, i) => ({ docId: doc.id, text, vector: doc.vectors![i] }));
}

// Vectors are normalized, so the dot product is the cosine similarity.
const dot = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i], 0);

async function askModel(task: "chat" | "summary", prompt: string, onToken: (t: string) => void) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task, prompt }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.detail || `The model request failed (${res.status})`);
  }
  await readEvents(res, (data) => {
    if (data === "[DONE]") return;
    const token = JSON.parse(data).choices?.[0]?.delta?.content;
    if (token) onToken(token);
  });
}

export const browserBackend: Backend = {
  async uploadFile(file) {
    if (!/\.(pdf|txt)$/i.test(file.name)) throw new Error("Unsupported type. Use PDF or TXT.");
    if (file.size > MAX_BYTES) throw new Error("File too large. Max 10 MB.");

    const text = await extractText(file);
    const chunks = chunkText(text);
    if (!chunks.length) {
      throw new Error(`No usable text found in '${file.name}'. It may be a scanned/image-only PDF.`);
    }
    if (chunks.length > MAX_CHUNKS) throw new Error("This document is too long for the browser demo.");

    const vectors = await embed(chunks);
    const id = await makeDocId(file.name, await file.arrayBuffer());
    await putDoc({ id, head: text.slice(0, 4000), chunks, vectors });
    return { doc_id: id, filename: file.name, chunks: chunks.length, chars: text.length };
  },

  async listDocuments() {
    await (seeding ??= addSample().catch(() => {}));
    return docIds();
  },

  deleteDocument: removeDoc,

  async getHealth() {
    return { status: "ok", chat: "groq:openai/gpt-oss-120b", embed: "browser:all-MiniLM-L6-v2" };
  },

  async chatStream(question, docId, selected, onToken, onSources, onDone) {
    const wanted = selected ?? (docId ? [docId] : null);
    const docs = (await allDocs()).filter((d) => !wanted || wanted.includes(d.id));
    if (!docs.length) {
      onToken("No documents found. Please upload a file and select it first.");
      return onDone();
    }

    const passages = [];
    for (const doc of docs) passages.push(...(await withVectors(doc)));
    const [query] = await embed([question]);
    const top = passages
      .map((p) => ({ ...p, score: dot(query, p.vector) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    onSources(
      [...new Set(top.map((p) => p.docId))],
      top.map((p) => ({ doc_id: p.docId, text: p.text.slice(0, 200) })),
    );
    const context = top.map((p) => `[${p.docId}]\n${p.text}`).join("\n\n---\n\n");
    await askModel("chat", `CONTEXT:\n${context}\n\nQUESTION: ${question.slice(0, 2000)}`, onToken);
    onDone();
  },

  async summarizeDoc(docId, onToken, onDone) {
    const doc = await getDoc(docId);
    if (!doc) throw new Error("Document not found.");
    await askModel(
      "summary",
      "Summarize this document with: a one-sentence overview, key topics as bullet points, " +
        `and any important facts or numbers.\n\nDOCUMENT:\n${doc.head}`,
      onToken,
    );
    onDone();
  },
};
