export type Point = { x: number; y: number; z?: number; visibility?: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Observation = {
  box: Box;
  label: string;
  score: number;
  landmarks?: Point[];
};
export type Subject = Observation & {
  id: number;
  last: number;
  first: number;
  vx: number;
  vy: number;
  speed: number;
  path: Point[];
  matches: number;
  missed: number;
  side: number;
  crossings: number;
  reps: number;
  phase: "unknown" | "standing" | "lowered";
  stable: number;
  kneeHistory: { t: number; angle: number }[];
  kneeMin: number | null;
  kneeMax: number | null;
};
export type Tracker = {
  tracks: Subject[];
  nextId: number;
  crossings: number;
  count: number;
};
export const emptyTracker = (): Tracker => ({
  tracks: [],
  nextId: 1,
  crossings: 0,
  count: 0,
});
export const center = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
export function iou(a: Box, b: Box) {
  const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return (x * y) / Math.max(1e-9, a.w * a.h + b.w * b.h - x * y);
}
const visible = (p: Point | undefined) =>
  !!p &&
  Number.isFinite(p.x + p.y) &&
  p.x >= 0 &&
  p.x <= 1 &&
  p.y >= 0 &&
  p.y <= 1 &&
  (p.visibility ?? 1) >= 0.55;
export function angle(
  a: Point | undefined,
  b: Point | undefined,
  c: Point | undefined,
  aspect = 1,
): number | null {
  if (!visible(a) || !visible(b) || !visible(c)) return null;
  const u = [(a!.x - b!.x) * aspect, a!.y - b!.y],
    v = [(c!.x - b!.x) * aspect, c!.y - b!.y];
  const denom = Math.hypot(...u) * Math.hypot(...v);
  if (denom < 1e-6) return null;
  return (
    (Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / denom))) *
      180) /
    Math.PI
  );
}
export function poseStats(p: Point[], aspect = 1) {
  const leftKnee = angle(p[23], p[25], p[27], aspect),
    rightKnee = angle(p[24], p[26], p[28], aspect);
  const knees = [leftKnee, rightKnee].filter((v): v is number => v !== null);
  const leftHip = angle(p[11], p[23], p[25], aspect);
  const rightHip = angle(p[12], p[24], p[26], aspect);
  const trunks = [
    [11, 23],
    [12, 24],
  ]
    .filter(([a, b]) => visible(p[a]) && visible(p[b]))
    .map(
      ([a, b]) =>
        (Math.atan2(
          Math.abs((p[a].x - p[b].x) * aspect),
          Math.max(0.0001, p[b].y - p[a].y),
        ) *
          180) /
        Math.PI,
    );
  return {
    leftKnee,
    rightKnee,
    leftHip,
    rightHip,
    trunk: trunks.length
      ? trunks.reduce((sum, x) => sum + x, 0) / trunks.length
      : null,
    leftElbow: angle(p[11], p[13], p[15], aspect),
    rightElbow: angle(p[12], p[14], p[16], aspect),
    knee: knees.length ? Math.min(...knees) : null,
    visible: p.filter(visible).length,
  };
}
export function poseBox(p: Point[]): Box | null {
  const points = p.filter(visible);
  if (points.length < 5) return null;
  const x = Math.max(0, Math.min(...points.map((p) => p.x)) - 0.025),
    y = Math.max(0, Math.min(...points.map((p) => p.y)) - 0.025);
  return {
    x,
    y,
    w: Math.max(
      0.03,
      Math.min(1, Math.max(...points.map((p) => p.x)) + 0.025) - x,
    ),
    h: Math.max(
      0.03,
      Math.min(1, Math.max(...points.map((p) => p.y)) + 0.025) - y,
    ),
  };
}
// Detection association is class-aware and uses predicted position and IoU.
// Tracks are kept for up to 1.2s but never rendered as live detections during misses.
export function updateTracker(
  state: Tracker,
  obs: Observation[],
  time: number,
  aspect: number,
  line: number,
  axis: "x" | "y" = "x",
): Tracker {
  const old = state.tracks.filter((t) => time - t.last <= 1.2);
  const candidates: { oi: number; ti: number; cost: number }[] = [];
  old.forEach((t, ti) =>
    obs.forEach((o, oi) => {
      if (t.label !== o.label) return;
      const dt = Math.max(0.01, Math.min(0.7, time - t.last));
      const predicted = {
        ...t.box,
        x: t.box.x + t.vx * dt,
        y: t.box.y + t.vy * dt,
      };
      const p = center(predicted),
        q = center(o.box);
      const d = Math.hypot((p.x - q.x) * aspect, p.y - q.y);
      const scale = Math.max(
        0.05,
        Math.hypot(t.box.w * aspect, t.box.h),
        Math.hypot(o.box.w * aspect, o.box.h),
      );
      const overlap = iou(predicted, o.box),
        ratio =
          Math.max(t.box.w * t.box.h, o.box.w * o.box.h) /
          Math.max(0.00001, Math.min(t.box.w * t.box.h, o.box.w * o.box.h));
      if (
        ratio < 6 &&
        (overlap > 0.08 || d < Math.min(0.25, scale * 0.75 + 0.025))
      )
        candidates.push({ oi, ti, cost: d / scale + 1 - overlap });
    }),
  );
  candidates.sort((a, b) => a.cost - b.cost);
  const matches = new Map<number, Subject>(),
    used = new Set<number>();
  for (const c of candidates)
    if (!matches.has(c.oi) && !used.has(c.ti)) {
      matches.set(c.oi, old[c.ti]);
      used.add(c.ti);
    }
  let nextId = state.nextId,
    crossings = state.crossings,
    count = state.count;
  const tracks = obs.map((o, i) => {
    const p = matches.get(i),
      q = center(o.box),
      prev = p ? center(p.box) : q,
      dt = p ? Math.max(0.035, time - p.last) : 1;
    const vx = p?.matches ? 0.45 * p.vx + (0.55 * (q.x - prev.x)) / dt : 0,
      vy = p?.matches ? 0.45 * p.vy + (0.55 * (q.y - prev.y)) / dt : 0;
    const speed = Math.hypot(vx * aspect, vy);
    const side = q[axis] < line - 0.025 ? -1 : q[axis] > line + 0.025 ? 1 : 0;
    let crossed = p?.crossings ?? 0;
    if (p && side && p.side && side !== p.side && p.matches >= 2) {
      crossed++;
      crossings++;
    }
    const t: Subject = {
      ...o,
      id: p?.id ?? nextId++,
      first: p?.first ?? time,
      last: time,
      vx,
      vy,
      speed,
      path: [...(p?.path ?? []), q].slice(-40),
      matches: (p?.matches ?? 0) + 1,
      missed: 0,
      side: side || p?.side || 0,
      crossings: crossed,
      reps: p?.reps ?? 0,
      phase: p?.missed ? "unknown" : (p?.phase ?? "unknown"),
      stable: p?.missed ? 0 : (p?.stable ?? 0),
      kneeHistory: p?.kneeHistory ?? [],
      kneeMin: p?.kneeMin ?? null,
      kneeMax: p?.kneeMax ?? null,
    };
    if (t.matches === 2) count++;
    return t;
  });
  old.forEach((p, i) => {
    if (!used.has(i)) tracks.push({ ...p, missed: p.missed + 1 });
  });
  return { tracks, nextId, crossings, count };
}
export function updateRep(t: Subject, aspect: number): Subject {
  const knee = t.landmarks ? poseStats(t.landmarks, aspect).knee : null;
  if (knee === null) return { ...t, phase: "unknown", stable: 0 }; // no guessing during occlusions
  t = {
    ...t,
    kneeHistory: [...t.kneeHistory, { t: t.last, angle: knee }]
      .filter((x) => t.last - x.t <= 15)
      .slice(-150),
    kneeMin: t.kneeMin === null ? knee : Math.min(t.kneeMin, knee),
    kneeMax: t.kneeMax === null ? knee : Math.max(t.kneeMax, knee),
  };
  const next = knee >= 155 ? "standing" : knee <= 110 ? "lowered" : null;
  if (
    !next ||
    next === t.phase ||
    (t.phase === "unknown" && next === "lowered")
  )
    return { ...t, stable: 0 };
  const stable = t.stable + 1;
  if (stable < 2) return { ...t, stable };
  return {
    ...t,
    phase: next,
    stable: 0,
    reps: t.reps + Number(t.phase === "lowered" && next === "standing"),
  };
}
