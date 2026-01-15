type Tokenizer = (text: string) => string[];

export type Bm25Index = {
  docs: string[][];
  avgdl: number;
  idf: Map<string, number>;
  k1: number;
  b: number;
  tokenizer: Tokenizer;
};

const defaultTokenizer: Tokenizer = (text) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9_/-]+/g)
    .map((t) => t.trim())
    .filter(Boolean);

export function buildBm25Index(texts: string[], opts?: { k1?: number; b?: number; tokenizer?: Tokenizer }): Bm25Index {
  const k1 = opts?.k1 ?? 1.5;
  const b = opts?.b ?? 0.75;
  const tokenizer = opts?.tokenizer ?? defaultTokenizer;

  const docs = texts.map((t) => tokenizer(t));
  const docLengths = docs.map((d) => d.length);
  const avgdl = docLengths.reduce((a, c) => a + c, 0) / Math.max(1, docs.length);

  const df = new Map<string, number>();
  for (const doc of docs) {
    const seen = new Set<string>();
    for (const token of doc) {
      if (seen.has(token)) continue;
      seen.add(token);
      df.set(token, (df.get(token) ?? 0) + 1);
    }
  }

  const N = docs.length;
  const idf = new Map<string, number>();
  for (const [token, freq] of df.entries()) {
    const val = Math.log(1 + (N - freq + 0.5) / (freq + 0.5));
    idf.set(token, val);
  }

  return { docs, avgdl, idf, k1, b, tokenizer };
}

export function bm25Scores(index: Bm25Index, query: string): number[] {
  const qTokens = index.tokenizer(query);
  const scores = new Array(index.docs.length).fill(0);
  if (qTokens.length === 0) return scores;

  const qSet = new Set(qTokens);
  const queryTokens = Array.from(qSet);

  for (let i = 0; i < index.docs.length; i++) {
    const doc = index.docs[i];
    const dl = doc.length;
    if (dl === 0) continue;

    const tf = new Map<string, number>();
    for (const t of doc) tf.set(t, (tf.get(t) ?? 0) + 1);

    let score = 0;
    for (const qt of queryTokens) {
      const freq = tf.get(qt) ?? 0;
      if (freq === 0) continue;
      const idf = index.idf.get(qt) ?? 0;
      const denom = freq + index.k1 * (1 - index.b + index.b * (dl / index.avgdl));
      score += idf * ((freq * (index.k1 + 1)) / denom);
    }
    scores[i] = score;
  }

  return scores;
}

