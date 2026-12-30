interface Reply {
  id: number;
  vectors?: number[][];
  error?: string;
}

let worker: Worker | undefined;
let nextId = 0;
const pending = new Map<number, (reply: Reply) => void>();

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("./embed.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }: MessageEvent<Reply>) => {
    pending.get(data.id)?.(data);
    pending.delete(data.id);
  };
  worker.onerror = () => {
    pending.forEach((done, id) => done({ id, error: "The search model stopped unexpectedly." }));
    pending.clear();
    worker?.terminate();
    worker = undefined;
  };
  return worker;
}

/** Embeds in a worker so indexing does not freeze the page. */
export function embed(texts: string[]) {
  return new Promise<number[][]>((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, ({ vectors, error }) => (vectors ? resolve(vectors) : reject(new Error(error))));
    getWorker().postMessage({ id, texts });
  });
}
