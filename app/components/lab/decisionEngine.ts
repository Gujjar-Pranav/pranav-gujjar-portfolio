import { claims, train, evaluate, demandSeries, type Claim } from "./engine";
export type SeriesRow = { period: string; demand: number };
export const forecastSample: SeriesRow[] = demandSeries(42).map(
  (demand, i) => ({ period: "Period " + (i + 1), demand }),
);
export function seriesCsv(rows: SeriesRow[]) {
  return ["period,demand", ...rows.map((r) => r.period + "," + r.demand)].join(
    "\n",
  );
}
export function parseSeries(csv: string): SeriesRow[] {
  const lines = csv
    .trim()
    .split(/\r?\n/)
    .filter((s) => s.trim());
  if (
    lines[0]?.trim().toLowerCase() !== "period,demand" ||
    lines.length < 21 ||
    lines.length > 1001
  )
    throw new Error(
      "Use header period,demand and 20–1000 regularly spaced observations in chronological order.",
    );
  const labels = new Set<string>();
  return lines.slice(1).map((l, i) => {
    const a = l.split(",").map((v) => v.trim());
    const demand = Number(a[1]);
    if (
      a.length !== 2 ||
      !a[0] ||
      !a[1] ||
      !Number.isFinite(demand) ||
      demand < 0 ||
      demand > 1e9 ||
      labels.has(a[0])
    )
      throw new Error("Invalid or duplicate period on row " + (i + 2));
    labels.add(a[0]);
    return { period: a[0], demand };
  });
}
export type ForecastMethod = "naive" | "seasonal" | "moving" | "trend";
export const methodNames: Record<ForecastMethod, string> = {
  naive: "Last value",
  seasonal: "Seasonal naive",
  moving: "Moving average (3)",
  trend: "Linear trend",
};
export const methods = Object.keys(methodNames) as ForecastMethod[];
export function predictSeries(
  y: number[],
  h: number,
  method: ForecastMethod,
  season: number,
) {
  if (!y.length || h < 1) throw new Error("No forecast input");
  let slope = 0,
    intercept = 0;
  const n = y.length;
  if (method === "trend") {
    const xbar = (n - 1) / 2,
      ybar = y.reduce((a, b) => a + b, 0) / n;
    let co = 0,
      va = 0;
    for (let i = 0; i < n; i++) {
      co += (i - xbar) * (y[i] - ybar);
      va += (i - xbar) ** 2;
    }
    slope = va ? co / va : 0;
    intercept = ybar - slope * xbar;
  }
  if (method === "seasonal" && season > n)
    throw new Error("Season exceeds training window");
  const window = y.slice(-3);
  return Array.from({ length: h }, (_, i) =>
    Math.max(
      0,
      method === "naive"
        ? y[n - 1]
        : method === "seasonal"
          ? y[n - season + (i % season)]
          : method === "moving"
            ? window.reduce((a, b) => a + b, 0) / window.length
            : intercept + slope * (n + i),
    ),
  );
}
export function forecastMetrics(actual: number[], pred: number[]) {
  if (actual.length !== pred.length || !actual.length)
    throw new Error("Evaluation lengths differ");
  const error = actual.map((a, i) => a - pred[i]),
    mae = error.reduce((a, b) => a + Math.abs(b), 0) / error.length,
    rmse = Math.sqrt(error.reduce((a, b) => a + b * b, 0) / error.length),
    sum = actual.reduce((a, b) => a + b, 0);
  return {
    mae,
    rmse,
    wape: sum > 0 ? error.reduce((a, b) => a + Math.abs(b), 0) / sum : null,
    bias: error.reduce((a, b) => a + b, 0) / error.length,
  };
}
export function forecastRun(
  rows: SeriesRow[],
  method: ForecastMethod | "auto",
  season: number,
  horizon: number,
) {
  const y = rows.map((r) => r.demand),
    n = y.length,
    trainEnd = Math.floor(n * 0.6),
    valEnd = Math.floor(n * 0.8),
    train = y.slice(0, trainEnd),
    val = y.slice(trainEnd, valEnd),
    test = y.slice(valEnd);
  if (season > train.length)
    throw new Error("Season is longer than training set");
  const compare = methods
    .map((m) => ({
      method: m,
      ...forecastMetrics(val, predictSeries(train, val.length, m, season)),
    }))
    .sort((a, b) => a.mae - b.mae);
  const chosen = method === "auto" ? compare[0].method : method;
  const testPred = predictSeries(
      y.slice(0, valEnd),
      test.length,
      chosen,
      season,
    ),
    future = predictSeries(y, horizon, chosen, season);
  return {
    compare,
    chosen,
    trainEnd,
    valEnd,
    test,
    testPred,
    testMetrics: forecastMetrics(test, testPred),
    future,
  };
}
export type BatchRow = Omit<Claim, "label"> & { label: number | null };
export function batchCsv(rows: BatchRow[]) {
  return [
    "amount,repeats,missing,mismatch,label",
    ...rows.map((r) =>
      [
        r.amount.toFixed(5),
        r.repeats.toFixed(5),
        r.missing,
        r.mismatch,
        r.label ?? "",
      ].join(","),
    ),
  ].join("\n");
}
export function parseBatch(text: string): BatchRow[] {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((s) => s.trim());
  if (
    lines[0]?.trim().toLowerCase() !==
      "amount,repeats,missing,mismatch,label" ||
    lines.length < 11 ||
    lines.length > 3001
  )
    throw new Error(
      "Provide 10–3000 rows with header amount,repeats,missing,mismatch,label.",
    );
  return lines.slice(1).map((l, i) => {
    const a = l.split(",").map((x) => x.trim());
    if (a.length !== 5 || a.slice(0, 4).some((x) => !x.length))
      throw new Error("Invalid row " + (i + 2));
    const [amount, repeats, missing, mismatch] = a.slice(0, 4).map(Number),
      label = a[4] === "" ? null : Number(a[4]);
    if (
      ![amount, repeats].every((n) => Number.isFinite(n) && n >= 0 && n <= 1) ||
      ![missing, mismatch].every((n) => n === 0 || n === 1) ||
      (label !== null && label !== 0 && label !== 1)
    )
      throw new Error("Invalid normalized features or label on row " + (i + 2));
    return { amount, repeats, missing, mismatch, label };
  });
}
export const featureNames = [
  "amount",
  "repeats",
  "missing",
  "mismatch",
] as const;
export function distribution(
  rows: BatchRow[],
  feature: (typeof featureNames)[number],
) {
  const bins = feature === "missing" || feature === "mismatch" ? 2 : 5,
    counts = Array(bins).fill(0) as number[];
  rows.forEach((r) => {
    const v = r[feature];
    counts[Math.min(bins - 1, Math.floor(v * bins))]++;
  });
  return counts.map((c) => (c + 0.5) / (rows.length + 0.5 * bins));
}
export function psi(ref: number[], live: number[]) {
  return ref.reduce((s, p, i) => s + (live[i] - p) * Math.log(live[i] / p), 0);
}
export function f1(m: ReturnType<typeof evaluate>) {
  return (2 * m.precision * m.recall) / (m.precision + m.recall || 1);
}
export function labeled(rows: BatchRow[]): Claim[] {
  return rows.filter((r): r is Claim => r.label !== null);
}
export const baselineTraining = () => claims(17, 800);
export const baselineReference = () => claims(91, 400);
export function monitorRun(
  champion: number[],
  reference: Claim[],
  batch: BatchRow[],
  threshold: number,
) {
  const distributions = featureNames.map((feature) => {
    const ref = distribution(reference, feature),
      live = distribution(batch, feature);
    return { feature, ref, live, psi: psi(ref, live) };
  });
  const current = labeled(batch),
    refMetrics = evaluate(reference, champion, threshold),
    liveMetrics = current.length
      ? evaluate(current, champion, threshold)
      : null;
  return {
    distributions,
    refMetrics,
    liveMetrics,
    labeledCount: current.length,
    alerts: distributions.filter((d) => d.psi >= 0.25).length,
    watch: distributions.filter((d) => d.psi >= 0.1).length,
  };
}
export function retrainCandidate(
  champion: number[],
  batch: BatchRow[],
  threshold: number,
) {
  const eligible = labeled(batch);
  if (eligible.length < 50)
    throw new Error(
      "At least 50 labeled rows are needed for the challenger experiment.",
    );
  const cut = Math.floor(eligible.length * 0.65),
    training = eligible.slice(0, cut),
    holdout = eligible.slice(cut);
  if (
    new Set(training.map((r) => r.label)).size < 2 ||
    new Set(holdout.map((r) => r.label)).size < 2
  )
    throw new Error("Both label classes are needed in training and holdout.");
  const candidate = train(training),
    old = evaluate(holdout, champion, threshold),
    next = evaluate(holdout, candidate, threshold);
  return {
    old,
    next,
    oldF1: f1(old),
    newF1: f1(next),
    training: training.length,
    holdout: holdout.length,
    pass: f1(next) > f1(old) + 0.01 && next.recall >= old.recall - 0.02,
  };
}
