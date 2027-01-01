"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Volume2, Send, Table2 } from "lucide-react";
import {
  askInventory,
  csvInventory,
  inventorySample,
  money,
  parseInventory,
  type InventoryRow,
  type AnalyticsAnswer,
} from "./analyticsEngine";
type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((e: {
        results: ArrayLike<
          ArrayLike<{ transcript: string }> & { isFinal?: boolean }
        >;
        resultIndex: number;
      }) => void)
    | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start(): void;
  abort(): void;
  stop(): void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Rec;
  webkitSpeechRecognition?: new () => Rec;
};
const examples = [
  "What is the total revenue?",
  "Top three products by revenue",
  "Show revenue by category",
  "How many units were sold?",
  "What is the stock for laptops?",
  "Which products need reordering?",
  "What was our profit last month?",
];
export default function VoiceStudio() {
  const [data, setData] = useState(inventorySample),
    [csv, setCsv] = useState(csvInventory(inventorySample)),
    [q, setQ] = useState(examples[0]),
    [result, setResult] = useState<AnalyticsAnswer | null>(null),
    [voice, setVoice] = useState(false),
    [speaking, setSpeaking] = useState(false),
    [status, setStatus] = useState("Ready"),
    [error, setError] = useState(""),
    [latency, setLatency] = useState<number | null>(null),
    [history, setHistory] = useState<{ q: string; a: string }[]>([]);
  const active = useRef(false),
    recognition = useRef<Rec | null>(null),
    generation = useRef(0),
    restart = useRef<ReturnType<typeof setTimeout> | null>(null),
    dataRef = useRef<InventoryRow[]>(inventorySample),
    talking = useRef(false),
    pending = useRef(false);
  const stopAll = () => {
    active.current = false;
    generation.current++;
    if (restart.current) clearTimeout(restart.current);
    restart.current = null;
    const r = recognition.current;
    recognition.current = null;
    if (r) {
      r.onend = null;
      r.onresult = null;
      r.onerror = null;
      try {
        r.abort();
      } catch {}
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    talking.current = false;
    pending.current = false;
  };
  useEffect(() => () => stopAll(), []);
  function stopVoice() {
    stopAll();
    setVoice(false);
    setSpeaking(false);
    setStatus("Voice assistant off");
  }
  function answer(question: string) {
    const start = performance.now(),
      a = askInventory(question, dataRef.current);
    setResult(a);
    setQ(question);
    setLatency(performance.now() - start);
    setHistory((old) => [{ q: question, a: a.answer }, ...old].slice(0, 8));
    return a;
  }
  function speak(text: string, token: number, after?: () => void) {
    if (!("speechSynthesis" in window)) {
      setError(
        "Speech playback is not supported; the written response is available.",
      );
      after?.();
      return;
    }
    talking.current = true;
    setSpeaking(true);
    setStatus("Speaking answer…");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 0.95;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (generation.current !== token) return;
      talking.current = false;
      setSpeaking(false);
      after?.();
      if (!active.current) setStatus("Response complete");
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  }
  function listen(token: number) {
    if (
      !active.current ||
      token !== generation.current ||
      talking.current ||
      recognition.current
    )
      return;
    const w = window as SpeechWindow;
    const API = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!API) {
      setError(
        "Speech recognition is not available in this browser. Try Chrome or use typed questions.",
      );
      stopVoice();
      return;
    }
    const r = new API();
    recognition.current = r;
    r.lang = "en-IN";
    r.continuous = false;
    r.interimResults = false;
    pending.current = false;
    setStatus("Listening — ask an analytics question");
    r.onresult = (e) => {
      if (
        token !== generation.current ||
        recognition.current !== r ||
        pending.current
      )
        return;
      const text = Array.from(e.results)
        .slice(e.resultIndex)
        .filter((x) => x.isFinal !== false)
        .map((x) => x[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (!text) return;
      if (/^(stop|stop listening|turn off voice|exit)\b/i.test(text)) {
        stopVoice();
        return;
      }
      pending.current = true;
      const a = answer(text);
      setStatus("Analyzed request");
      // Stop recognition before speaking to avoid the assistant transcribing itself.
      r.onend = () => {
        if (recognition.current === r) recognition.current = null;
        if (token !== generation.current) return;
        speak(a.answer, token, () => {
          if (active.current)
            restart.current = setTimeout(() => listen(token), 300);
        });
      };
      try {
        r.stop();
      } catch {
        r.onend?.();
      }
    };
    r.onerror = (e) => {
      if (token !== generation.current) return;
      if (e.error === "no-speech") return;
      if (e.error === "aborted" && pending.current) return;
      setError(
        "Speech recognition: " +
          e.error +
          ". Typed questions remain available.",
      );
      stopVoice();
    };
    r.onend = () => {
      if (recognition.current === r) recognition.current = null;
      if (active.current && token === generation.current && !pending.current)
        restart.current = setTimeout(() => listen(token), 500);
    };
    try {
      r.start();
    } catch {
      setError("Could not start microphone. Check permissions.");
      stopVoice();
    }
  }
  function startVoice() {
    stopAll();
    setError("");
    active.current = true;
    setVoice(true);
    const token = ++generation.current;
    listen(token);
  }
  function applyData(text: string) {
    try {
      const parsed = parseInventory(text);
      stopVoice();
      dataRef.current = parsed;
      setData(parsed);
      setCsv(text);
      setResult(null);
      setHistory([]);
      setError("");
      setStatus("Dataset loaded");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid CSV");
    }
  }
  const totals = {
    revenue: data.reduce((s, r) => s + r.units * r.price, 0),
    units: data.reduce((s, r) => s + r.units, 0),
    risk: data.filter((r) => r.stock <= r.reorder).length,
  };
  return (
    <div className="lab-studio">
      <p className="lab-problem">
        <strong>Use case:</strong> A hands-free business analytics assistant
        that interprets requests, executes real calculations over the loaded
        inventory snapshot and speaks the results. Voice mode listens again
        after each answer.
      </p>
      <div className="lab-techbar">
        <span>{status}</span>
        <span>
          Speech recognition · intent parsing · analytics tools · speech
          synthesis
        </span>
      </div>
      <div className="lab-metrics">
        <div>
          <span>Total revenue</span>
          <strong>{money(totals.revenue)}</strong>
        </div>
        <div>
          <span>Units sold</span>
          <strong>{totals.units.toLocaleString("en-IN")}</strong>
        </div>
        <div>
          <span>At/below reorder level</span>
          <strong>{totals.risk}</strong>
          <small>{data.length} products loaded</small>
        </div>
      </div>
      <div className="lab-voice-input">
        <div className="lab-voice-head">
          <h3>Ask the business assistant</h3>
          <span>{voice ? "Voice mode active" : "Type or speak"}</span>
        </div>
        <textarea
          aria-label="Analytics question"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask about sales, revenue or stock"
          maxLength={400}
        />
        <div className="lab-studio-actions">
          <button
            className="lab-action primary"
            onClick={voice ? stopVoice : startVoice}
          >
            {voice ? <MicOff size={18} /> : <Mic size={18} />}{" "}
            {voice ? "Stop voice mode" : "Start voice mode"}
          </button>
          <button
            className="lab-action"
            disabled={!q.trim() || voice}
            onClick={() => answer(q)}
          >
            <Send size={17} /> Ask
          </button>
          {result && (
            <button
              className="lab-action"
              disabled={voice || speaking}
              onClick={() => speak(result.answer, generation.current)}
            >
              <Volume2 size={17} /> Speak answer
            </button>
          )}
        </div>
        <p className="lab-privacy-note">
          When active, speak a question normally. The assistant automatically
          executes it, reads the answer and resumes listening. Say “stop
          listening” or press Stop. Your browser&apos;s optional
          speech-recognition provider may process audio remotely.
        </p>
      </div>
      <div className="lab-presets">
        {examples.map((x) => (
          <button
            key={x}
            disabled={voice}
            onClick={() => {
              setQ(x);
              answer(x);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      {error && (
        <p className="lab-error" role="alert">
          {error}
        </p>
      )}
      {result ? (
        <div className="lab-result-card" aria-live="polite">
          <h3>Answer</h3>
          <p className="lab-v2-answer">{result.answer}</p>
          <div className="lab-v2-pills">
            <span>{result.action}</span>
            <span>{latency?.toFixed(2)} ms local processing</span>
            <span>
              {result.ok ? "Computed from data" : "Needs clarification"}
            </span>
          </div>
          {result.rows.length > 0 && (
            <div className="lab-v2-bars">
              {result.rows.slice(0, 12).map((r) => (
                <div key={r.name}>
                  <span>{r.name}</span>
                  <b>{r.label}</b>
                  <div className="lab-bar">
                    <i
                      style={{
                        width:
                          (100 * r.value) /
                            Math.max(1, ...result.rows.map((v) => v.value)) +
                          "%",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="lab-voice-await">
          Ask or speak a question to get a calculated answer.
        </div>
      )}
      <details className="lab-technical" open>
        <summary>
          <Table2 size={16} /> Current dataset · {data.length} products
        </summary>
        <div className="lab-v2-scroll">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Sold</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Reorder</th>
              </tr>
            </thead>
            <tbody>
              {data.slice(0, 20).map((r) => (
                <tr key={r.product}>
                  <td>{r.product}</td>
                  <td>{r.category}</td>
                  <td>{r.units}</td>
                  <td>{money(r.price)}</td>
                  <td>{r.stock}</td>
                  <td>{r.reorder}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <label className="lab-v2-label">
          Edit or paste your own CSV
          <textarea
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            rows={6}
            maxLength={150000}
          />
        </label>
        <div className="lab-studio-actions">
          <button className="lab-action primary" onClick={() => applyData(csv)}>
            Apply dataset
          </button>
          <label className="lab-action lab-file">
            Upload CSV
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f && f.size <= 150000) {
                  const t = await f.text();
                  setCsv(t);
                  applyData(t);
                } else if (f) setError("CSV too large.");
                e.target.value = "";
              }}
            />
          </label>
          <button
            className="lab-action"
            onClick={() => applyData(csvInventory(inventorySample))}
          >
            Reset sample
          </button>
        </div>
      </details>
      {history.length > 0 && (
        <details className="lab-technical">
          <summary>Recent questions</summary>
          {history.map((h, i) => (
            <div className="lab-v2-history" key={i}>
              <strong>{h.q}</strong>
              <p>{h.a}</p>
            </div>
          ))}
        </details>
      )}
      <details className="lab-technical">
        <summary>How it works</summary>
        <p>
          This is a bounded domain NLP tool router with entity matching, real
          aggregation and ranking, not a general-purpose LLM. It asks for
          clarification on unsupported questions. The sample is fictional;
          uploaded CSV data remains in the browser.
        </p>
      </details>
    </div>
  );
}
