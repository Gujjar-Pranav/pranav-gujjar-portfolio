export type Region = {
  x: number;
  y: number;
  w: number;
  h: number;
  area: number;
};
export function connectedRegions(
  mask: Uint8Array,
  w: number,
  h: number,
  minArea: number,
) {
  const marked = new Uint8Array(mask.length),
    queue = new Int32Array(mask.length),
    regions: Region[] = [];
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || marked[i]) continue;
    let head = 0,
      tail = 1,
      x0 = i % w,
      x1 = x0,
      y0 = Math.floor(i / w),
      y1 = y0;
    marked[i] = 1;
    queue[0] = i;
    while (head < tail) {
      const p = queue[head++],
        x = p % w,
        y = Math.floor(p / w);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
      for (const j of [
        x > 0 ? p - 1 : -1,
        x < w - 1 ? p + 1 : -1,
        y > 0 ? p - w : -1,
        y < h - 1 ? p + w : -1,
      ]) {
        if (j >= 0 && mask[j] && !marked[j]) {
          marked[j] = 1;
          queue[tail++] = j;
        }
      }
    }
    if (tail >= minArea)
      regions.push({
        x: x0,
        y: y0,
        w: x1 - x0 + 1,
        h: y1 - y0 + 1,
        area: tail,
      });
  }
  return regions.sort((a, b) => b.area - a.area);
}
export function frameMotion(
  previous: Uint8Array,
  current: Uint8Array,
  w: number,
  h: number,
  threshold: number,
  minArea: number,
) {
  if (previous.length !== current.length || current.length !== w * h)
    throw new Error("Frame dimensions differ");
  const raw = new Uint8Array(w * h);
  // Robust median brightness offset: moving high-contrast objects must not
  // cause the static background to be classified as motion.
  const histogram = new Uint32Array(511);
  for (let i = 0; i < raw.length; i++)
    histogram[current[i] - previous[i] + 255]++;
  let count = 0,
    shift = 0;
  for (let v = 0; v < histogram.length; v++) {
    count += histogram[v];
    if (count >= raw.length / 2) {
      shift = v - 255;
      break;
    }
  }
  for (let i = 0; i < raw.length; i++)
    raw[i] = Number(Math.abs(current[i] - previous[i] - shift) >= threshold);
  // A 3x3 majority filter rejects isolated noise.
  const mask = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      let c = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) c += raw[(y + dy) * w + x + dx];
      if (c >= 4) mask[y * w + x] = 1;
    }
  const regions = connectedRegions(mask, w, h, minArea);
  const changed = regions.reduce((s, r) => s + r.area, 0);
  return { regions, changed: changed / (w * h), globalShift: shift, mask };
}
export function grayscale(pixels: Uint8ClampedArray) {
  const out = new Uint8Array(pixels.length / 4);
  for (let i = 0; i < out.length; i++)
    out[i] = Math.round(
      0.299 * pixels[i * 4] +
        0.587 * pixels[i * 4 + 1] +
        0.114 * pixels[i * 4 + 2],
    );
  return out;
}
export type Track = Region & {
  id: number;
  cx: number;
  cy: number;
  speed: number;
  age: number;
  path: { x: number; y: number }[];
};
export function trackRegions(
  previous: Track[],
  regions: Region[],
  seconds: number,
  nextId: number,
  width: number,
  height: number,
) {
  const used = new Set<number>();
  const tracks: Track[] = [];
  for (const r of regions.slice(0, 20)) {
    const cx = r.x + r.w / 2,
      cy = r.y + r.h / 2;
    const distances = previous
      .map((p) => ({ p, d: Math.hypot(p.cx - cx, p.cy - cy) }))
      .filter(
        ({ p, d }) =>
          !used.has(p.id) &&
          d <
            Math.max(
              15,
              Math.min(width, height) * 0.18,
              Math.max(r.w, r.h, p.w, p.h) * 0.75,
            ),
      )
      .sort((a, b) => a.d - b.d);
    const match = distances[0]?.p;
    if (match) used.add(match.id);
    tracks.push({
      ...r,
      cx,
      cy,
      id: match?.id ?? nextId++,
      speed: match
        ? Math.hypot(cx - match.cx, cy - match.cy) / Math.max(seconds, 0.05)
        : 0,
      age: match ? match.age + 1 : 1,
      path: [...(match?.path ?? []), { x: cx, y: cy }].slice(-12),
    });
  }
  return { tracks, nextId };
}
