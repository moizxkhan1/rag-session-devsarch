export type Vector = number[];

export function dot(a: Vector, b: Vector): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

export function norm(a: Vector): number {
  return Math.sqrt(dot(a, a));
}

export function normalize(a: Vector): Vector {
  const n = norm(a);
  if (!Number.isFinite(n) || n === 0) return a.map(() => 0);
  return a.map((v) => v / n);
}

export function cosineSimilarity(a: Vector, b: Vector): number {
  return dot(a, b);
}

export function topKByScore<T>(items: T[], scoreOf: (item: T) => number, k: number): Array<{ item: T; score: number }> {
  const scored = items.map((item) => ({ item, score: scoreOf(item) }));
  scored.sort((x, y) => y.score - x.score);
  return scored.slice(0, k);
}

