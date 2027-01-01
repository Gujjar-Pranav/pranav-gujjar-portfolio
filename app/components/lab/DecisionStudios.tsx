"use client";
import { useMemo, useState } from "react";
import { ArrowRight, Download, RefreshCw, Upload } from "lucide-react";
import { claims, train, score, evaluate } from "./engine";
import {
  forecastSample,
  seriesCsv,
  parseSeries,
  forecastRun,
  methodNames,
  methods,
  baselineTraining,
  baselineReference,
  batchCsv,
  parseBatch,
  monitorRun,
  retrainCandidate,
  type ForecastMethod,
  type BatchRow,
} from "./decisionEngine";
const pct = (x: number) => Math.round(x * 100) + "%";
function download(name: string, data: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function CSVUpload({ onText }: { onText: (s: string) => void }) {
  return (
    <label className="lab-action lab-file">
      <Upload size={17} /> Upload CSV
      <input
        type="file"
        accept=".csv,text/csv"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) {
            if (f.size > 600000) {
              onText("");
            } else onText(await f.text());
          }
          e.target.value = "";
        }}
      />
    </label>
  );
}
function SeriesChart({
  actual,
  pred,
  split,
  future,
}: {
  actual: number[];
  pred: number[];
  split: number;
  future: number[];
}) {
  const width = 640,
    height = 235,
    pad = 38,
    total = actual.length + future.length,
    min = 0,
    max = Math.max(1, ...actual, ...pred, ...future) * 1.1;
  const x = (i: number) =>
      pad + (i * (width - 2 * pad)) / Math.max(1, total - 1),
    y = (v: number) =>
      height - pad - ((v - min) / (max - min)) * (height - 2 * pad);
  const points = (a: number[], start: number) =>
    a.map((v, i) => `${x(start + i)},${y(v)}`).join(" ");
  return (
    <svg
      className="lab-v2-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Historical demand, held-out predictions and future forecast"
    >
      <rect width={width} height={height} fill="#fff" />
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line
            x1={pad}
            x2={width - pad}
            y1={y(max * f)}
            y2={y(max * f)}
            stroke="#e0e8f2"
          />
          <text
            x={pad - 5}
            y={y(max * f) + 4}
            textAnchor="end"
            fill="#53647a"
            fontSize="10"
          >
            {Math.round(max * f)}
          </text>
        </g>
      ))}
      <rect
        x={x(split) - 3}
        y={pad}
        width={x(actual.length - 1) - x(split) + 6}
        height={height - 2 * pad}
        fill="#e9f1ff"
        opacity=".65"
      />
      <polyline
        fill="none"
        stroke="#315db6"
        strokeWidth="2.5"
        points={points(actual, 0)}
      />
      <polyline
        fill="none"
        stroke="#dd8732"
        strokeWidth="2.5"
        strokeDasharray="5 4"
        points={points(pred, split)}
      />
      <polyline
        fill="none"
        stroke="#19886d"
        strokeWidth="2.5"
        strokeDasharray="6 4"
        points={points([actual.at(-1)!, ...future], actual.length - 1)}
      />
      <line
        x1={x(actual.length - 1)}
        x2={x(actual.length - 1)}
        y1={pad}
        y2={height - pad}
        stroke="#98a7b8"
        strokeDasharray="3 3"
      />
      <text x={pad} y={height - 12} fontSize="11" fill="#53647a">
        History
      </text>
      <text x={x(split)} y={height - 12} fontSize="11" fill="#53647a">
        Test
      </text>
      <text
        x={width - pad}
        textAnchor="end"
        y={height - 12}
        fontSize="11"
        fill="#53647a"
      >
        Future
      </text>
    </svg>
  );
}
export function ForecastStudio() {
  const [rows, setRows] = useState(forecastSample),
    [csv, setCsv] = useState(seriesCsv(forecastSample)),
    [method, setMethod] = useState<ForecastMethod | "auto">("auto"),
    [season, setSeason] = useState(6),
    [horizon, setHorizon] = useState(8),
    [lead, setLead] = useState(3),
    [stock, setStock] = useState(250),
    [safety, setSafety] = useState(40),
    [error, setError] = useState("");
  const run = useMemo(
    () => forecastRun(rows, method, season, Math.max(horizon, lead)),
    [rows, method, season, horizon, lead],
  );
  const reorder = Math.ceil(
      run.future.slice(0, lead).reduce((a, b) => a + b, 0) + safety,
    ),
    order = Math.max(0, reorder - stock);
  function apply(text: string) {
    try {
      setRows(parseSeries(text));
      setCsv(text);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid time series");
    }
  }
  return (
    <div className="lab-studio">
      <p className="lab-problem">
        <strong>Use case:</strong> Forecast demand and calculate the reorder
        quantity from your own regularly spaced historical demand series. The
        model selection stage uses validation data; the final test window is
        separate.
      </p>
      <div className="lab-techbar">
        <span>
          {rows.length} observations · {methodNames[run.chosen]}
        </span>
        <span>60% train · 20% validation · 20% test</span>
      </div>
      <div className="lab-v2-controls">
        <label>
          Model
          <select
            value={method}
            onChange={(e) =>
              setMethod(e.target.value as ForecastMethod | "auto")
            }
          >
            <option value="auto">Auto select (lowest validation MAE)</option>
            {methods.map((m) => (
              <option key={m} value={m}>
                {methodNames[m]}
              </option>
            ))}
          </select>
        </label>
        <label className="lab-range">
          <span>
            Season length <strong>{season}</strong>
          </span>
          <input
            type="range"
            min="2"
            max="12"
            value={season}
            onChange={(e) => setSeason(Number(e.target.value))}
          />
        </label>
        <label className="lab-range">
          <span>
            Forecast horizon <strong>{horizon}</strong>
          </span>
          <input
            type="range"
            min="3"
            max="24"
            value={horizon}
            onChange={(e) => setHorizon(Number(e.target.value))}
          />
        </label>
        <label className="lab-range">
          <span>
            Lead time (periods) <strong>{lead}</strong>
          </span>
          <input
            type="range"
            min="1"
            max="12"
            value={lead}
            onChange={(e) => setLead(Number(e.target.value))}
          />
        </label>
        <label>
          Inventory position (units)
          <input
            type="number"
            min="0"
            max="1000000000"
            value={stock}
            onChange={(e) =>
              setStock(Math.max(0, Math.min(1e9, Number(e.target.value) || 0)))
            }
          />
        </label>
        <label>
          Safety stock (units)
          <input
            type="number"
            min="0"
            max="1000000000"
            value={safety}
            onChange={(e) =>
              setSafety(Math.max(0, Math.min(1e9, Number(e.target.value) || 0)))
            }
          />
        </label>
      </div>
      <div className="lab-metrics">
        <div>
          <span>Held-out MAE</span>
          <strong>{run.testMetrics.mae.toFixed(1)}</strong>
          <small>Units per period</small>
        </div>
        <div>
          <span>Held-out WAPE</span>
          <strong>
            {run.testMetrics.wape === null ? "N/A" : pct(run.testMetrics.wape)}
          </strong>
          <small>{run.test.length} test periods</small>
        </div>
        <div>
          <span>Reorder point</span>
          <strong>{reorder.toLocaleString("en-IN")}</strong>
          <small>Lead-time forecast + safety stock</small>
        </div>
        <div>
          <span>Order suggestion</span>
          <strong>{order.toLocaleString("en-IN")}</strong>
          <small>Reorder point − inventory position</small>
        </div>
      </div>
      <div className="lab-result-card">
        <h3>Demand history, test predictions & forecast</h3>
        <SeriesChart
          actual={rows.map((r) => r.demand)}
          pred={run.testPred}
          split={run.valEnd}
          future={run.future.slice(0, horizon)}
        />
        <div className="lab-v2-pills">
          <span>Blue · actual demand</span>
          <span>Orange · held-out predictions</span>
          <span>Green · future</span>
        </div>
      </div>
      <div className="lab-result-card">
        <h3>Model comparison on validation data</h3>
        <div className="lab-v2-scroll">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>MAE</th>
                <th>RMSE</th>
                <th>Selected</th>
              </tr>
            </thead>
            <tbody>
              {run.compare.map((r) => (
                <tr key={r.method}>
                  <td>{methodNames[r.method]}</td>
                  <td>{r.mae.toFixed(2)}</td>
                  <td>{r.rmse.toFixed(2)}</td>
                  <td>{r.method === run.chosen ? "Yes" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="lab-result-card">
        <h3>Future demand by period</h3>
        <div className="lab-v2-scroll">
          <table>
            <thead>
              <tr>
                <th>Future period</th>
                <th>Forecast (units)</th>
              </tr>
            </thead>
            <tbody>
              {run.future.slice(0, horizon).map((v, i) => (
                <tr key={i}>
                  <td>T+{i + 1}</td>
                  <td>{v.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          className="lab-action"
          onClick={() =>
            download("demand-plan.json", {
              method: run.chosen,
              validation: run.compare,
              test: run.testMetrics,
              forecast: run.future.slice(0, horizon),
              lead,
              stock,
              safety,
              reorder,
              order,
            })
          }
        >
          <Download size={17} /> Export forecast plan
        </button>
      </div>
      {error && (
        <p className="lab-error" role="alert">
          {error}
        </p>
      )}
      <details className="lab-technical">
        <summary>Bring your own demand data (CSV)</summary>
        <p>
          Columns: period,demand. At least 20 rows, chronologically ordered and
          equally spaced. Period labels are preserved; seasons are measured in
          periods, not assumed to be months or days.
        </p>
        <label className="lab-v2-label">
          Demand data
          <textarea
            rows={7}
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            maxLength={600000}
          />
        </label>
        <div className="lab-studio-actions">
          <button className="lab-action primary" onClick={() => apply(csv)}>
            Apply data
          </button>
          <CSVUpload onText={apply} />
          <button
            className="lab-action"
            onClick={() => apply(seriesCsv(forecastSample))}
          >
            Reset sample
          </button>
        </div>
      </details>
      <details className="lab-technical">
        <summary>Method & limits</summary>
        <p>
          Four statistical models are evaluated on the same chronological
          validation window. The chosen model is fitted on train + validation,
          assessed on test and then refitted on the full history for the future
          forecast. Test metrics are historical errors, not a promise about
          future accuracy. Reordering is a simple lead-time approximation, not
          an optimized inventory policy.
        </p>
      </details>
    </div>
  );
}
export function MonitoringStudio() {
  const champion = useMemo(() => train(baselineTraining()), []),
    reference = useMemo(() => baselineReference(), []);
  const [batch, setBatch] = useState<BatchRow[]>(() => claims(105, 240, 0.6)),
    [csv, setCsv] = useState(() => batchCsv(claims(105, 240, 0.6))),
    [shift, setShift] = useState(0.6),
    [threshold, setThreshold] = useState(0.5),
    [source, setSource] = useState("Seeded simulated incoming batch"),
    [error, setError] = useState(""),
    [candidate, setCandidate] = useState<ReturnType<
      typeof retrainCandidate
    > | null>(null);
  const run = useMemo(
    () => monitorRun(champion, reference, batch, threshold),
    [champion, reference, batch, threshold],
  );
  function apply(text: string) {
    try {
      const b = parseBatch(text);
      setBatch(b);
      setCsv(text);
      setSource("Uploaded / edited batch");
      setCandidate(null);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid incoming data");
    }
  }
  function simulation(v: number) {
    setShift(v);
    const b = claims(105, 240, v);
    setBatch(b);
    setCsv(batchCsv(b));
    setSource("Seeded simulated incoming batch");
    setCandidate(null);
    setError("");
  }
  function retrain() {
    try {
      setCandidate(retrainCandidate(champion, batch, threshold));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Retraining unavailable");
    }
  }
  return (
    <div className="lab-studio">
      <p className="lab-problem">
        <strong>Use case:</strong> Detect feature drift, compare a deployed
        classifier&apos;s reference and incoming performance, and evaluate a
        challenger only on disjoint incoming holdout rows.
      </p>
      <div className="lab-techbar">
        <span>{source}</span>
        <span>Logistic regression · PSI · F1 / recall · holdout gate</span>
      </div>
      <div className="lab-v2-controls">
        <label className="lab-range">
          <span>
            Simulated distribution shift <strong>{pct(shift)}</strong>
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step=".05"
            value={shift}
            onChange={(e) => simulation(Number(e.target.value))}
          />
        </label>
        <label className="lab-range">
          <span>
            Classification threshold <strong>{pct(threshold)}</strong>
          </span>
          <input
            type="range"
            min=".1"
            max=".9"
            step=".05"
            value={threshold}
            onChange={(e) => {
              setThreshold(Number(e.target.value));
              setCandidate(null);
            }}
          />
        </label>
      </div>
      <div className="lab-metrics">
        <div>
          <span>Incoming records</span>
          <strong>{batch.length}</strong>
          <small>{run.labeledCount} have labels</small>
        </div>
        <div>
          <span>Significant drift</span>
          <strong>{run.alerts}</strong>
          <small>PSI ≥ 0.25</small>
        </div>
        <div>
          <span>Reference recall</span>
          <strong>{pct(run.refMetrics.recall)}</strong>
        </div>
        <div>
          <span>Incoming recall</span>
          <strong>
            {run.liveMetrics ? pct(run.liveMetrics.recall) : "N/A"}
          </strong>
          <small>
            {run.liveMetrics ? "Labeled records only" : "No labels supplied"}
          </small>
        </div>
      </div>
      <div className="lab-result-card">
        <h3>Feature distribution monitoring</h3>
        <div className="lab-v2-pills">
          <span>Blue · reference</span>
          <span>Orange · incoming</span>
        </div>
        {run.distributions.map((d) => (
          <div className="lab-v2-dist" key={d.feature}>
            <div>
              <strong>{d.feature}</strong>
              <span className={d.psi >= 0.25 ? "lab-v2-alert" : ""}>
                PSI {d.psi.toFixed(3)} ·{" "}
                {d.psi >= 0.25
                  ? "Significant"
                  : d.psi >= 0.1
                    ? "Watch"
                    : "Stable"}
              </span>
            </div>
            <div className="lab-v2-hist">
              {d.ref.map((p, i) => (
                <div key={i}>
                  <div>
                    <i style={{ height: p * 100 + "%" }} />
                    <i style={{ height: d.live[i] * 100 + "%" }} />
                  </div>
                  <small>
                    {d.ref.length === 2
                      ? i
                      : `${i * 0.2 < 0.01 ? "0" : (i * 0.2).toFixed(1)}–${((i + 1) * 0.2).toFixed(1)}`}
                  </small>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="lab-result-card">
        <h3>Model performance comparison</h3>
        <div className="lab-v2-scroll">
          <table>
            <thead>
              <tr>
                <th>Metric</th>
                <th>Reference</th>
                <th>Incoming</th>
              </tr>
            </thead>
            <tbody>
              {(["accuracy", "precision", "recall"] as const).map((k) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{pct(run.refMetrics[k])}</td>
                  <td>{run.liveMetrics ? pct(run.liveMetrics[k]) : "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {run.alerts > 0
            ? "Significant feature drift detected. Investigate data quality and consider retraining; drift alone does not establish model failure."
            : run.liveMetrics &&
                run.liveMetrics.recall < run.refMetrics.recall - 0.05
              ? "Recall dropped by more than five percentage points despite no significant feature drift. Investigate concept drift."
              : "No significant feature PSI alert at the selected threshold. Continue monitoring."}
        </p>
      </div>
      <div className="lab-result-card">
        <h3>Challenger training & promotion gate</h3>
        <p>
          Retrain using the first 65% of labeled incoming rows and evaluate both
          champion and challenger on the same untouched final 35%.
        </p>
        <button className="lab-action primary" onClick={retrain}>
          <RefreshCw size={17} /> Train & compare challenger
        </button>
        {candidate ? (
          <>
            <div className="lab-metrics">
              <div>
                <span>Champion holdout F1</span>
                <strong>{pct(candidate.oldF1)}</strong>
              </div>
              <div>
                <span>Challenger holdout F1</span>
                <strong>{pct(candidate.newF1)}</strong>
              </div>
              <div>
                <span>Promotion gate</span>
                <strong className="lab-textmetric">
                  {candidate.pass ? "Passed" : "Retain champion"}
                </strong>
                <small>{candidate.holdout} untouched rows</small>
              </div>
            </div>
            <p>
              Recall: champion {pct(candidate.old.recall)}, challenger{" "}
              {pct(candidate.next.recall)}. Gate requires F1 improvement greater
              than 1 percentage point and recall decline no more than 2 points.
              No real deployment is made.
            </p>
          </>
        ) : null}
        <button
          className="lab-action"
          onClick={() =>
            download("monitoring-report.json", {
              source,
              threshold,
              run,
              candidate,
            })
          }
        >
          <Download size={17} /> Export monitoring report
        </button>
      </div>
      {error && (
        <p className="lab-error" role="alert">
          {error}
        </p>
      )}
      <details className="lab-technical">
        <summary>Bring incoming batch data</summary>
        <p>
          Header amount,repeats,missing,mismatch,label. amount/repeats
          normalized 0–1; missing/mismatch binary; label 0 or 1, or blank if
          ground truth has not arrived. Use 10–3000 rows. The baseline is
          independent synthetic training data, not a client model.
        </p>
        <label className="lab-v2-label">
          Incoming batch
          <textarea
            rows={7}
            maxLength={600000}
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
          />
        </label>
        <div className="lab-studio-actions">
          <button className="lab-action primary" onClick={() => apply(csv)}>
            Apply batch
          </button>
          <CSVUpload onText={apply} />
          <button className="lab-action" onClick={() => simulation(0.6)}>
            Reset simulated batch
          </button>
        </div>
      </details>
    </div>
  );
}
export function ClaimsStudio() {
  const w = useMemo(() => train(baselineTraining()), []),
    test = useMemo(() => baselineReference(), []);
  const [form, setForm] = useState({
      amount: 25000,
      repeats: 1,
      missing: 0,
      mismatch: 0,
    }),
    [threshold, setThreshold] = useState(0.5),
    [loss, setLoss] = useState(1500),
    [reviewCost, setReviewCost] = useState(100);
  const risk = score(
      {
        amount: Math.min(1, form.amount / 100000),
        repeats: Math.min(1, form.repeats / 3),
        missing: form.missing,
        mismatch: form.mismatch,
        label: 0,
      },
      w,
    ),
    m = evaluate(test, w, threshold),
    review = risk >= threshold,
    cost = m.fn * loss + (m.tp + m.fp) * reviewCost;
  return (
    <div className="lab-studio">
      <p className="lab-problem">
        <strong>Use case:</strong> Score an individual fictional insurance
        claim, tune the human-review threshold, and assess precision/recall and
        review costs on an independently generated test set.
      </p>
      <div className="lab-techbar">
        <span>Interactive claim scoring</span>
        <span>Logistic regression · 800 train / 400 test</span>
      </div>
      <div className="lab-v2-controls">
        <label>
          Claim amount (₹, scale capped at ₹100,000)
          <input
            type="number"
            min="0"
            max="100000"
            value={form.amount}
            onChange={(e) =>
              setForm({
                ...form,
                amount: Math.max(
                  0,
                  Math.min(100000, Number(e.target.value) || 0),
                ),
              })
            }
          />
        </label>
        <label>
          Previous claims (0–3)
          <input
            type="number"
            min="0"
            max="3"
            value={form.repeats}
            onChange={(e) =>
              setForm({
                ...form,
                repeats: Math.round(
                  Math.max(0, Math.min(3, Number(e.target.value) || 0)),
                ),
              })
            }
          />
        </label>
        <label>
          Documents
          <select
            value={form.missing}
            onChange={(e) =>
              setForm({ ...form, missing: Number(e.target.value) })
            }
          >
            <option value={0}>Complete</option>
            <option value={1}>Missing</option>
          </select>
        </label>
        <label>
          Provider / record mismatch
          <select
            value={form.mismatch}
            onChange={(e) =>
              setForm({ ...form, mismatch: Number(e.target.value) })
            }
          >
            <option value={0}>No mismatch</option>
            <option value={1}>Mismatch present</option>
          </select>
        </label>
        <label className="lab-range">
          <span>
            Review threshold <strong>{pct(threshold)}</strong>
          </span>
          <input
            type="range"
            min=".1"
            max=".9"
            step=".05"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
          />
        </label>
      </div>
      <div className="lab-metrics">
        <div>
          <span>Model risk score</span>
          <strong>{pct(risk)}</strong>
          <small>Uncalibrated synthetic model</small>
        </div>
        <div>
          <span>Suggested route</span>
          <strong className="lab-textmetric">
            {review ? "Human review" : "Standard workflow"}
          </strong>
          <small>Not automated approval / denial</small>
        </div>
        <div>
          <span>Test precision</span>
          <strong>{pct(m.precision)}</strong>
        </div>
        <div>
          <span>Test recall</span>
          <strong>{pct(m.recall)}</strong>
        </div>
      </div>
      <div className="lab-result-card">
        <h3>Test-set decisions</h3>
        <div className="lab-v2-scroll">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Actually flagged</th>
                <th>Actually clear</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Review</th>
                <td>{m.tp}</td>
                <td>{m.fp}</td>
              </tr>
              <tr>
                <th>Standard</th>
                <td>{m.fn}</td>
                <td>{m.tn}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="lab-v2-controls">
        <label>
          Cost of missed flag (₹)
          <input
            type="number"
            min="0"
            value={loss}
            onChange={(e) => setLoss(Math.max(0, Number(e.target.value) || 0))}
          />
        </label>
        <label>
          Cost per review (₹)
          <input
            type="number"
            min="0"
            value={reviewCost}
            onChange={(e) =>
              setReviewCost(Math.max(0, Number(e.target.value) || 0))
            }
          />
        </label>
      </div>
      <p className="lab-result">
        Modeled test cost: <strong>₹{cost.toLocaleString("en-IN")}</strong>.
        Threshold changes the number of false negatives and reviewed cases. This
        synthetic example does not estimate real insurer losses.
      </p>
    </div>
  );
}
