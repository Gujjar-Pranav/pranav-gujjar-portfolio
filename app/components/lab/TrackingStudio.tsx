"use client";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Camera,
  Video,
  Play,
  Square,
  Download,
  ScanLine,
  PersonStanding,
} from "lucide-react";
import type { PoseLandmarker, ObjectDetector } from "@mediapipe/tasks-vision";
import {
  emptyTracker,
  updateTracker,
  updateRep,
  poseBox,
  poseStats,
  type Observation,
  type Subject,
  type Tracker,
  type Point,
} from "./trackingEngine";

type Mode = "pose" | "objects";
type Source = "camera" | "sample" | "upload";
const colors = [
  "#52f0bc",
  "#69c4ff",
  "#ffe277",
  "#ff99bd",
  "#bba8ff",
  "#fba579",
];
const links = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
  [27, 29],
  [29, 31],
  [28, 30],
  [30, 32],
  [15, 17],
  [15, 19],
  [15, 21],
  [16, 18],
  [16, 20],
  [16, 22],
  [0, 7],
  [0, 8],
];
const show = (x: number | null) => (x === null ? "—" : Math.round(x) + "°");
const mean = (arr: number[]) =>
  arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
// MediaPipe's WASM bridge emits this informational startup line via stderr.
// Next.js dev treats console.error as an application error. Route only the
// exact benign INFO message to console.info; all actual errors pass through.
let poseLogScopes = 0;
let restorePoseLog: (() => void) | undefined;
function enterPoseInfoScope() {
  if (poseLogScopes++ === 0) {
    const previous = console.error;
    const route = (...args: unknown[]) => {
      if (
        args.length === 1 &&
        typeof args[0] === "string" &&
        args[0].trim() ===
          "INFO: Created TensorFlow Lite XNNPACK delegate for CPU."
      )
        console.info(args[0]);
      else previous.apply(console, args);
    };
    console.error = route;
    restorePoseLog = () => {
      if (console.error === route) console.error = previous;
    };
  }
  return () => {
    if (--poseLogScopes === 0) {
      restorePoseLog?.();
      restorePoseLog = undefined;
    }
  };
}
function withPoseInfo<T>(run: () => T): T {
  const release = enterPoseInfoScope();
  try {
    return run();
  } finally {
    release();
  }
}
async function withPoseInfoAsync<T>(run: () => Promise<T>): Promise<T> {
  const release = enterPoseInfoScope();
  try {
    return await run();
  } finally {
    release();
  }
}
function draw(
  g: CanvasRenderingContext2D,
  work: HTMLCanvasElement,
  tracks: Subject[],
  mode: Mode,
  line: number,
  trails: boolean,
  axis: "x" | "y",
) {
  const w = g.canvas.width,
    h = g.canvas.height;
  g.drawImage(work, 0, 0, w, h);
  if (mode === "objects") {
    g.save();
    g.strokeStyle = "#f7d975";
    g.lineWidth = 2;
    g.setLineDash([7, 6]);
    g.beginPath();
    if (axis === "x") {
      g.moveTo(line * w, 0);
      g.lineTo(line * w, h);
    } else {
      g.moveTo(0, line * h);
      g.lineTo(w, line * h);
    }
    g.stroke();
    g.restore();
    g.fillStyle = "#111c2b";
    const labelX = axis === "x" ? Math.min(w - 108, line * w + 5) : 8,
      labelY = axis === "y" ? Math.max(4, line * h - 23) : 8;
    g.fillRect(labelX, labelY, 101, 20);
    g.fillStyle = "#f7d975";
    g.font = "12px system-ui";
    g.fillText("COUNT LINE", labelX + 5, labelY + 14);
  }
  for (const tr of tracks) {
    const color =
        mode === "pose" ? "#39fa76" : colors[(tr.id - 1) % colors.length],
      b = tr.box;
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = 2.4;
    if (mode === "objects") g.strokeRect(b.x * w, b.y * h, b.w * w, b.h * h);
    const title = `#${tr.id} ${tr.label} · ${mode === "pose" ? "body • " + tr.phase : Math.round(tr.score * 100) + "%"}`;
    g.font = "bold 12px system-ui";
    const tw = Math.min(w, g.measureText(title).width + 12),
      x = Math.min(w - tw, Math.max(0, b.x * w)),
      y = Math.max(0, b.y * h - 22);
    g.fillRect(x, y, tw, 21);
    g.fillStyle = "#102132";
    g.fillText(title, x + 5, y + 14, tw - 8);
    if (trails && tr.path.length > 1) {
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.beginPath();
      tr.path.forEach((p, i) =>
        i ? g.lineTo(p.x * w, p.y * h) : g.moveTo(p.x * w, p.y * h),
      );
      g.stroke();
    }
    if (mode === "pose" && tr.landmarks) {
      const p = tr.landmarks;
      const valid = (pt: Point | undefined) =>
        !!pt &&
        pt.x >= 0 &&
        pt.x <= 1 &&
        pt.y >= 0 &&
        pt.y <= 1 &&
        (pt.visibility ?? 1) >= 0.55;
      g.save();
      g.lineWidth = Math.max(3, w / 180);
      g.shadowColor = "#0a3520";
      g.shadowBlur = 4;
      g.strokeStyle = color;
      for (const [a, b] of links)
        if (valid(p[a]) && valid(p[b])) {
          g.beginPath();
          g.moveTo(p[a].x * w, p[a].y * h);
          g.lineTo(p[b].x * w, p[b].y * h);
          g.stroke();
        }
      p.forEach((pt) => {
        if (valid(pt)) {
          g.fillStyle = "#a8ffc4";
          g.beginPath();
          g.arc(pt.x * w, pt.y * h, Math.max(2, w / 250), 0, 2 * Math.PI);
          g.fill();
          g.strokeStyle = "#105b32";
          g.lineWidth = 1;
          g.stroke();
        }
      });
      g.restore();
      // Label the actual visible joint estimates, offset left/right to avoid overlap.
      const stats = poseStats(p, w / h);
      const jointLabels: [number, number | null, string, number][] = [
        [25, stats.leftKnee, "L knee", -1],
        [26, stats.rightKnee, "R knee", 1],
        [13, stats.leftElbow, "L elbow", -1],
        [14, stats.rightElbow, "R elbow", 1],
        [23, stats.leftHip, "L hip", -1],
        [24, stats.rightHip, "R hip", 1],
      ];
      g.font = "bold 11px system-ui";
      for (const [i, angle, label, side] of jointLabels) {
        if (angle === null || !valid(p[i])) continue;
        const text = label + " " + Math.round(angle) + "°",
          width = g.measureText(text).width + 10;
        const x = Math.max(
          0,
          Math.min(w - width, p[i].x * w + (side < 0 ? -width - 9 : 9)),
        );
        const y = Math.max(
          0,
          Math.min(h - 16, p[i].y * h - 8 + (side < 0 ? -9 : 9)),
        );
        g.strokeStyle = color;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(p[i].x * w, p[i].y * h);
        g.lineTo(side < 0 ? x + width : x, y + 8);
        g.stroke();
        g.fillStyle = "rgba(6,25,17,.88)";
        g.fillRect(x, y, width, 17);
        g.fillStyle = "#a8ffc4";
        g.fillText(text, x + 5, y + 12);
      }
    }
  }
}
function Biomechanics({
  subject,
  aspect,
}: {
  subject: Subject;
  aspect: number;
}) {
  const stats = poseStats(subject.landmarks ?? [], aspect),
    history = subject.kneeHistory,
    last = history.at(-1)?.t ?? 0;
  const trace = history
    .map(
      (v, i) =>
        `${i ? "L" : "M"}${30 + ((v.t - Math.max(0, last - 15)) / 15) * 470},${12 + ((180 - v.angle) / 180) * 118}`,
    )
    .join(" ");
  const range =
    subject.kneeMin !== null && subject.kneeMax !== null
      ? Math.round(subject.kneeMax - subject.kneeMin)
      : null;
  return (
    <div className="lab-result-card lab-biomech">
      <div className="lab-biomech-header">
        <h3>Biomechanical analysis · Person #{subject.id}</h3>
        <span className="lab-biomech-state">
          {subject.phase === "unknown"
            ? "Establishing pose"
            : subject.phase === "standing"
              ? "Extended / standing"
              : "Flexed / lowered"}
        </span>
      </div>
      <div className="lab-biomech-metrics">
        <div>
          <small>Hip angle · left / right</small>
          <strong>
            {show(stats.leftHip)} / {show(stats.rightHip)}
          </strong>
        </div>
        <div>
          <small>Trunk inclination</small>
          <strong>{show(stats.trunk)}</strong>
        </div>
        <div>
          <small>Observed knee range</small>
          <strong>{show(range)}</strong>
        </div>
        <div>
          <small>Completed repetitions</small>
          <strong>{subject.reps}</strong>
        </div>
      </div>
      <figure className="lab-biomech-chart">
        <figcaption>
          Knee angle over source time{" "}
          <small>Last 15 seconds · lowest visible knee angle</small>
        </figcaption>
        <svg
          viewBox="0 0 520 150"
          role="img"
          aria-label="Recorded knee angle time series"
        >
          {[0, 90, 180].map((v) => (
            <g key={v}>
              <line
                x1="30"
                x2="500"
                y1={12 + ((180 - v) / 180) * 118}
                y2={12 + ((180 - v) / 180) * 118}
                stroke="currentColor"
                opacity=".15"
              />
              <text
                x="22"
                y={16 + ((180 - v) / 180) * 118}
                textAnchor="end"
                fontSize="10"
                fill="currentColor"
              >
                {v}°
              </text>
            </g>
          ))}
          <path
            d={trace}
            fill="none"
            stroke="#17ad62"
            strokeWidth="2.7"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <text x="30" y="147" fontSize="10" fill="currentColor">
            {Math.max(0, last - 15).toFixed(1)}s
          </text>
          <text
            x="500"
            y="147"
            textAnchor="end"
            fontSize="10"
            fill="currentColor"
          >
            {Math.max(15, last).toFixed(1)}s
          </text>
        </svg>
      </figure>
      <small>
        2D image-plane estimates from detected landmarks, not calibrated
        clinical measurements.
      </small>
    </div>
  );
}
export default function TrackingStudio() {
  const [mode, setMode] = useState<Mode>("pose"),
    [source, setSource] = useState<Source | null>(null),
    [active, setActive] = useState(false),
    [status, setStatus] = useState("Choose a source"),
    [error, setError] = useState(""),
    [trails, setTrails] = useState(false),
    [line, setLine] = useState(0.6),
    [axis, setAxis] = useState<"x" | "y">("y"),
    [threshold, setThreshold] = useState(0.4),
    [rows, setRows] = useState<Subject[]>([]),
    [metrics, setMetrics] = useState({
      fps: 0,
      frames: 0,
      seconds: 0,
      count: 0,
      crossings: 0,
      latency: 0,
    }),
    [aspect, setAspect] = useState(16 / 9);
  const video = useRef<HTMLVideoElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    stream = useRef<MediaStream | null>(null),
    model = useRef<PoseLandmarker | null>(null),
    objectModel = useRef<ObjectDetector | null>(null),
    objectUrl = useRef<string | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    generation = useRef(0),
    settings = useRef({ trails, line, threshold, axis }),
    tracker = useRef<Tracker>(emptyTracker()),
    session = useRef<
      {
        t: number;
        tracks: {
          id: number;
          label: string;
          score: number;
          box: Subject["box"];
          speed: number;
          reps: number;
          angles?: ReturnType<typeof poseStats>;
          phase?: Subject["phase"];
        }[];
      }[]
    >([]);
  useEffect(() => {
    settings.current = { trails, line, threshold, axis };
  }, [trails, line, threshold, axis]);
  function cleanup() {
    generation.current++;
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
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
    model.current?.close();
    model.current = null;
    objectModel.current?.close();
    objectModel.current = null;
  }
  useEffect(() => () => cleanup(), []);
  function stop(label = "Stopped") {
    cleanup();
    setActive(false);
    setStatus(label);
  }
  function reset() {
    setSource(null);
    setRows([]);
    setError("");
    setStatus("Choose a source");
    setMetrics({
      fps: 0,
      frames: 0,
      seconds: 0,
      count: 0,
      crossings: 0,
      latency: 0,
    });
    session.current = [];
  }
  async function start(kind: Source, file?: File) {
    cleanup();
    const token = generation.current;
    setActive(true);
    setSource(kind);
    setError("");
    setRows([]);
    setMetrics({
      fps: 0,
      frames: 0,
      seconds: 0,
      count: 0,
      crossings: 0,
      latency: 0,
    });
    tracker.current = emptyTracker();
    session.current = [];
    setStatus("Loading model…");
    const v = video.current,
      c = canvas.current;
    if (!v || !c) {
      stop();
      return;
    }
    try {
      if (mode === "pose") {
        const { FilesetResolver, PoseLandmarker } =
          await import("@mediapipe/tasks-vision");
        const wasm = await FilesetResolver.forVisionTasks("/lab/pose/wasm");
        if (token !== generation.current) return;
        const pose = await withPoseInfoAsync(() =>
          PoseLandmarker.createFromOptions(wasm, {
            baseOptions: {
              modelAssetPath: "/lab/pose/pose_landmarker_lite.task",
              delegate: "CPU",
            },
            runningMode: "VIDEO",
            numPoses: 2,
            minPoseDetectionConfidence: 0.5,
            minPosePresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
          }),
        );
        if (token !== generation.current) {
          pose.close();
          return;
        }
        model.current = pose;
      } else {
        const { FilesetResolver, ObjectDetector } =
          await import("@mediapipe/tasks-vision");
        const wasm = await FilesetResolver.forVisionTasks("/lab/pose/wasm");
        if (token !== generation.current) return;
        const detector = await withPoseInfoAsync(() =>
          ObjectDetector.createFromOptions(wasm, {
            baseOptions: {
              modelAssetPath: "/lab/pose/efficientdet_lite0.tflite",
              delegate: "CPU",
            },
            runningMode: "VIDEO",
            scoreThreshold: 0.25,
            maxResults: 30,
          }),
        );
        if (token !== generation.current) {
          detector.close();
          return;
        }
        objectModel.current = detector;
      }
      if (token !== generation.current) return;
      setStatus("Opening video…");
      if (kind === "camera") {
        if (!navigator.mediaDevices?.getUserMedia)
          throw Error("Webcam requires HTTPS or localhost.");
        const s = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 720 }, height: { ideal: 540 } },
          audio: false,
        });
        if (token !== generation.current) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream.current = s;
        v.srcObject = s;
      } else if (kind === "sample")
        v.src =
          mode === "pose"
            ? "/lab/tracking/exercise.webm"
            : "/lab/tracking/street.webm";
      else {
        if (
          !file ||
          !file.type.startsWith("video/") ||
          file.size > 150 * 1024 * 1024
        )
          throw Error("Choose a video file below 150 MB.");
        objectUrl.current = URL.createObjectURL(file);
        v.src = objectUrl.current;
      }
      await v.play();
      if (token !== generation.current) return;
      if (!v.videoWidth || !v.videoHeight)
        throw Error("Could not read video dimensions.");
      const scale = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight)),
        w = Math.round(v.videoWidth * scale),
        h = Math.round(v.videoHeight * scale),
        a = w / h;
      c.width = w;
      c.height = h;
      setAspect(a);
      const work = document.createElement("canvas");
      work.width = w;
      work.height = h;
      const g = c.getContext("2d")!,
        ctx = work.getContext("2d")!;
      let frames = 0,
        lastTime = -1,
        lastTs = 0,
        fpsTimes: number[] = [];
      setStatus(
        kind === "camera" ? "Live analysis" : "Analyzing recorded footage",
      );
      // Recorded footage is sampled sequentially and paused during inference, so slower
      // devices don't skip the whole scene. Camera uses the latest available frame.
      if (kind !== "camera") v.pause();
      const tick = async () => {
        if (token !== generation.current) return;
        try {
          if (v.readyState < 2 || v.seeking) {
            timer.current = setTimeout(tick, 35);
            return;
          }
          const mediaTime = v.currentTime;
          if (mediaTime === lastTime) {
            timer.current = setTimeout(tick, 35);
            return;
          }
          if (kind !== "camera" && mediaTime >= v.duration - 0.04) {
            stop("Video complete");
            return;
          }
          const begin = performance.now();
          ctx.drawImage(v, 0, 0, w, h);
          let observations: Observation[] = [];
          if (mode === "pose") {
            const current = model.current;
            if (!current) throw Error("Pose model not available.");
            const stamp = Math.max(lastTs + 1, mediaTime * 1000);
            lastTs = stamp;
            const predicted = withPoseInfo(() =>
              current.detectForVideo(work, stamp),
            );
            predicted.landmarks.forEach((points) => {
              const box = poseBox(points);
              if (box) {
                const score = mean(points.map((p) => p.visibility ?? 0));
                observations.push({
                  box,
                  label: "person",
                  score,
                  landmarks: points,
                });
              }
            });
          } else {
            const detector = objectModel.current;
            if (!detector) throw Error("Object tracking model not available.");
            const stamp = Math.max(lastTs + 1, mediaTime * 1000);
            lastTs = stamp;
            const result = withPoseInfo(() =>
              detector.detectForVideo(work, stamp),
            );
            observations = result.detections.flatMap((d) => {
              const box = d.boundingBox,
                cat = d.categories[0];
              if (
                !box ||
                !cat ||
                cat.score < settings.current.threshold ||
                box.width < 3 ||
                box.height < 3
              )
                return [];
              const x = Math.max(0, box.originX / w),
                y = Math.max(0, box.originY / h);
              return [
                {
                  label: cat.categoryName,
                  score: cat.score,
                  box: {
                    x,
                    y,
                    w: Math.max(0.001, Math.min(1 - x, box.width / w)),
                    h: Math.max(0.001, Math.min(1 - y, box.height / h)),
                  },
                },
              ];
            });
          }
          if (token !== generation.current) return;
          tracker.current = updateTracker(
            tracker.current,
            observations,
            mediaTime,
            a,
            settings.current.line,
            settings.current.axis,
          );
          if (mode === "pose")
            tracker.current.tracks = tracker.current.tracks.map((t) =>
              t.missed ? t : updateRep(t, a),
            );
          const visible = tracker.current.tracks.filter((t) => !t.missed);
          draw(
            g,
            work,
            visible,
            mode,
            settings.current.line,
            settings.current.trails,
            settings.current.axis,
          );
          frames++;
          lastTime = mediaTime;
          const now = performance.now();
          fpsTimes = [...fpsTimes, now].slice(-8);
          setRows(visible);
          setMetrics({
            fps:
              fpsTimes.length > 1
                ? ((fpsTimes.length - 1) * 1000) /
                  Math.max(1, now - fpsTimes[0])
                : 0,
            frames,
            seconds: mediaTime,
            count: tracker.current.count,
            crossings: tracker.current.crossings,
            latency: now - begin,
          });
          if (session.current.length < 3000)
            session.current.push({
              t: mediaTime,
              tracks: visible.map(
                ({ id, label, score, box, speed, reps, landmarks, phase }) => ({
                  id,
                  label,
                  score,
                  box,
                  speed,
                  reps,
                  ...(landmarks
                    ? { angles: poseStats(landmarks, a), phase }
                    : {}),
                }),
              ),
            });
          if (kind !== "camera") {
            // Process fixed source-time steps, preserving actual trajectory speed.
            const next = mediaTime + (mode === "pose" ? 0.1 : 0.2);
            if (next >= v.duration - 0.03) {
              stop("Video complete");
              return;
            }
            v.currentTime = next;
          }
          timer.current = setTimeout(tick, kind === "camera" ? 25 : 15);
        } catch (e) {
          if (token === generation.current) {
            stop("Analysis stopped");
            setError(e instanceof Error ? e.message : "Inference failed");
          }
        }
      };
      void tick();
    } catch (e) {
      if (token === generation.current) {
        stop("Unavailable");
        setError(e instanceof Error ? e.message : "Could not start analysis");
      }
    }
  }
  function exportResult() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            mode,
            source,
            metrics,
            measurements: session.current,
            speedUnit: "frame-height per source second; not metres per second",
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "movement-analysis.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const pose = mode === "pose";
  return (
    <div className="lab-studio lab-tracking">
      <p className="lab-problem">
        <strong>Use case:</strong>{" "}
        {pose
          ? "Exercise movement analysis and human motion assessment from real video."
          : "Track people, vehicles and other recognized objects across video frames; inspect their routes and virtual-line crossings."}
      </p>
      <div className="lab-mode-grid lab-tracking-modes">
        <button
          aria-pressed={pose}
          onClick={() => {
            stop();
            setMode("pose");
            setTrails(false);
            reset();
          }}
          disabled={active}
        >
          <PersonStanding size={23} />
          <span>
            <strong>Human pose & exercise</strong>
            <small>33 body landmarks · joint angles · repetitions</small>
          </span>
        </button>
        <button
          aria-pressed={!pose}
          onClick={() => {
            stop();
            setMode("objects");
            setTrails(true);
            reset();
          }}
          disabled={active}
        >
          <ScanLine size={23} />
          <span>
            <strong>Multi-object tracking</strong>
            <small>Track IDs · paths · virtual line crossing</small>
          </span>
        </button>
      </div>
      <div className="lab-techbar">
        <span>{status}</span>
        <span>
          {pose
            ? "MediaPipe Pose Landmarker · live skeletal tracking"
            : "MediaPipe EfficientDet-Lite0 · temporal association · trajectory"}
        </span>
      </div>
      <div className="lab-studio-actions">
        <button
          className="lab-action primary"
          onClick={() => void start("camera")}
          disabled={active}
        >
          <Camera size={17} /> Start webcam
        </button>
        <button
          className="lab-action"
          onClick={() => void start("sample")}
          disabled={active}
        >
          <Play size={17} />{" "}
          {pose ? "Play exercise demo" : "Play street traffic demo"}
        </button>
        <label className={"lab-action lab-file" + (active ? " disabled" : "")}>
          <Video size={17} /> Upload video
          <input
            type="file"
            accept="video/*"
            disabled={active}
            onChange={(e) => {
              if (e.target.files?.[0]) void start("upload", e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
        <button
          className="lab-action"
          onClick={() => stop()}
          disabled={!active}
        >
          <Square size={17} /> Stop
        </button>
        <button
          className="lab-action"
          onClick={exportResult}
          disabled={!metrics.frames}
        >
          <Download size={17} /> Export analysis
        </button>
      </div>
      {!pose && (
        <div className="lab-v2-controls">
          <label className="lab-range">
            <span>
              Detection confidence{" "}
              <strong>{Math.round(threshold * 100)}%</strong>
            </span>
            <input
              type="range"
              min=".25"
              max=".85"
              step=".05"
              value={threshold}
              onChange={(e) => setThreshold(+e.target.value)}
            />
          </label>
          <label>
            Line orientation
            <select
              value={axis}
              disabled={active}
              onChange={(e) => setAxis(e.target.value as "x" | "y")}
            >
              <option value="y">Horizontal · approaching traffic</option>
              <option value="x">Vertical · lateral movement</option>
            </select>
          </label>
          <label className="lab-range">
            <span>
              Virtual line position <strong>{Math.round(line * 100)}%</strong>
            </span>
            <input
              type="range"
              min=".15"
              max=".85"
              step=".05"
              value={line}
              disabled={active}
              onChange={(e) => setLine(+e.target.value)}
            />
          </label>
        </div>
      )}
      {error && (
        <p className="lab-error" role="alert">
          {error}
        </p>
      )}
      <video
        ref={video}
        muted
        playsInline
        preload="metadata"
        style={{ display: "none" }}
      />
      <div className="lab-camera-grid lab-v2-wide">
        <figure>
          <figcaption>
            <span>
              {pose
                ? "Body landmark overlay"
                : "Tracked objects & trajectories"}
            </span>
            <small>
              {source === "sample"
                ? "Recorded real footage"
                : source === "camera"
                  ? "Webcam · live"
                  : source === "upload"
                    ? "Uploaded recording"
                    : "Awaiting source"}
            </small>
          </figcaption>
          <div className="lab-viewport lab-tracking-view">
            <canvas ref={canvas} hidden={!source || !metrics.frames} />
            {!metrics.frames && (
              <div className="lab-empty">
                <Activity size={36} />
                {active ? status : "Try the built-in video or use your camera."}
              </div>
            )}
          </div>
        </figure>
      </div>
      <label className="lab-tracking-check">
        <input
          type="checkbox"
          checked={trails}
          onChange={(e) => setTrails(e.target.checked)}
        />{" "}
        Show movement trails
      </label>
      <div className="lab-metrics">
        <div>
          <span>{pose ? "Visible people" : "Visible objects"}</span>
          <strong>{rows.length}</strong>
          <small>Actually detected in current frame</small>
        </div>
        <div>
          <span>{pose ? "Current visible landmarks" : "Confirmed tracks"}</span>
          <strong>
            {pose
              ? rows.reduce(
                  (n, t) =>
                    n +
                    (t.landmarks ? poseStats(t.landmarks, aspect).visible : 0),
                  0,
                )
              : metrics.count}
          </strong>
          <small>
            {pose ? "Confidence ≥ 55%" : "Track observed in at least 2 frames"}
          </small>
        </div>
        <div>
          <span>{pose ? "Squat reps · visible people" : "Line crossings"}</span>
          <strong>
            {pose ? rows.reduce((n, t) => n + t.reps, 0) : metrics.crossings}
          </strong>
          <small>
            {pose
              ? "Knee-angle transition"
              : "Crossing events, not unique people"}
          </small>
        </div>
        <div>
          <span>Analysis throughput</span>
          <strong>{metrics.fps.toFixed(1)} fps</strong>
          <small>
            {metrics.frames} frames · {metrics.seconds.toFixed(1)}s video ·{" "}
            {metrics.latency.toFixed(0)}ms inference + overlay
          </small>
        </div>
      </div>
      {pose && rows[0]?.landmarks && (
        <Biomechanics subject={rows[0]} aspect={aspect} />
      )}
      {metrics.frames > 0 && (
        <div className="lab-result-card">
          <h3>{pose ? "Live body measurements" : "Active object tracks"}</h3>
          {rows.length === 0 ? (
            <p>No confident detections in this frame. Try a clearer view.</p>
          ) : (
            <div className="lab-v2-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Track</th>
                    {pose ? (
                      <>
                        <th>Left knee</th>
                        <th>Right knee</th>
                        <th>Left elbow</th>
                        <th>Right elbow</th>
                        <th>Reps</th>
                      </>
                    ) : (
                      <>
                        <th>Object</th>
                        <th>Confidence</th>
                        <th>Crossings</th>
                      </>
                    )}
                    <th>Motion rate</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((t) => {
                    const p = t.landmarks
                      ? poseStats(t.landmarks, aspect)
                      : null;
                    return (
                      <tr key={t.id}>
                        <td>
                          <span
                            className="lab-tracking-dot"
                            style={{
                              background: pose
                                ? "#39fa76"
                                : colors[(t.id - 1) % colors.length],
                            }}
                          />
                          #{t.id}
                        </td>
                        {pose && p ? (
                          <>
                            <td>{show(p.leftKnee)}</td>
                            <td>{show(p.rightKnee)}</td>
                            <td>{show(p.leftElbow)}</td>
                            <td>{show(p.rightElbow)}</td>
                            <td>{t.reps}</td>
                          </>
                        ) : (
                          <>
                            <td>{t.label}</td>
                            <td>{Math.round(t.score * 100)}%</td>
                            <td>{t.crossings}</td>
                          </>
                        )}
                        <td>{(100 * t.speed).toFixed(1)}% H/s</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      <div className="lab-result-card">
        <h3>{pose ? "Try a real movement" : "Try a real tracking scenario"}</h3>
        <p>
          {pose
            ? "For the clearest measurements, use a stationary side-on camera with your full body in view. The green skeleton, estimated angles and rep counter respond to detected movement; a rep requires a standing → lowered → standing transition."
            : "Use a stationary view of a road, warehouse or doorway. Place the virtual line before starting, then watch recognized objects receive IDs and count when their tracked centres cross it."}
        </p>
        <p>
          <small>
            {pose ? "Recorded sample: " : "Recorded sample: "}
            <a
              href={
                pose
                  ? "https://commons.wikimedia.org/wiki/File:Squat_and_Frontal_Raise.webm"
                  : "https://commons.wikimedia.org/wiki/File:Street_traffic.webm"
              }
              target="_blank"
              rel="noreferrer"
            >
              {pose
                ? "Squat and Frontal Raise · Taco fleur"
                : "Street traffic · Editor (YouTube)"}
            </a>{" "}
            ·{" "}
            <a
              href={
                pose
                  ? "https://creativecommons.org/licenses/by-sa/4.0/"
                  : "https://creativecommons.org/licenses/by/3.0/"
              }
              target="_blank"
              rel="noreferrer"
            >
              {pose ? "CC BY-SA 4.0" : "CC BY 3.0"}
            </a>{" "}
            · silent, cropped/resized video
          </small>
        </p>
      </div>
      <details className="lab-technical">
        <summary>How to interpret tracking results</summary>
        <p>
          Video is processed inside the browser. Recorded footage is sampled at
          source-time intervals; live webcam uses available frames. Motion rate
          is measured as percentage of frame height per second, not physical
          speed. Pose angles are image-plane estimates and not medical or
          coaching assessments. Occlusion, camera movement, perspective and
          similar objects can cause missed landmarks or ID switches; counts are
          estimates.
        </p>
      </details>
    </div>
  );
}
