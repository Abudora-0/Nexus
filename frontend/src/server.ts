import { readEvents, type Backend, type SourceChunk } from "./api";

async function readReply(
  res: Response,
  onToken: (t: string) => void,
  onSources: (s: string[], chunks: SourceChunk[]) => void,
  onDone: () => void,
) {
  await readEvents(res, (data) => {
    const event = JSON.parse(data);
    if (event.type === "token") onToken(event.data);
    if (event.type === "sources") onSources(event.data, event.chunks ?? []);
  });
  onDone();
}

/** Client for the FastAPI backend in ../../backend. */
export function serverBackend(base: string): Backend {
  return {
    async uploadFile(file) {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`${base}/upload`, { method: "POST", body: form });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.detail || `Upload failed (${res.status})`);
      }
      return res.json();
    },

    async listDocuments() {
      const res = await fetch(`${base}/documents`);
      if (!res.ok) throw new Error("Failed to load documents");
      return (await res.json()).documents;
    },

    async deleteDocument(docId) {
      const res = await fetch(`${base}/documents/${encodeURIComponent(docId)}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
    },

    async getHealth() {
      const res = await fetch(`${base}/health`);
      if (!res.ok) throw new Error("Failed to load health");
      return res.json();
    },

    async chatStream(question, docId, docIds, onToken, onSources, onDone) {
      const res = await fetch(`${base}/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, doc_id: docId, doc_ids: docIds }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.detail || "Chat failed");
      }
      await readReply(res, onToken, onSources, onDone);
    },

    async summarizeDoc(docId, onToken, onDone) {
      const res = await fetch(`${base}/summarize/${encodeURIComponent(docId)}`);
      if (!res.ok) throw new Error("Summary failed");
      await readReply(res, onToken, () => {}, onDone);
    },
  };
}
