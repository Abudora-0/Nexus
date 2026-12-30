import { browserBackend } from "./browser";
import { serverBackend } from "./server";

// Dev talks to the local FastAPI server. A build without VITE_API_URL has no
// server at all: documents are indexed and searched in the browser.
const SERVER_URL: string =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:8000" : "");

export interface UploadResponse {
  doc_id: string; filename: string; chunks: number; chars: number;
}

export interface SourceChunk { doc_id: string; text: string; }

export interface Backend {
  uploadFile(file: File): Promise<UploadResponse>;
  listDocuments(): Promise<string[]>;
  deleteDocument(docId: string): Promise<void>;
  getHealth(): Promise<{ status: string; chat: string; embed: string }>;
  chatStream(
    question: string,
    docId: string | null,
    docIds: string[] | null,
    onToken: (t: string) => void,
    onSources: (s: string[], chunks: SourceChunk[]) => void,
    onDone: () => void,
  ): Promise<void>;
  summarizeDoc(docId: string, onToken: (t: string) => void, onDone: () => void): Promise<void>;
}

export const inBrowser = !SERVER_URL;

export const {
  uploadFile, listDocuments, deleteDocument, getHealth, chatStream, summarizeDoc,
}: Backend = inBrowser ? browserBackend : serverBackend(SERVER_URL);

/** Calls onData with the payload of every `data:` line in an event stream. */
export async function readEvents(res: Response, onData: (data: string) => void) {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.startsWith("data: ")) onData(line.slice(6));
    }
  }
}
