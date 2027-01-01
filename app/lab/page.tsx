"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ScanLine,
  AudioLines,
  BrainCircuit,
  FileSearch,
  Activity,
  LineChart,
  ArrowUpRight,
  FlaskConical,
} from "lucide-react";
import Shell from "../components/site/Shell";
import { solutions } from "../components/lab/catalog";
import {
  ClaimsStudio,
  MonitoringStudio,
  ForecastStudio,
} from "../components/lab/DecisionStudios";
import RagStudio from "../components/lab/RagStudio";
import VisionStudio from "../components/lab/VisionStudio";
import VoiceStudio from "../components/lab/VoiceStudio";
import "./studio.css";

const demos = {
  claims: ClaimsStudio,
  retrieval: RagStudio,
  vision: VisionStudio,
  voice: VoiceStudio,
  monitoring: MonitoringStudio,
  forecast: ForecastStudio,
};
const icons = {
  claims: BrainCircuit,
  retrieval: FileSearch,
  vision: ScanLine,
  voice: AudioLines,
  monitoring: Activity,
  forecast: LineChart,
};
const order = [
  "vision",
  "voice",
  "claims",
  "retrieval",
  "monitoring",
  "forecast",
] as const;
function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
type Selection = (typeof solutions)[number]["id"];
function getSelection(): Selection {
  return (
    solutions.find((s) => s.id === window.location.hash.slice(1))?.id ??
    "vision"
  );
}
export default function Lab() {
  const selected = useSyncExternalStore(
    subscribe,
    getSelection,
    () => "vision" as const,
  );
  const item = solutions.find((s) => s.id === selected)!;
  const Demo = demos[selected];
  return (
    <Shell>
      <div className="site-container lab-page lab-experience">
        <header className="lab-intro lab-experience-hero">
          <div>
            <p className="eyebrow">
              <FlaskConical size={17} /> Applied AI Lab
            </p>
            <h1>
              Test AI <span>in action.</span>
            </h1>
            <p>
              Experiment with computer vision, voice intelligence, predictive
              models and real decision workflows. Bring your own inputs, tune
              the models and inspect the results.
            </p>
          </div>
          <aside className="lab-hero-aside">
            <strong>Built to be tested</strong>
            <div>
              <ScanLine size={21} /> Multi-object & motion analysis
            </div>
            <div>
              <AudioLines size={21} /> Voice-to-action NLP
            </div>
            <div>
              <Activity size={21} /> Measured model behaviour
            </div>
          </aside>
        </header>
        <div className="lab-experiment-summary">
          <span>
            <strong>6</strong> applied AI domains
          </span>
          <span>
            <strong>9</strong> hands-on experiments
          </span>
          <span>
            <strong>Browser-first</strong> inference & analytics
          </span>
        </div>
        <div className="lab-workspace lab-experience-workspace">
          <nav className="lab-navigation" aria-label="Choose a demonstration">
            <h2>Explore the lab</h2>
            {order.map((id) => {
              const s = solutions.find((x) => x.id === id)!;
              const Icon = icons[id];
              return (
                <button
                  key={s.id}
                  aria-pressed={selected === s.id}
                  onClick={() => {
                    window.location.hash = s.id;
                  }}
                >
                  <Icon size={23} />
                  <div>
                    <small>{s.short}</small>
                    <strong>{s.name}</strong>
                    <span>{s.problem}</span>
                  </div>
                </button>
              );
            })}
          </nav>
          <section className="lab-panel" aria-labelledby="demo-title">
            <div className="lab-panel-head">
              <p className="eyebrow">{item.method}</p>
              <h2 id="demo-title">{item.name}</h2>
              <p>{item.delivery}.</p>
            </div>
            <Demo key={selected} />
            <div className="lab-evidence">
              <div>
                <strong>Related portfolio work</strong>
                <p>
                  Explore the case study separately from this independent
                  experiment.
                </p>
              </div>
              <Link href={"/projects/" + item.project}>
                {item.proof} <ArrowUpRight size={16} />
              </Link>
            </div>
            {selected === "vision" && (
              <div className="lab-extra-link">
                <Link href="/projects/retinal-vessel-segmentation">
                  MSc research: retinal vessel segmentation{" "}
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            )}
          </section>
        </div>
        <p className="lab-limits">
          <strong>Independent technical demonstrations.</strong> Neural model
          weights download on first use; images and camera frames remain in your
          browser. Speech recognition may use your browser provider’s remote
          service. Sample data is fictional or generated; you can also provide
          your own inputs. These are portfolio prototypes, not client systems or
          validated production results.
        </p>
        <section className="lab-cta">
          <div>
            <h2>Have a problem worth solving?</h2>
            <p>
              From prototype to evaluated AI workflow and practical deployment
              plan.
            </p>
          </div>
          <Link className="site-primary" href="/contact">
            Discuss a problem <ArrowUpRight size={18} />
          </Link>
        </section>
      </div>
    </Shell>
  );
}
