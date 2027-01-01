"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Shell from "../components/site/Shell";
import { slug } from "../components/site/ProjectTile";
import { projectEvidence } from "../components/site/projectEvidence";
import { projects } from "../components/portfolio/data";
import type { Project } from "../components/portfolio/types";
import { additionalCaseStudies } from "../../data/caseStudies";
import styles from "./projects.module.css";

const filters = [
  "All work",
  "Enterprise AI",
  "Machine learning",
  "GenAI & RAG",
  "MLOps",
  "Computer vision",
  "NLP & speech",
] as const;
type Filter = (typeof filters)[number];

const categories: Record<string, Filter> = {
  ...Object.fromEntries(
    additionalCaseStudies.map((study) => [study.title, study.filter]),
  ),
  "AI Movement Intelligence Platform": "Computer vision",
  "Strategic Intelligence Stack": "Machine learning",
  "ReviewSense AI": "NLP & speech",
  "Diabetes Prediction App": "Machine learning",
  "Retina-AI": "Computer vision",
  "Glass Identification": "Machine learning",
  "Meeting Task Assignment": "NLP & speech",
};

const movement = "AI Movement Intelligence Platform";
const research = "Retinal Vessel Segmentation";

// Concise catalogue summaries only. Full case-study content is unchanged.
const summaries: Record<string, string> = {
  "Healthcare Claims & Patient Risk Analytics Platform":
    "Patient readmission and claim-denial prediction, with a RAG assistant for clinical and policy documents.",
  "Insurance Claims Fraud Detection & Automation":
    "Fraud scoring, claim-severity models and LLM-assisted document extraction to streamline claims review.",
  "Insurance Customer Churn & Premium Forecasting":
    "Churn prediction and premium forecasting, with retention insights delivered through Power BI.",
  [movement]:
    "Voluntary contribution to a UK startup MVP: browser-based pose assessment, adaptive voice coaching and secure athlete/coach workflows.",
  [research]:
    "MSc comparison of U-Net and Dense U-Net on DRIVE retinal images. Academic evaluation, not a clinically validated diagnostic product.",
  "UK Train Ticketing Chatbot":
    "Compared NLP classifiers to extract ticketing intent and entities from free-form railway queries.",
  "Strategic Intelligence Stack":
    "Customer segmentation, commercial analytics and what-if simulation in an interactive decision platform.",
  "ReviewSense AI":
    "Sentiment classification, calibrated confidence and risk-aware routing for customer reviews.",
  "Diabetes Prediction App":
    "Predictive risk-assessment prototype with probability estimates, patient history and exportable reports.",
  "Retina-AI":
    "Retinal screening prototype with image-quality checks, explainable inference and automated reporting.",
  "Glass Identification":
    "Stacking ensemble classifier served through a reproducible FastAPI and Docker deployment workflow.",
  "Meeting Task Assignment":
    "Offline Whisper transcription and NLP extraction turn meeting recordings into structured action items.",
};

