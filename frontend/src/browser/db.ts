export interface Doc {
  id: string;
  head: string;
  chunks: string[];
  vectors?: number[][];
}

let database: Promise<IDBDatabase> | undefined;

function open() {
  return (database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("nexus", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("docs", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }));
}

async function run<T>(mode: IDBTransactionMode, op: (docs: IDBObjectStore) => IDBRequest<T>) {
  const tx = (await open()).transaction("docs", mode);
  const request = op(tx.objectStore("docs"));
  return new Promise<T>((resolve, reject) => {
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}

export const allDocs = () => run<Doc[]>("readonly", (docs) => docs.getAll());
export const getDoc = (id: string) => run<Doc | undefined>("readonly", (docs) => docs.get(id));
export const docIds = async () => (await run("readonly", (docs) => docs.getAllKeys())) as string[];
export const putDoc = async (doc: Doc) => void (await run("readwrite", (docs) => docs.put(doc)));
export const removeDoc = async (id: string) => void (await run("readwrite", (docs) => docs.delete(id)));
