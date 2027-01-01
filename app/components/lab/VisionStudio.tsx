"use client";
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  ImagePlus,
  ScanLine,
  Layers,
  Square,
  Download,
  Play,
  Video,
  Activity,
} from "lucide-react";
import { VisionDemo } from "./Demos";
import TrackingStudio from "./TrackingStudio";
import {
  detectObjects,
  segmentImage,
  type SegmentOutput,
  type Detection,
  type SegBase,
} from "./visionModels";
import {
  frameMotion,
  grayscale,
  trackRegions,
  connectedRegions,
  type Track,
} from "./motionEngine";

const modes = [
  {
    id: "detect",
    label: "Object detection",
    icon: ScanLine,
    description: "Detect & count individual items",
  },
  {
    id: "segment",
    label: "Multi-object segmentation",
    icon: Layers,
    description: "Instance & semantic masks",
  },
  {
    id: "live",
    label: "Real-time movement",
    icon: Activity,
    description: "Body landmarks & object trajectories",
  },
  {
    id: "inspect",
    label: "Quality inspection",
    icon: Square,
    description: "Surface defect candidates",
  },
] as const;
const colors = [
  "#60e2ae",
  "#66b9ff",
  "#ffce66",
  "#ed99ff",
  "#ff927d",
  "#84eee5",
  "#f4a4bf",
];
const pct = (x: number) => (x * 100).toFixed(1) + "%";
function palette(i: number) {
  const h = (i * 137.508) % 360,
    s = 0.72,
    l = 0.55,
    c = (1 - Math.abs(2 * l - 1)) * s,
    x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
    m = l - c / 2;
  const rgb =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return rgb.map((v) => Math.round((v + m) * 255));
}
function copySource(
  c: HTMLCanvasElement,
  source: CanvasImageSource,
  w: number,
  h: number,
  max = 960,
) {
  const scale = Math.min(1, max / Math.max(w, h));
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(source, 0, 0, c.width, c.height);
}
function labelBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  color: string,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, w, h);
  ctx.font = "bold 13px system-ui";
  const tw = Math.min(ctx.canvas.width, ctx.measureText(text).width + 12);
  const lx = Math.max(0, Math.min(x, ctx.canvas.width - tw)),
    ly = Math.max(0, y - 21);
  ctx.fillStyle = color;
  ctx.fillRect(lx, ly, tw, 21);
  ctx.fillStyle = "#101b28";
  ctx.fillText(text, lx + 6, ly + 15, tw - 8);
}
function saveCanvas(c: HTMLCanvasElement | null, name: string) {
  if (!c) return;
  const a = document.createElement("a");
  a.download = name;
  a.href = c.toDataURL("image/png");
  a.click();
}
type SegResult = SegmentOutput & { base: SegBase };
function ImageStudio({ segment }: { segment: boolean }) {
  const input = useRef<HTMLCanvasElement>(null),
    output = useRef<HTMLCanvasElement>(null),
    generation = useRef(0),
    busyRef = useRef(false);
  const [busy, setBusy] = useState(false),
    [hasImage, setHasImage] = useState(false),
    [source, setSource] = useState(""),
    [error, setError] = useState(""),
    [status, setStatus] = useState("Choose a sample or upload an image"),
    [result, setResult] = useState(false);
  const [conf, setConf] = useState(0.5),
    [limit, setLimit] = useState(50),
    [base, setBase] = useState<SegBase>("panoptic"),
    [tiled, setTiled] = useState(false),
    [segThreshold, setSegThreshold] = useState(0.4),
    [opacity, setOpacity] = useState(0.58),
    [boxes, setBoxes] = useState<Detection[]>([]),
    [seg, setSeg] = useState<SegResult | null>(null),
    [latency, setLatency] = useState<number | null>(null),
    [focus, setFocus] = useState<number | null>(null);
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  function clear() {
    setResult(false);
    setSeg(null);
    setBoxes([]);
    setLatency(null);
    setFocus(null);
  }
  function paintMask(s: SegResult, alpha: number, selected: number | null) {
    const src = input.current,
      out = output.current;
    if (!src || !out) return;
    out.width = src.width;
    out.height = src.height;
    const g = out.getContext("2d")!;
    g.drawImage(src, 0, 0);
    const pixels = g.getImageData(0, 0, out.width, out.height);
    for (let y = 0; y < out.height; y++)
      for (let x = 0; x < out.width; x++) {
        const n =
          s.labels[
            Math.min(s.height - 1, Math.floor((y * s.height) / out.height)) *
              s.width +
              Math.min(s.width - 1, Math.floor((x * s.width) / out.width))
          ];
        if (n === 0 || (selected !== null && n !== selected)) continue;
        const color = palette(n),
          i = (y * out.width + x) * 4;
        for (let j = 0; j < 3; j++)
          pixels.data[i + j] = Math.round(
            pixels.data[i + j] * (1 - alpha) + color[j] * alpha,
          );
      }
    g.putImageData(pixels, 0, 0);
  }
  async function run() {
    if (busyRef.current || !input.current || !hasImage) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    clear();
    const id = ++generation.current;
    setStatus("Loading model and running inference…");
    try {
      const start = performance.now();
      const canvas = input.current;
      if (segment) {
        const s = await segmentImage(canvas, base, segThreshold);
        if (id !== generation.current) return;
        const next = { ...s, base };
        setSeg(next);
        paintMask(next, opacity, null);
      } else {
        const detections = await detectObjects(canvas, conf, limit, tiled);
        if (id !== generation.current) return;
        setBoxes(detections);
        const out = output.current!;
        out.width = canvas.width;
        out.height = canvas.height;
        const ctx = out.getContext("2d")!;
        ctx.drawImage(canvas, 0, 0);
        const classColors = new Map<string, string>();
        detections.forEach((d, i) => {
          const [x, y, w, h] = d.bbox;
          if (!classColors.has(d.class))
            classColors.set(d.class, colors[classColors.size % colors.length]);
          labelBox(
            ctx,
            x,
            y,
            w,
            h,
            `${i + 1}. ${d.class} ${Math.round(d.score * 100)}%`,
            classColors.get(d.class)!,
          );
        });
      }
      setLatency(performance.now() - start);
      setResult(true);
      setStatus("Inference complete");
    } catch (e) {
      if (id === generation.current) {
        setError(
          "Model could not load or run. Check network access, model hosting, or browser graphics support. " +
            (e instanceof Error ? e.message.slice(0, 140) : ""),
        );
        setStatus("Inference unavailable");
      }
    } finally {
      if (id === generation.current) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }
  async function load(file?: File, sample = "/lab/multi-object-sample.png") {
    if (busyRef.current || !input.current) return;
    if (
      file &&
      (!file.type.startsWith("image/") || file.size > 15 * 1024 * 1024)
    ) {
      setError("Choose JPEG, PNG or WebP under 15 MB.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError("");
    clear();
    const id = ++generation.current;
    try {
      if (file) {
        const b = await createImageBitmap(file);
        try {
          if (id === generation.current && input.current)
            copySource(input.current, b, b.width, b.height);
        } finally {
          b.close();
        }
      } else {
        const img = new Image();
        img.src = sample;
        await img.decode();
        if (id === generation.current && input.current)
          copySource(input.current, img, img.naturalWidth, img.naturalHeight);
      }
      if (id === generation.current) {
        setHasImage(true);
        setSource(
          file
            ? file.name
            : sample.includes("multi-object")
              ? "Office scene sample"
              : "Public-domain portrait",
        );
        setStatus("Image ready — run inference");
      }
    } catch {
      if (id === generation.current)
        setError("Could not open image. Try another JPEG or PNG.");
    } finally {
      if (id === generation.current) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }
  const counts = boxes.reduce<Record<string, number>>((a, b) => {
    a[b.class] = (a[b.class] ?? 0) + 1;
    return a;
  }, {});
  const classes = (() => {
    if (!seg) return [];
    const count = new Map<number, number>();
    seg.labels.forEach((v) => count.set(v, (count.get(v) ?? 0) + 1));
    return [...count]
      .map(([id, n]) => ({
        id,
        name: seg.entries.find((e) => e.id === id)?.name ?? "unassigned",
        score: seg.entries.find((e) => e.id === id)?.score ?? null,
        fraction: n / seg.labels.length,
        color: palette(id),
        regions:
          id === 0
            ? 0
            : seg.base === "panoptic"
              ? 1
              : connectedRegions(
                  Uint8Array.from(seg.labels, (v) => Number(v === id)),
                  seg.width,
                  seg.height,
                  Math.max(12, Math.floor(seg.labels.length * 0.0007)),
                ).length,
      }))
      .sort((a, b) => b.fraction - a.fraction);
  })();
  return (
    <div className="lab-studio">
      <p className="lab-problem">
        <strong>Use case:</strong>{" "}
        {segment
          ? "Separate individual recognized objects and background regions at pixel level using panoptic segmentation; switch to semantic models for class-based masks."
          : "Detect, label and count multiple items in one photo for inventory and visual inspection."}
      </p>
      <div className="lab-techbar">
        <span>{status}</span>
        <span>
          {segment
            ? base === "panoptic"
              ? "DETR ResNet-50 · panoptic"
              : `DeepLab v3 · ${base.toUpperCase()}`
            : "COCO-SSD · MobileNet V2"}
        </span>
      </div>
      <div className="lab-studio-actions">
        <button
          className="lab-action"
          disabled={busy}
          onClick={() => void load()}
        >
          <ImagePlus size={18} /> Office scene
        </button>
        <button
          className="lab-action"
          disabled={busy}
          onClick={() => void load(undefined, "/lab/person-sample.jpg")}
        >
          Portrait sample
        </button>
        <label className={"lab-action lab-file" + (busy ? " disabled" : "")}>
          Upload image
          <input
            type="file"
            disabled={busy}
            accept="image/*"
            onChange={(e) => {
              if (e.target.files?.[0]) void load(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
        <button
          className="lab-action primary"
          disabled={busy || !hasImage}
          onClick={() => void run()}
        >
          <Play size={17} /> {busy ? "Processing…" : "Run inference"}
        </button>
        <button
          className="lab-action"
          disabled={!result}
          onClick={() =>
            saveCanvas(
              output.current,
              segment ? "segmentation.png" : "detections.png",
            )
          }
        >
          <Download size={17} /> Save output
        </button>
      </div>
      <div className="lab-v2-controls">
        {segment ? (
          <>
            <label>
              Segmentation model
              <select
                value={base}
                disabled={busy}
                onChange={(e) => {
                  setBase(e.target.value as SegBase);
                  clear();
                }}
              >
                <option value="panoptic">DETR · individual object masks</option>
                <option value="ade20k">DeepLab ADE20K · 150 classes</option>
                <option value="pascal">DeepLab Pascal VOC · 20 objects</option>
              </select>
            </label>
            {base === "panoptic" && (
              <label className="lab-range">
                <span>
                  Minimum mask score{" "}
                  <strong>{Math.round(segThreshold * 100)}%</strong>
                </span>
                <input
                  type="range"
                  min=".2"
                  max=".9"
                  step=".05"
                  value={segThreshold}
                  disabled={busy}
                  onChange={(e) => {
                    setSegThreshold(Number(e.target.value));
                    clear();
                  }}
                />
              </label>
            )}
            <label className="lab-range">
              <span>
                Overlay opacity <strong>{Math.round(opacity * 100)}%</strong>
              </span>
              <input
                type="range"
                min=".2"
                max="1"
                step=".05"
                value={opacity}
                disabled={busy}
                onChange={(e) => {
                  const a = Number(e.target.value);
                  setOpacity(a);
                  if (seg) paintMask(seg, a, focus);
                }}
              />
            </label>
          </>
        ) : (
          <>
            <label className="lab-range">
              <span>
                Minimum detection score{" "}
                <strong>{Math.round(conf * 100)}%</strong>
              </span>
              <input
                type="range"
                min=".15"
                max=".9"
                step=".05"
                value={conf}
                disabled={busy}
                onChange={(e) => {
                  setConf(Number(e.target.value));
                  clear();
                }}
              />
            </label>
            <label>
              Maximum detections
              <select
                value={limit}
                disabled={busy}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  clear();
                }}
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </label>
            <label className="lab-v2-check">
              <input
                type="checkbox"
                checked={tiled}
                disabled={busy}
                onChange={(e) => {
                  setTiled(e.target.checked);
                  clear();
                }}
              />{" "}
              Detail scan: overlapping tiles for small objects
            </label>
          </>
        )}
      </div>
      {error && (
        <p className="lab-error" role="alert">
          {error}
        </p>
      )}
      <div className="lab-camera-grid">
        <figure>
          <figcaption>
            <span>Input</span>
            <small>{source}</small>
          </figcaption>
          <div className="lab-viewport">
            <canvas ref={input} hidden={!hasImage} />
            {!hasImage && (
              <div className="lab-empty">
                <ImagePlus size={32} /> Load the office scene or your own image
              </div>
            )}
          </div>
        </figure>
        <figure>
          <figcaption>
            <span>{segment ? "Semantic mask" : "Object predictions"}</span>
            <small>
              {result ? "Actual model output" : "Awaiting inference"}
            </small>
          </figcaption>
          <div className="lab-viewport">
            <canvas ref={output} hidden={!result} />
            {!result && (
              <div className="lab-empty">
                <ScanLine size={32} />
                {busy ? "Running inference…" : "No result yet"}
              </div>
            )}
          </div>
        </figure>
      </div>
      <div className="lab-metrics">
        <div>
          <span>
            {segment
              ? base === "panoptic"
                ? "Individual masks"
                : "Non-background classes"
              : "Objects detected"}
          </span>
          <strong>
            {result
              ? segment
                ? classes.filter((c) => c.id !== 0).length
                : boxes.length
              : "—"}
          </strong>
        </div>
        <div>
          <span>{segment ? "Foreground coverage" : "Distinct classes"}</span>
          <strong>
            {result
              ? segment
                ? pct(1 - (classes.find((c) => c.id === 0)?.fraction ?? 0))
                : Object.keys(counts).length
              : "—"}
          </strong>
        </div>
        <div>
          <span>Analysis time</span>
          <strong>
            {latency === null ? "—" : Math.round(latency) + " ms"}
          </strong>
          <small>Includes initial load if uncached</small>
        </div>
      </div>
      {result && segment && seg && (
        <div className="lab-result-card">
          <h3>Segmented masks & pixel coverage</h3>
          <p>
            Click an individual mask or class to isolate it. Panoptic mode
            separates individual object masks; semantic mode labels regions by
            class.
          </p>
          <div className="lab-v2-pills">
            <button
              className="lab-action"
              aria-pressed={focus === null}
              onClick={() => {
                setFocus(null);
                paintMask(seg, opacity, null);
              }}
            >
              Show all
            </button>
            {classes
              .filter((c) => c.id !== 0)
              .map((c) => (
                <button
                  className="lab-action"
                  key={c.id}
                  aria-pressed={focus === c.id}
                  onClick={() => {
                    setFocus(c.id);
                    paintMask(seg, opacity, c.id);
                  }}
                >
                  <i style={{ background: `rgb(${c.color.join(",")})` }} />
                  {base === "panoptic" ? `#${c.id} ` : ""}
                  {c.name} · {pct(c.fraction)}{" "}
                  {c.score !== null
                    ? `· score ${pct(c.score)}`
                    : `· ${c.regions} regions`}
                </button>
              ))}
          </div>
        </div>
      )}
      {result && !segment && (
        <div className="lab-result-card">
          <h3>Detected object inventory</h3>
          {boxes.length ? (
            <>
              <div className="lab-inventory">
                {Object.entries(counts).map(([name, n]) => (
                  <span key={name}>
                    {name} <strong>× {n}</strong>
                  </span>
                ))}
              </div>
              <div className="lab-v2-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Class</th>
                      <th>Score</th>
                      <th>Bounding box (px)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boxes.map((d, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{d.class}</td>
                        <td>{pct(d.score)}</td>
                        <td>{d.bbox.map((v) => Math.round(v)).join(", ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p>
              No supported object exceeded the score threshold. Lower it or use
              a clearer image.
            </p>
          )}
        </div>
      )}
      <details className="lab-technical">
        <summary>What the output means</summary>
        <p>
          {segment
            ? "DETR panoptic segmentation returns separate masks for detected object instances and scene regions; DeepLab alternatives assign semantic classes and may merge touching objects. Unrecognized or occluded objects may be missed."
            : "COCO-SSD returns individual detections from its trained class vocabulary. A low threshold increases recall at the cost of false positives; occlusion and small objects can reduce detection quality. Detail scan runs overlapping crops and class-aware IoU deduplication. It can recover smaller objects but can also add false positives. Scores are model scores, not measured accuracy."}{" "}
          External pretrained weights download on first use. Images are
          processed locally.
        </p>
      </details>
    </div>
  );
}

function MotionStudio() {
  const canvas = useRef<HTMLCanvasElement>(null),
    video = useRef<HTMLVideoElement>(null),
    stream = useRef<MediaStream | null>(null),
    url = useRef<string | null>(null),
    generation = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    activeRef = useRef(false),
    previous = useRef<Uint8Array | null>(null),
    tracks = useRef<Track[]>([]),
    id = useRef(1),
    last = useRef(0),
    settings = useRef({ threshold: 22, min: 35 });
  const [threshold, setThreshold] = useState(22),
    [min, setMin] = useState(35),
    [active, setActive] = useState(false),
    [source, setSource] = useState(""),
    [status, setStatus] = useState("Ready"),
    [error, setError] = useState(""),
    [metrics, setMetrics] = useState({
      motion: 0,
      regions: 0,
      fps: 0,
      frames: 0,
      peak: 0,
      ids: 0,
    }),
    [list, setList] = useState<Track[]>([]);
  function cleanup() {
    generation.current++;
    activeRef.current = false;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (video.current) {
      video.current.pause();
      video.current.srcObject = null;
      video.current.removeAttribute("src");
      video.current.load();
    }
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
    previous.current = null;
    tracks.current = [];
    last.current = 0;
  }
  useEffect(() => () => cleanup(), []);
  function stop() {
    cleanup();
    setActive(false);
    setStatus("Stopped");
  }
  function startLoop(kind: "sample" | "camera" | "video", token: number) {
    const c = canvas.current;
    if (!c) return;
    const work = document.createElement("canvas");
    work.width = 320;
    work.height = 180;
    const ctx = work.getContext("2d", { willReadFrequently: true })!,
      g = c.getContext("2d")!;
    c.width = 640;
    c.height = 360;
    let frame = 0,
      peak = 0;
    const begun = performance.now();
    id.current = 1;
    previous.current = null;
    tracks.current = [];
    const tick = () => {
      if (token !== generation.current) return;
      const now = performance.now(),
        t = (now - begun) / 1000;
      if (kind === "sample") {
        ctx.fillStyle = "#26364c";
        ctx.fillRect(0, 0, 320, 180);
        ctx.strokeStyle = "#425572";
        for (let x = 0; x < 320; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, 180);
          ctx.stroke();
        }
        // Known moving regions, generated as input frames; predictions are computed below.
        ctx.fillStyle = "#f3cb68";
        ctx.fillRect(20 + (110 * (1 + Math.sin(t * 0.75))) / 2, 35, 38, 27);
        ctx.fillStyle = "#5ff0cf";
        ctx.beginPath();
        ctx.arc(
          230 + 45 * Math.sin(t * 0.9),
          105 + 33 * Math.sin(t * 0.7),
          18,
          0,
          2 * Math.PI,
        );
        ctx.fill();
        ctx.fillStyle = "#f4f4f4";
        ctx.fillRect(125, 142, 40, 20);
      } else {
        const v = video.current;
        if (!v || v.readyState < 2) {
          timer.current = setTimeout(tick, 80);
          return;
        }
        if (kind === "video" && v.ended) {
          stop();
          setStatus("Video complete");
          return;
        }
        ctx.fillStyle = "#142135";
        ctx.fillRect(0, 0, 320, 180);
        const scale = Math.min(320 / v.videoWidth, 180 / v.videoHeight),
          w = v.videoWidth * scale,
          h = v.videoHeight * scale;
        ctx.drawImage(v, (320 - w) / 2, (180 - h) / 2, w, h);
      }
      const gray = grayscale(ctx.getImageData(0, 0, 320, 180).data);
      g.drawImage(work, 0, 0, 640, 360);
      if (previous.current) {
        const delta = Math.max(0.01, (now - last.current) / 1000);
        const motion = frameMotion(
          previous.current,
          gray,
          320,
          180,
          settings.current.threshold,
          settings.current.min,
        );
        const next = trackRegions(
          tracks.current,
          motion.regions,
          delta,
          id.current,
          320,
          180,
        );
        tracks.current = next.tracks;
        id.current = next.nextId;
        const overlay = g.getImageData(0, 0, 640, 360);
        for (let y = 0; y < 360; y++)
          for (let x = 0; x < 640; x++)
            if (motion.mask[Math.floor(y / 2) * 320 + Math.floor(x / 2)]) {
              const i = (y * 640 + x) * 4;
              overlay.data[i] = Math.round(overlay.data[i] * 0.4 + 255 * 0.6);
              overlay.data[i + 1] = Math.round(
                overlay.data[i + 1] * 0.4 + 170 * 0.6,
              );
              overlay.data[i + 2] = Math.round(
                overlay.data[i + 2] * 0.4 + 30 * 0.6,
              );
            }
        g.putImageData(overlay, 0, 0);
        tracks.current.forEach((r, i) => {
          const color = colors[i % colors.length];
          labelBox(
            g,
            r.x * 2,
            r.y * 2,
            r.w * 2,
            r.h * 2,
            `Motion #${r.id}`,
            color,
          );
          g.strokeStyle = color;
          g.beginPath();
          r.path.forEach((p, k) =>
            k ? g.lineTo(p.x * 2, p.y * 2) : g.moveTo(p.x * 2, p.y * 2),
          );
          g.stroke();
        });
        peak = Math.max(peak, motion.changed);
        frame++;
        if (frame % 2 === 0) {
          setMetrics({
            motion: motion.changed,
            regions: motion.regions.length,
            fps: 1 / delta,
            frames: frame,
            peak,
            ids: id.current - 1,
          });
          setList([...tracks.current]);
        }
      }
      previous.current = gray;
      last.current = now;
      timer.current = setTimeout(tick, 80);
    };
    tick();
  }
  async function start(kind: "sample" | "camera" | "video", file?: File) {
    cleanup();
    const token = ++generation.current;
    setError("");
    setMetrics({ motion: 0, regions: 0, fps: 0, frames: 0, peak: 0, ids: 0 });
    setList([]);
    setSource(kind);
    setActive(true);
    activeRef.current = true;
    setStatus("Starting…");
    try {
      if (kind === "camera") {
        if (!navigator.mediaDevices?.getUserMedia)
          throw new Error(
            "Camera requires HTTPS or localhost and browser permission.",
          );
        const s = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 360 } },
          audio: false,
        });
        if (generation.current !== token) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream.current = s;
        video.current!.srcObject = s;
        await video.current!.play();
      } else if (kind === "video") {
        if (
          !file ||
          !file.type.startsWith("video/") ||
          file.size > 150 * 1024 * 1024
        )
          throw new Error("Select a video under 150 MB.");
        url.current = URL.createObjectURL(file);
        video.current!.src = url.current;
        await video.current!.play();
      }
      if (generation.current !== token) return;
      setStatus("Analyzing motion in real time");
      startLoop(kind, token);
    } catch (e) {
      if (token === generation.current) {
        cleanup();
        setActive(false);
        setError(e instanceof Error ? e.message : "Video could not start");
        setStatus("Unavailable");
      }
    }
  }
  return (
    <div className="lab-studio">
      <p className="lab-problem">
        <strong>Use case:</strong> Stationary-camera monitoring, movement events
        and approximate region trajectories. This is actual inter-frame motion
        detection rather than repeated still-image object detection.
      </p>
      <div className="lab-techbar">
        <span>{status}</span>
        <span>Frame difference · noise filter · region association</span>
      </div>
      <div className="lab-studio-actions">
        <button
          className="lab-action primary"
          onClick={() => void start("camera")}
          disabled={active}
        >
          <Camera size={17} /> Start webcam
        </button>
        <label className={"lab-action lab-file" + (active ? " disabled" : "")}>
          <Video size={17} /> Upload video
          <input
            disabled={active}
            type="file"
            accept="video/*"
            onChange={(e) => {
              if (e.target.files?.[0]) void start("video", e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
        <button
          className="lab-action"
          disabled={active}
          onClick={() => void start("sample")}
        >
          <Play size={17} /> Run motion test
        </button>
        <button className="lab-action" disabled={!active} onClick={stop}>
          <Square size={17} /> Stop
        </button>
      </div>
      <div className="lab-v2-controls">
        <label className="lab-range">
          <span>
            Pixel difference threshold <strong>{threshold}</strong>
          </span>
          <input
            type="range"
            min="8"
            max="65"
            value={threshold}
            onChange={(e) => {
              const n = Number(e.target.value);
              setThreshold(n);
              settings.current.threshold = n;
            }}
          />
        </label>
        <label className="lab-range">
          <span>
            Minimum motion region (px) <strong>{min}</strong>
          </span>
          <input
            type="range"
            min="10"
            max="200"
            value={min}
            onChange={(e) => {
              const n = Number(e.target.value);
              setMin(n);
              settings.current.min = n;
            }}
          />
        </label>
      </div>
      {error && (
        <p className="lab-error" role="alert">
          {error}
        </p>
      )}
      <video ref={video} muted playsInline style={{ display: "none" }} />
      <div className="lab-camera-grid lab-v2-wide">
        <figure>
          <figcaption>
            <span>Movement analysis</span>
            <small>
              {source === "sample"
                ? "Generated test input"
                : source || "Awaiting input"}
            </small>
          </figcaption>
          <div className="lab-viewport">
            <canvas ref={canvas} hidden={!source} />
            {!source && (
              <div className="lab-empty">
                <Activity size={32} /> Start a camera, upload video, or run a
                motion test
              </div>
            )}
          </div>
        </figure>
      </div>
      <div className="lab-metrics">
        <div>
          <span>Motion area</span>
          <strong>{pct(metrics.motion)}</strong>
          <small>Changed pixels in accepted regions</small>
        </div>
        <div>
          <span>Motion regions</span>
          <strong>{metrics.regions}</strong>
          <small>Per processed frame</small>
        </div>
        <div>
          <span>Processing rate</span>
          <strong>{metrics.fps.toFixed(1)} fps</strong>
          <small>{metrics.frames} analyzed frames</small>
        </div>
        <div>
          <span>Peak movement</span>
          <strong>{pct(metrics.peak)}</strong>
          <small>During this session</small>
        </div>
      </div>
      {list.length > 0 && (
        <div className="lab-result-card">
          <h3>Current motion tracks</h3>
          <div className="lab-v2-scroll">
            <table>
              <thead>
                <tr>
                  <th>Track</th>
                  <th>Area (analysis px)</th>
                  <th>Center velocity (px/s)</th>
                  <th>Age (frames)</th>
                </tr>
              </thead>
              <tbody>
                {list.map((x) => (
                  <tr key={x.id}>
                    <td>#{x.id}</td>
                    <td>{x.area}</td>
                    <td>{x.speed.toFixed(1)}</td>
                    <td>{x.age}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <details className="lab-technical">
        <summary>Motion model limitations</summary>
        <p>
          Yellow pixels mark actual temporal changes after a global brightness
          adjustment. Region IDs are approximate associations, not person
          identity, unique object counts or physical speed. A moved camera,
          shadows, occlusions and low contrast can create false results; use a
          static camera. Test mode is deliberately synthetic, but all processing
          is real.
        </p>
      </details>
    </div>
  );
}
export default function VisionStudio() {
  const [mode, setMode] = useState<(typeof modes)[number]["id"]>("detect");
  return (
    <div>
      <div className="lab-mode-grid" aria-label="Vision experiments">
        {modes.map((m) => (
          <button
            key={m.id}
            aria-pressed={mode === m.id}
            onClick={() => setMode(m.id)}
          >
            <m.icon size={21} />
            <span>
              <strong>{m.label}</strong>
              <small>{m.description}</small>
            </span>
          </button>
        ))}
      </div>
      {mode === "inspect" ? (
        <VisionDemo />
      ) : mode === "live" ? (
        <TrackingStudio />
      ) : (
        <ImageStudio key={mode} segment={mode === "segment"} />
      )}
    </div>
  );
}
