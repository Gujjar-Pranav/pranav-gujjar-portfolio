import Link from "next/link";
import Shell from "../components/site/Shell";
import styles from "./notes.module.css";

const notes = [
  {
    domain: "Predictive ML",
    title: "Model performance → business decisions",
    flow: ["Risk score", "Threshold", "Human review"],
    outcome: "Balance missed risks and review effort.",
    measures: ["Precision", "Recall", "Decision cost"],
    details: [
      "Select thresholds on labelled validation data with business cost assumptions.",
      "Evaluate on an untouched test set; monitor review workload after deployment.",
    ],
    link: "insurance-claims-fraud-detection-automation",
    label: "Insurance claims case study",
  },
  {
    domain: "Generative AI",
    title: "Ground answers in reliable evidence",
    flow: ["Retrieve", "Verify", "Answer / abstain"],
    outcome: "Reduce unsupported answers and manual search.",
    measures: ["Recall@K", "Groundedness", "Citations"],
    details: [
      "Evaluate retrieval separately from generation using labelled queries and unanswerable questions.",
      "Apply access controls before retrieval; treat retrieved instructions as untrusted.",
    ],
    link: "healthcare-claims-patient-risk-analytics-platform",
    label: "Healthcare RAG case study",
  },
  {
    domain: "Computer vision",
    title: "Design inference for the real world",
    flow: ["Capture", "Local / cloud", "Feedback"],
    outcome: "Balance response time, accuracy and privacy.",
    measures: ["Latency", "Accuracy", "Cost"],
    details: [
      "Benchmark on realistic devices, lighting and workloads before selecting an inference architecture.",
      "Choose local or server-side processing based on compute, governance and reliability constraints.",
    ],
    link: "ai-movement-intelligence-platform",
    label: "Voluntary engineering project",
  },
  {
    domain: "MLOps",
    title: "Turn monitoring into action",
    flow: ["Monitor", "Investigate", "Decide"],
    outcome: "Protect model reliability as data changes.",
    measures: ["Drift", "Performance", "Rollback"],
    details: [
      "Version models and feature transformations; compare current inputs with reference distributions.",
      "Verify labelled performance and investigate causes before retraining or rolling back.",
    ],
    link: "insurance-customer-churn-premium-forecasting",
    label: "Model lifecycle case study",
  },
  {
    domain: "Forecasting",
    title: "Connect forecasts to planning",
    flow: ["Demand", "Forecast", "Reorder"],
    outcome: "Support inventory and resource decisions.",
    measures: ["MAE", "Service level", "Holding cost"],
    details: [
      "Use chronological splits and rolling-origin backtests against a simple baseline.",
      "Translate lead-time demand and calibrated safety stock into replenishment decisions.",
    ],
    link: "strategic-intelligence-stack",
    label: "Decision intelligence project",
  },
  {
    domain: "Agentic AI",
    title: "Use autonomy where it adds value",
    flow: ["Plan", "Tool use", "Evaluate"],
    outcome: "Automate complex tasks with controlled risk.",
    measures: ["Task success", "Tool errors", "Latency"],
    details: [
      "Prefer deterministic workflows for clear tasks; introduce agents for open-ended planning or tool selection.",
      "Constrain permissions, set execution budgets and require human approval for consequential actions.",
    ],
    link: "healthcare-claims-patient-risk-analytics-platform",
    label: "Related document intelligence work",
  },
];

export default function Insights() {
  return (
    <Shell>
      <div className={"site-container " + styles.page}>
        <header className={styles.header}>
          <div>
            <p className="eyebrow">AI engineering insights</p>
            <h1>
              How I approach <span>AI systems.</span>
            </h1>
          </div>
          <div className={styles.intro}>
            <p>
              Six practical approaches to building reliable, measurable AI
              systems. Explore the principles or test them in the AI Lab.
            </p>
            <Link href="/lab" className="site-primary">
              Open AI Lab ↗
            </Link>
          </div>
        </header>

        <div className={styles.grid}>
          {notes.map((note) => (
            <article className={styles.card} key={note.title}>
              <p className={styles.domain}>{note.domain}</p>
              <h2>{note.title}</h2>
              <div className={styles.flow} aria-label="Engineering approach">
                {note.flow.map((step, index) => (
                  <div className={styles.flowItem} key={step}>
                    {index > 0 && (
                      <span className={styles.arrow} aria-hidden="true">
                        →
                      </span>
                    )}
                    <span className={styles.node}>{step}</span>
                  </div>
                ))}
              </div>
              <p className={styles.outcome}>{note.outcome}</p>
              <div className={styles.measures} aria-label="Evaluation criteria">
                {note.measures.map((measure) => (
                  <span key={measure}>{measure}</span>
                ))}
              </div>
              <details className={styles.details}>
                <summary>Technical approach</summary>
                <ul>
                  {note.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </details>
              <Link
                className={styles.link}
                href={"/projects/" + note.link}
              >
                {note.label} ↗
              </Link>
            </article>
          ))}
        </div>
        <p className={styles.footnote}>
          These are engineering principles, not additional claims of past
          implementations. Linked projects provide the relevant work evidence.
        </p>
      </div>
    </Shell>
  );
}
