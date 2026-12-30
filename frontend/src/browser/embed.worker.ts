import { pipeline, type FeatureExtractionPipeline } from "@huggingface/transformers";

let loading: Promise<FeatureExtractionPipeline> | undefined;

// About 23 MB from the Hugging Face CDN on first use, then served from cache.
function load() {
  loading ??= pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" }).catch((err) => {
    loading = undefined;
    throw err;
  });
  return loading;
}

self.onmessage = async ({ data }: MessageEvent<{ id: number; texts: string[] }>) => {
  try {
    const extract = await load();
    const vectors: number[][] = [];
    for (let i = 0; i < data.texts.length; i += 16) {
      const output = await extract(data.texts.slice(i, i + 16), { pooling: "mean", normalize: true });
      vectors.push(...(output.tolist() as number[][]));
    }
    self.postMessage({ id: data.id, vectors });
  } catch {
    self.postMessage({ id: data.id, error: "Could not load the search model. Check your connection and retry." });
  }
};
