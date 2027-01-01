"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  claims,
  train,
  evaluate,
  retrieve,
  demandSeries,
  forecast,
  backtest,
  inspectPixels,
} from "./engine";
const percent = (v: number) => (v * 100).toFixed(1) + "%";
const model = () => train(claims(17, 800));
function Range({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  display?: string;
}) {
  return (
    <label className="lab-range">
      <span>
        {label}
        <strong>{display ?? value}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
function Metrics({
  items,
}: {
  items: { label: string; value: string | number; note?: string }[];
}) {
  return (
    <div className="lab-metrics">
      {items.map((i) => (
        <div key={i.label}>
          <span>{i.label}</span>
          <strong>{i.value}</strong>
          {i.note && <small>{i.note}</small>}
        </div>
      ))}
    </div>
  );
}
export function ClaimsDemo() {
  const w = useMemo(() => model(), []),
    test = useMemo(() => claims(91, 400), []);
  const [t, setT] = useState(0.5),
    [loss, setLoss] = useState(1500),
    [review, setReview] = useState(100);
  const m = evaluate(test, w, t),
    cost = m.fn * loss + m.review * review;
  const optimum = Array.from({ length: 91 }, (_, i) => 0.05 + i * 0.01).reduce(
    (best, x) => {
      const a = evaluate(test, w, x),
        c = a.fn * loss + a.review * review;
      return c < best.cost ? { t: x, cost: c } : best;
    },
    { t: 0, cost: Infinity },
  );
  return (
    <>
      <p className="lab-method">
        Trains a logistic regression model on 800 seeded synthetic claims.
        Scores a separate 400-claim test set in your browser. Nothing is sent to
        a server.
      </p>
      <div className="lab-controls">
        <Range
          label="Decision threshold"
          value={t}
          min={0.05}
          max={0.95}
          step={0.01}
          onChange={setT}
          display={t.toFixed(2)}
        />
        <Range
          label="Cost of missed risk"
          value={loss}
          min={100}
          max={4000}
          step={100}
          onChange={setLoss}
          display={"₹" + loss}
        />
        <Range
          label="Cost per review"
          value={review}
          min={25}
          max={500}
          step={25}
          onChange={setReview}
          display={"₹" + review}
        />
      </div>
      <Metrics
        items={[
          { label: "Precision", value: percent(m.precision) },
          { label: "Recall", value: percent(m.recall) },
          {
            label: "Estimated test cost",
            value: "₹" + cost.toLocaleString("en-IN"),
          },
        ]}
      />
      <div className="lab-confusion">
        <div>
          <small>True positive</small>
          <strong>{m.tp}</strong>
        </div>
        <div>
          <small>False positive</small>
          <strong>{m.fp}</strong>
        </div>
        <div>
          <small>False negative</small>
          <strong>{m.fn}</strong>
        </div>
        <div>
          <small>True negative</small>
          <strong>{m.tn}</strong>
        </div>
      </div>
      <p className="lab-result">
        A threshold of {optimum.t.toFixed(2)} has the lowest estimated cost (₹
        {optimum.cost.toLocaleString("en-IN")}) on this test set and cost grid.
        This is exploratory, not an unbiased threshold recommendation; choose on
        validation data before a final test.
      </p>
    </>
  );
}
export function RetrievalDemo() {
  const [q, setQ] = useState("What is the limit for training reimbursement?"),
    [k, setK] = useState(2),
    [cut, setCut] = useState(0.15);
  const hits = retrieve(q, k, cut);
  return (
    <>
      <p className="lab-method">
        Six fictional policy passages. Actual TF-IDF/cosine retrieval, not a
        hosted LLM or semantic RAG. The lab returns exact source excerpts and
        abstains when none pass the score threshold.
      </p>
      <label className="lab-field">
        Ask a policy question
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={300}
        />
      </label>
      <div className="lab-presets">
        {[
          "How do I report a data exposure?",
          "What if a claim has missing documents?",
          "What is the annual bonus?",
        ].map((x) => (
          <button key={x} onClick={() => setQ(x)}>
            {x}
          </button>
        ))}
      </div>
      <div className="lab-controls">
        <Range label="Top K" value={k} min={1} max={6} onChange={setK} />
        <Range
          label="Minimum cosine similarity"
          value={cut}
          min={0.05}
          max={0.8}
          step={0.05}
          onChange={setCut}
          display={cut.toFixed(2)}
        />
      </div>
      <div aria-live="polite">
        {hits.length ? (
          hits.map((h) => (
            <div key={h.id} className="lab-source">
              <div>
                <strong>{h.title}</strong>
                <small>
                  {h.id} · cosine {h.similarity.toFixed(3)}
                </small>
              </div>
              <p>{h.text}</p>
              <div className="lab-bar">
                <i style={{ width: percent(h.similarity) }} />
              </div>
            </div>
          ))
        ) : (
          <p className="lab-result">
            No sufficiently relevant source found. Abstain rather than invent an
            answer.
          </p>
        )}
      </div>
      <p className="lab-method">
        Similarity is not answer confidence. Production RAG would add
        embeddings, permissions, reranking, injection controls and grounded
        answer evaluation.
      </p>
    </>
  );
}
export function MonitoringDemo() {
  const w = useMemo(() => model(), []),
    base = useMemo(() => claims(91, 400), []);
  const [shift, setShift] = useState(0.6);
  const live = useMemo(() => claims(105, 400, shift), [shift]),
    before = evaluate(base, w, 0.5),
    after = evaluate(live, w, 0.5);
  const avg = (rows: typeof base) =>
    rows.reduce((s, r) => s + r.missing, 0) / rows.length;
  const delta = avg(live) - avg(base);
  return (
    <>
      <p className="lab-method">
        A fixed classifier is evaluated on a synthetic reference population and
        a shifted population. Labels are available in this experiment;
        production labels may arrive late.
      </p>
      <Range
        label="Simulated population / relationship shift"
        value={shift}
        min={0}
        max={1}
        step={0.05}
        onChange={setShift}
        display={percent(shift)}
      />
      <Metrics
        items={[
          { label: "Reference recall", value: percent(before.recall) },
          { label: "Shifted recall", value: percent(after.recall) },
          {
            label: "Missing-document rate shift",
            value: (delta * 100).toFixed(1) + " pp",
          },
        ]}
      />
      <div className="lab-compare">
        {[
          { label: "Reference precision", value: before.precision },
          { label: "Current precision", value: after.precision },
          { label: "Reference accuracy", value: before.accuracy },
          { label: "Current accuracy", value: after.accuracy },
        ].map((x) => (
          <div key={x.label}>
            <span>
              {x.label}
              <strong>{percent(x.value)}</strong>
            </span>
            <div className="lab-bar">
              <i style={{ width: percent(x.value) }} />
            </div>
          </div>
        ))}
      </div>
      <p className="lab-result">
        {Math.abs(delta) > 0.1 || before.precision - after.precision > 0.08
          ? "Investigate: toy monitoring thresholds crossed. Review features and labelled performance before retraining."
          : "Within illustrative thresholds. Continue monitoring; this does not establish production reliability."}
      </p>
    </>
  );
}
export function ForecastDemo() {
  const series = useMemo(() => demandSeries(), []),
    [alpha, setAlpha] = useState(0.4),
    [beta, setBeta] = useState(0.15),
    [lead, setLead] = useState(3),
    [safety, setSafety] = useState(80);
  const f = forecast(series, alpha, beta, 6),
    b = backtest(series, alpha, beta),
    point = Math.ceil(f.slice(0, lead).reduce((s, v) => s + v, 0) + safety);
  const all = [...series, ...f],
    max = Math.max(...all) * 1.1,
    coords = (arr: number[], offset: number) =>
      arr
        .map(
          (v, i) =>
            `${10 + ((i + offset) * 620) / (all.length - 1)},${180 - (v / max) * 160}`,
        )
        .join(" ");
  return (
    <>
      <p className="lab-method">
        36 synthetic weekly demand observations; Holt level/trend forecasting
        and rolling-origin one-step MAE compared with last-observation baseline.
      </p>
      <div className="lab-controls">
        <Range
          label="Level smoothing"
          value={alpha}
          min={0.1}
          max={0.9}
          step={0.05}
          onChange={setAlpha}
        />
        <Range
          label="Trend smoothing"
          value={beta}
          min={0.05}
          max={0.8}
          step={0.05}
          onChange={setBeta}
        />
        <Range
          label="Lead time (weeks)"
          value={lead}
          min={1}
          max={6}
          onChange={setLead}
        />
        <Range
          label="Safety stock (units)"
          value={safety}
          min={0}
          max={300}
          step={10}
          onChange={setSafety}
        />
      </div>
      <svg
        className="lab-chart"
        viewBox="0 0 640 205"
        role="img"
        aria-label="Historical demand and forecast line"
      >
        <line x1="10" y1="180" x2="630" y2="180" stroke="#cbd5e1" />
        <polyline
          points={coords(series, 0)}
          fill="none"
          stroke="#315db6"
          strokeWidth="2.5"
        />
        <polyline
          points={coords([series.at(-1)!, ...f], 35)}
          fill="none"
          stroke="#0d9488"
          strokeDasharray="6 4"
          strokeWidth="2.5"
        />
      </svg>
      <div className="lab-chart-legend">
        <span>Week 1 · history</span>
        <span>6-week forecast</span>
      </div>
      <Metrics
        items={[
          { label: "Holt MAE (units)", value: b.mae.toFixed(1) },
          { label: "Naive MAE (units)", value: b.baseline.toFixed(1) },
          { label: "Reorder point (units)", value: point },
        ]}
      />
      <p className="lab-result">
        Forecast demand over the lead time + safety stock = reorder point.{" "}
        {b.mae < b.baseline
          ? "Holt beats the naive baseline in this backtest."
          : "The naive baseline currently performs better; complexity is not automatically better."}{" "}
        Parameters are explored on these data; use a separate final test in
        production.
      </p>
    </>
  );
}
export function VisionDemo() {
  const original = useRef<HTMLCanvasElement>(null),
    output = useRef<HTMLCanvasElement>(null),
    video = useRef<HTMLVideoElement>(null),
    stream = useRef<MediaStream | null>(null),
    mounted = useRef(true);
  const [revision, setRevision] = useState(0),
    [threshold, setThreshold] = useState(100),
    [area, setArea] = useState(25),
    [result, setResult] = useState({ count: 0, dark: 0 }),
    [camera, setCamera] = useState(false),
    [message, setMessage] = useState("");
  const sample = () => {
    const c = original.current;
    if (!c) return;
    c.width = 420;
    c.height = 260;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#d4c4aa";
    ctx.fillRect(0, 0, 420, 260);
    for (let y = 0; y < 260; y += 5) {
      ctx.fillStyle = y % 15 === 0 ? "#c6b59a" : "#daceb8";
      ctx.fillRect(0, y, 420, 1);
    }
    ctx.fillStyle = "#3d342e";
    ctx.fillRect(65, 55, 48, 9);
    ctx.beginPath();
    ctx.ellipse(268, 155, 22, 14, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(165, 198, 15, 11);
    setRevision((v) => v + 1);
    setMessage("Synthetic test surface: three deliberately drawn dark marks.");
  };
  useEffect(() => {
    mounted.current = true;
    const c = original.current;
    if (c) {
      c.width = 420;
      c.height = 260;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#d4c4aa";
      ctx.fillRect(0, 0, 420, 260);
      ctx.fillStyle = "#3d342e";
      ctx.fillRect(65, 55, 48, 9);
      ctx.beginPath();
      ctx.ellipse(268, 155, 22, 14, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(165, 198, 15, 11);
    }
    return () => {
      mounted.current = false;
      stream.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(() => {
    const c = original.current,
      o = output.current;
    if (!c || !o) return;
    const im = c.getContext("2d")!.getImageData(0, 0, c.width, c.height),
      r = inspectPixels(im.data, c.width, c.height, threshold, area);
    o.width = c.width;
    o.height = c.height;
    const g = o.getContext("2d")!;
    g.drawImage(c, 0, 0);
    const overlay = g.getImageData(0, 0, o.width, o.height);
    for (let i = 0; i < r.mask.length; i++)
      if (r.mask[i]) {
        overlay.data[i * 4] = 220;
        overlay.data[i * 4 + 1] = 70;
        overlay.data[i * 4 + 2] = 45;
      }
    g.putImageData(overlay, 0, 0);
    g.strokeStyle = "#0e7490";
    g.lineWidth = 2;
    r.regions.forEach((b) => g.strokeRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2));
    setResult({ count: r.regions.length, dark: r.darkFraction });
  }, [revision, threshold, area]);
  const draw = (source: CanvasImageSource, w: number, h: number) => {
    const c = original.current;
    if (!c || !w || !h) return;
    const scale = Math.min(1, 640 / Math.max(w, h));
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(source, 0, 0, c.width, c.height);
    setRevision((v) => v + 1);
  };
  const upload = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) {
      setMessage("Choose an image smaller than 12 MB.");
      return;
    }
    try {
      const img = await createImageBitmap(file);
      draw(img, img.width, img.height);
      img.close();
      setMessage("Uploaded image processed locally.");
    } catch {
      setMessage("Image could not be decoded. Try PNG or JPEG.");
    }
  };
  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      if (!mounted.current) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current?.getTracks().forEach((t) => t.stop());
      stream.current = s;
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play();
      }
      setCamera(true);
      setMessage("Camera active. Capture a frame to inspect.");
    } catch {
      stream.current?.getTracks().forEach((t) => t.stop());
      stream.current = null;
      setCamera(false);
      setMessage(
        "Camera unavailable or permission declined. Use a sample or image upload.",
      );
    }
  };
  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setCamera(false);
  };
  return (
    <>
      <p className="lab-method">
        Actual browser pixel processing: grayscale thresholding, four-neighbour
        connected components and region bounding boxes. No model inference, no
        image uploads to a server. Dark regions are candidates, not validated
        defects.
      </p>
      <div className="lab-presets">
        <button onClick={sample}>Load test surface</button>
        <label className="lab-upload">
          Choose image
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              void upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        <button onClick={() => void start()} disabled={camera}>
          Enable camera
        </button>
        {camera && (
          <>
            <button
              onClick={() => {
                const v = video.current;
                if (v) draw(v, v.videoWidth, v.videoHeight);
              }}
            >
              Capture frame
            </button>
            <button onClick={stop}>Stop camera</button>
          </>
        )}
      </div>
      <video
        ref={video}
        muted
        playsInline
        className={camera ? "lab-camera" : "hidden"}
      />
      <div className="lab-vision">
        <figure>
          <figcaption>Input image</figcaption>
          <canvas ref={original} aria-label="Source image" />
        </figure>
        <figure>
          <figcaption>Segmented regions</figcaption>
          <canvas ref={output} aria-label="Detected dark regions" />
        </figure>
      </div>
      <div className="lab-controls">
        <Range
          label="Darkness threshold"
          value={threshold}
          min={10}
          max={230}
          onChange={setThreshold}
        />
        <Range
          label="Minimum region area (pixels)"
          value={area}
          min={5}
          max={500}
          step={5}
          onChange={setArea}
        />
      </div>
      <Metrics
        items={[
          { label: "Candidate regions", value: result.count },
          { label: "Dark pixel fraction", value: percent(result.dark) },
        ]}
      />
      <p className="lab-result" aria-live="polite">
        {message || "Synthetic test surface with three dark marks."} Red =
        threshold-selected pixels; blue boxes = connected regions meeting
        minimum area. Lighting and texture can create false detections.
      </p>
    </>
  );
}
