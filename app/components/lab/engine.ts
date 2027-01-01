// Independent browser-only educational algorithms. No client data or production models.
export type Claim = {
  amount: number;
  repeats: number;
  missing: number;
  mismatch: number;
  label: number;
};
export function rng(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export function claims(seed: number, n: number, drift = 0): Claim[] {
  const rand = rng(seed);
  return Array.from({ length: n }, () => {
    const amount = rand(),
      repeats = Math.floor(rand() * 4) / 3,
      missing = Number(rand() < 0.25 + drift * 0.35),
      mismatch = Number(rand() < 0.18 + drift * 0.3);
    const probability = sigmoid(
      -3.8 +
        3 * amount +
        2.4 * repeats +
        (2.2 - 3 * drift) * missing +
        (2.8 - 3 * drift) * mismatch +
        drift * 1.4,
    );
    return {
      amount,
      repeats,
      missing,
      mismatch,
      label: Number(rand() < probability),
    };
  });
}
const features = (c: Claim) => [1, c.amount, c.repeats, c.missing, c.mismatch];
export function train(rows: Claim[]) {
  const w = [0, 0, 0, 0, 0];
  for (let epoch = 0; epoch < 650; epoch++) {
    const g = [0, 0, 0, 0, 0];
    for (const row of rows) {
      const x = features(row),
        e = sigmoid(x.reduce((s, v, i) => s + v * w[i], 0)) - row.label;
      x.forEach((v, i) => (g[i] += v * e));
    }
    w.forEach(
      (v, i) => (w[i] = v - 0.4 * (g[i] / rows.length + (i ? 0.003 * v : 0))),
    );
  }
  return w;
}
export function score(row: Claim, w: number[]) {
  return sigmoid(features(row).reduce((s, v, i) => s + v * w[i], 0));
}
export function evaluate(rows: Claim[], w: number[], threshold: number) {
  let tp = 0,
    fp = 0,
    tn = 0,
    fn = 0;
  for (const row of rows) {
    const pred = score(row, w) >= threshold;
    if (pred && row.label) tp++;
    else if (pred) fp++;
    else if (row.label) fn++;
    else tn++;
  }
  return {
    tp,
    fp,
    tn,
    fn,
    precision: tp / (tp + fp || 1),
    recall: tp / (tp + fn || 1),
    accuracy: (tp + tn) / rows.length,
    review: tp + fp,
  };
}
export const policies = [
  {
    id: "P01",
    title: "Training reimbursement",
    text: "Approved professional training may be reimbursed up to ₹5,000 per month. Manager approval and an itemised receipt are required.",
  },
  {
    id: "P02",
    title: "Travel expenses",
    text: "Business travel requires advance approval. Economy rail or air travel and itemised receipts are eligible for reimbursement.",
  },
  {
    id: "P03",
    title: "Claim exceptions",
    text: "Claims with missing documents or potential duplicates must be routed to a human reviewer. Do not automatically reject flagged claims.",
  },
  {
    id: "P04",
    title: "Data access",
    text: "Customer records are available only to authorised personnel. Access is role-based and must be reviewed every quarter.",
  },
  {
    id: "P05",
    title: "Incident reporting",
    text: "Report suspected data exposure to the security team immediately. Preserve incident records and avoid sharing sensitive information.",
  },
  {
    id: "P06",
    title: "Remote work",
    text: "Remote work requests require manager approval. Employees must use approved devices and secure connections.",
  },
];
const stop = new Set(
  "the a an i is are was were can could should would do does did how what when where who of to for in on and or my me we you it this that with be by".split(
    " ",
  ),
);
const tokens = (s: string) =>
  s
    .toLowerCase()
    .match(/[a-z0-9]+/g)
    ?.filter((t) => !stop.has(t))
    .map((t) => (t.length > 4 ? t.replace(/s$/, "") : t)) || [];
export function retrieve(query: string, k: number, cutoff: number) {
  const docs = policies.map((p) => tokens(p.title + " " + p.text)),
    q = tokens(query);
  const idf = (t: string) =>
    Math.log(
      (docs.length + 1) / (1 + docs.filter((d) => d.includes(t)).length),
    ) + 1;
  const vec = (ts: string[]) =>
    Object.fromEntries(
      [...new Set(ts)].map((t) => [
        t,
        ts.filter((x) => x === t).length * idf(t),
      ]),
    );
  const qv = vec(q);
  const norm = (v: Record<string, number>) =>
    Math.sqrt(Object.values(v).reduce((s, x) => s + x * x, 0));
  return policies
    .map((p, i) => {
      const v = vec(docs[i]);
      return {
        ...p,
        similarity:
          Object.keys(qv).reduce((s, t) => s + qv[t] * (v[t] || 0), 0) /
          (norm(qv) * norm(v) || 1),
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .filter((p) => p.similarity >= cutoff && p.similarity > 0)
    .slice(0, k);
}
export function demandSeries(seed = 42) {
  const rand = rng(seed);
  return Array.from({ length: 36 }, (_, i) =>
    Math.round(
      90 + 2.2 * i + 13 * Math.sin((i * Math.PI) / 3) + (rand() - 0.5) * 20,
    ),
  );
}
export function forecast(data: number[], alpha = 0.5, beta = 0.2, steps = 6) {
  let level = data[0],
    trend = data[1] - data[0];
  for (let i = 1; i < data.length; i++) {
    const last = level;
    level = alpha * data[i] + (1 - alpha) * (level + trend);
    trend = beta * (level - last) + (1 - beta) * trend;
  }
  return Array.from({ length: steps }, (_, i) =>
    Math.max(0, level + (i + 1) * trend),
  );
}
export function backtest(data: number[], alpha: number, beta: number) {
  let error = 0,
    base = 0,
    n = 0;
  for (let i = 18; i < data.length; i++) {
    error += Math.abs(data[i] - forecast(data.slice(0, i), alpha, beta, 1)[0]);
    base += Math.abs(data[i] - data[i - 1]);
    n++;
  }
  return { mae: error / n, baseline: base / n };
}
export type Region = {
  x: number;
  y: number;
  w: number;
  h: number;
  area: number;
};
export function inspectPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  threshold: number,
  minArea: number,
) {
  const mask = new Uint8Array(width * height),
    seen = new Uint8Array(mask.length);
  let dark = 0;
  for (let i = 0; i < mask.length; i++) {
    const j = i * 4;
    const g = 0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2];
    if (g < threshold && data[j + 3] > 0) {
      mask[i] = 1;
      dark++;
    }
  }
  const regions: Region[] = [];
  const queue = new Int32Array(mask.length);
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue;
    let head = 0,
      tail = 1;
    queue[0] = start;
    seen[start] = 1;
    let minX = width,
      minY = height,
      maxX = 0,
      maxY = 0;
    while (head < tail) {
      const p = queue[head++],
        x = p % width,
        y = Math.floor(p / width);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      for (const next of [
        x > 0 ? p - 1 : -1,
        x < width - 1 ? p + 1 : -1,
        y > 0 ? p - width : -1,
        y < height - 1 ? p + width : -1,
      ]) {
        if (next >= 0 && mask[next] && !seen[next]) {
          seen[next] = 1;
          queue[tail++] = next;
        }
      }
    }
    if (tail >= minArea)
      regions.push({
        x: minX,
        y: minY,
        w: maxX - minX + 1,
        h: maxY - minY + 1,
        area: tail,
      });
  }
  return { regions, darkFraction: dark / mask.length, mask };
}