function ProjectCard({ project }: { project: Project }) {
  const evidence = projectEvidence[project.title];
  const category =
    project.title === movement
      ? "Voluntary engineering · UK startup"
      : project.title === research
        ? "Academic research · MSc dissertation"
        : evidence?.category || "Engineering";
  const facts =
    evidence?.facts ||
    project.highlights?.slice(0, 3) ||
    project.tags.slice(0, 3);

  return (
    <Link href={`/projects/${slug(project.title)}`} className={styles.card}>
      <div className={styles.cardBody}>
        <p className={styles.category}>{category}</p>
        <h3 className={styles.cardTitle}>{project.title}</h3>
        <p className={styles.description}>
          {summaries[project.title] || evidence?.value || project.description}
        </p>
      </div>
      <div className={styles.cardEvidence}>
        <ul className={styles.facts} aria-label="Project evidence">
          {facts.map((fact) => {
            const match = fact.match(
              /^([0-9][0-9.,%+–—-]*[KkMm%+]*)(?:\s+)(.+)$/,
            );
            return (
              <li key={fact}>
                {match ? (
                  <>
                    <strong className={styles.factNumber}>{match[1]}</strong>
                    <span>{match[2]}</span>
                  </>
                ) : (
                  <strong className={styles.factText}>{fact}</strong>
                )}
              </li>
            );
          })}
        </ul>
        <div className={styles.cardFooter}>
          <div className={styles.tags}>
            {project.tags.slice(0, 3).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <span className={styles.caseLink}>
            Case study <span aria-hidden="true">↗</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<Filter>("All work");
  const [query, setQuery] = useState("");
  const visible = useMemo(
    () =>
      projects.filter(
        (p) =>
          (filter === "All work" ||
            categories[p.title] === filter ||
            (filter === "GenAI & RAG" &&
              p.tags.some((t) => /rag|openai|llm|ai search/i.test(t))) ||
            (filter === "MLOps" &&
              p.tags.some((t) =>
                /mlflow|docker|ci\/cd|azure ml|github actions/i.test(t),
              ))) &&
          [
            p.title,
            p.description,
            ...p.tags,
            projectEvidence[p.title]?.category,
            ...(projectEvidence[p.title]?.facts || []),
            summaries[p.title],
          ]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [filter, query],
  );

  const groups = [
    {
      id: "enterprise",
      label: "Enterprise AI case studies",
      note: "Anonymised professional work · reported outcomes",
      items: visible.filter((p) => categories[p.title] === "Enterprise AI"),
    },
    {
      id: "contribution-research",
      label: "Voluntary engineering & academic research",
      note: "Applied product engineering and MSc research",
      items: [movement, research].flatMap((title) =>
        visible.filter((p) => p.title === title),
      ),
    },
    {
      id: "independent",
      label: "Independent & applied projects",
      note: "Working systems, model evaluations and prototypes",
      items: visible.filter(
        (p) =>
          categories[p.title] !== "Enterprise AI" &&
          p.title !== movement &&
          p.title !== research,
      ),
    },
  ];

  return (
    <Shell>
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Engineering portfolio</p>
            <h1 className={styles.title}>
              Selected work<span>.</span>
            </h1>
          </div>
          <div className={styles.intro}>
            <p>
              Enterprise AI, applied engineering and research — from model
              evaluation to usable systems.
            </p>
            <Link href="/lab" className={styles.labLink}>
              Try the Applied AI Lab <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </header>

        <div className={styles.toolbar}>
          <div
            className={styles.filters}
            aria-label="Filter projects"
            role="group"
          >
            {filters.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setFilter(item)}
                className={filter === item ? styles.active : undefined}
                aria-pressed={filter === item}
              >
                {item}
              </button>
            ))}
          </div>
          <div className={styles.search}>
            <label className={styles.searchLabel}>
              <span className={styles.srOnly}>Search projects</span>
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 5 5" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search work"
              />
            </label>
          </div>
        </div>
        <div className={styles.resultBar}>
          <span role="status">
            {visible.length} of {projects.length} projects
          </span>
          {(filter !== "All work" || query !== "") && (
            <button
              type="button"
              className={styles.reset}
              onClick={() => {
                setFilter("All work");
                setQuery("");
              }}
            >
              Clear filters
            </button>
          )}
        </div>

        {groups
          .filter((group) => group.items.length > 0)
          .map((group) => (
            <section
              key={group.id}
              className={styles.section}
              aria-labelledby={group.id}
            >
              <div className={styles.sectionHead}>
                <h2 id={group.id}>{group.label}</h2>
                <p>{group.note}</p>
              </div>
              <div
                className={
                  group.id === "enterprise"
                    ? styles.enterpriseGrid
                    : styles.grid
                }
              >
                {group.items.map((project) => (
                  <ProjectCard key={project.title} project={project} />
                ))}
              </div>
            </section>
          ))}
        {visible.length === 0 && (
          <div className={styles.empty}>
            <h2>No matching projects</h2>
            <p>Try a different technology, project name or category.</p>
          </div>
        )}
      </div>
    </Shell>
  );
}
