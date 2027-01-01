"use client";

import type { Education, Experience, Project, SkillGroup } from "./types";
import type { ReactNode } from "react";
import { additionalCaseStudies } from "../../../data/caseStudies";

import {
  BarChart3,
  Briefcase,
  ClipboardList,
  Code2,
  ExternalLink,
  Eye,
  FileText,
  FlaskConical,
  Github,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  LineChart,
  Lock,
  MessageCircle,
  Mic,
  Shield,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
  FolderGit2,
  Mail,
} from "lucide-react";

export const NAV = [
  { href: "#about", label: "About", icon: <Sparkles className="h-4 w-4" /> },
  {
    href: "#why",
    label: "Why Hire Me",
    icon: <ShieldCheck className="h-4 w-4" />,
  },
  {
    href: "#achievements",
    label: "Achievements",
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    href: "#experience",
    label: "Experience",
    icon: <Briefcase className="h-4 w-4" />,
  },
  { href: "#skills", label: "Skills", icon: <Wrench className="h-4 w-4" /> },
  {
    href: "#projects",
    label: "Projects",
    icon: <FolderGit2 className="h-4 w-4" />,
  },
  {
    href: "#education",
    label: "Education",
    icon: <GraduationCap className="h-4 w-4" />,
  },
  {
    href: "#certifications",
    label: "Certifications",
    icon: <FileText className="h-4 w-4" />,
  },
  { href: "#contact", label: "Contact", icon: <Mail className="h-4 w-4" /> },
];

export const experience: Experience[] = [
  {
    role: "AI/ML Engineer",
    company: "Deloitte · Bengaluru, India",
    period: "Sep 2025 — Present",
    bullets: [
      "Healthcare Claims & Patient Risk Analytics Platform — Built XGBoost patient readmission-risk and claim-denial models with feature engineering, model validation and hyperparameter tuning, improving recall by 9% over baseline.",
      "Managed ML experiments with MLflow; developed an Azure OpenAI and Azure AI Search RAG assistant for clinical and policy documents, reducing search and reporting effort by 32%.",
      "Insurance Claims Fraud Detection & Automation — Developed XGBoost fraud-scoring and claim-severity models with Python, scikit-learn and PySpark, improving precision by 11% and reducing false positives by 14%.",
      "Integrated LLM-based document extraction into FastAPI workflows with Docker and CI/CD, reducing manual claim review by 38%.",
      "Insurance Customer Churn & Premium Forecasting — Developed customer churn classifiers and time-series premium-forecasting workflows in Python and scikit-learn; supported MLflow tracking, retraining and model monitoring with Azure ML.",
      "Delivered forecast and retention insights through Power BI, helping improve campaign response by 17%.",
    ],
  },
  {
    role: "AI/ML Intern",
    company:
      "DR.VIKI (Nurtureheal Healthcare Private Limited) · Bengaluru, India",
    period: "May 2026 — Sept 2026",
    bullets: [
      "Developed healthcare AI and computer vision workflows for biomechanical analysis, movement assessment and personalized coaching.",
      "Contributed to real-time inference, secure data architecture, analytics and deployment workflows; CV reports 80%+ reduction in manual movement evaluation effort.",
    ],
  },
  {
    role: "Data Science Intern",
    company: "AI Variant · Bengaluru, India",
    period: "Nov 2025 — Feb 2026",
    bullets: [
      "Delivered two AI/ML systems covering NLP, customer segmentation, REST APIs, analytics dashboards and cloud deployment.",
      "Implemented reproducible ML pipelines and CI/CD using Python, scikit-learn, FastAPI, Streamlit and GitHub Actions; CV reports 50% faster analysis cycles.",
    ],
  },
  {
    role: "Data Science Intern",
    company: "Vertexblue Pvt Ltd · Ahmedabad, India",
    period: "Jun 2022 — Dec 2022",
    bullets: [
      "Improved forecasting accuracy by 15% using ARIMA and RNN-based time-series models in Python.",
      "Delivered analytics and automated reporting workflows contributing to 10%+ cost reduction and 30% lower manual processing overhead, as reported in CV.",
    ],
  },
  {
    role: "Operations Manager",
    company:
      "Wesco Wood Pvt Ltd · Furniture Manufacturing | Data Science & Process Improvement",
    period: "Jan 2021 — Aug 2023",
    bullets: [
      "Analysed dealer/channel performance, sales trends and marketing ROI with Python, SQL and Power BI, informing 14% marketing-budget reallocation.",
      "Used inventory and consumption analytics to refine reorder thresholds, reducing carrying costs by 9% and stock-outs by 11%.",
      "Applied statistical analysis and scikit-learn to production defects and scrap drivers, contributing to a 9% reduction in rework and waste.",
      "Built ARIMA/Prophet demand forecasts for production planning, improving forecast accuracy by 12%; automated Power BI reporting to save 15 hours per month.",
    ],
  },
];

export const education: Education[] = [
  {
    degree: "MSc in Data Science (Distinction)",
    school: "University of East Anglia, UK",
    period: "Sept 2023 — Sept 2024",
    notes: [
      "Focus: Machine Learning, NLP, Computer Vision, and Time Series",
      "Dissertation: TensorFlow U-Net / Dense U-Net retinal vessel segmentation (DRIVE); 97.34% ROC-AUC",
    ],
  },
];

export const certGroups: { title: string; items: string[] }[] = [
  {
    title: "Cloud ML & MLOps",
    items: [
      "AWS ML Engineer Associate Specialization — AWS / Coursera (Dec 2026; course completion)",
      "Explore Azure Databricks — Microsoft Learn",
      "Use Apache Spark in Azure Databricks — Microsoft Learn",
      "Train a Machine Learning Model in Azure Databricks — Microsoft Learn",
    ],
  },
  {
    title: "Generative AI & Agents",
    items: [
      "Fundamentals of Building AI Agents — IBM / Coursera (100%, Dec 2026)",
      "IBM coursework: Generative AI applications, RAG, vector databases, advanced RAG and multimodal AI",
    ],
  },
  {
    title: "Advanced (ML / DL)",
    items: [
      "Machine Learning and Deep Learning in Python & R",
      "Intermediate Machine Learning",
    ],
  },
  {
    title: "Foundations (Core ML + Python)",
    items: [
      "Machine Learning A–Z: Python & R",
      "Python for Data Science and Machine Learning Bootcamp",
      "Introduction to Machine Learning",
      "Python Programming",
    ],
  },
  {
    title: "Applied (Data / Analytics)",
    items: [
      "Pandas for Data Analysis",
      "PostgreSQL Essentials",
      "Data Visualization",
      "CV Masterclass",
    ],
  },
];

export const achievements: { title: string; note: string; icon: ReactNode }[] =
  [
    {
      title: "Production ML systems",
      note: "FastAPI + Streamlit/Next.js + Docker + CI/CD pipelines",
      icon: <ShieldCheck className="h-5 w-5 text-black/70" />,
    },
    {
      title: "Trust-aware ML delivery",
      note: "Calibration, confidence scoring, risk routing, explainability",
      icon: <Target className="h-5 w-5 text-black/70" />,
    },
    {
      title: "~15% forecasting improvement",
      note: "Predictive modeling + evaluation workflows (Python/SQL)",
      icon: <BarChart3 className="h-5 w-5 text-black/70" />,
    },
    {
      title: "~30% automation gain",
      note: "Reduced manual processing via repeatable pipelines",
      icon: <Wrench className="h-5 w-5 text-black/70" />,
    },
  ];

export const projects: Project[] = [
  ...additionalCaseStudies.map((study) => ({
    title: study.title,
    description: study.description,
    tags: study.tags,
    links: {},
    highlights: study.highlights,
    architecture: study.architecture,
  })),
  {
    title: "AI Movement Intelligence Platform",
    description:
      "Voluntary end-to-end AI product engineering contribution for an anonymised UK startup. Translated the founder's vision and Figma designs into a working Computer Vision MVP, delivering frontend, backend, real-time movement assessment, exercise validation, adaptive voice coaching, and secure athlete/coach workflows. The first MVP was reported to have more than 60 players testing the platform in the UK market. Designed a cost-conscious architecture using browser-based inference, Vercel Pro, and Supabase Free, with an upgrade path as demand grows. Reported project outcome: 80%+ reduction in manual assessment effort.",
    tags: [
      "MediaPipe Pose",
      "Computer Vision",
      "JavaScript",
      "Supabase",
      "PostgreSQL",
      "RLS",
      "Vercel",
      "Voice Coaching",
      "Full-Stack Engineering",
      "Figma",
    ],
    links: {},
    highlights: [
      "Translated the UK startup founder's vision and Figma designs into a functional AI-powered MVP, contributing across frontend, backend, and AI integration.",
      "Engineered browser-based real-time pose estimation, movement validation, repetition and hold detection, scoring, and adaptive voice coaching.",
      "Built secure athlete and coach workflows using Supabase authentication, PostgreSQL, and row-level security, with data protection considered in the architecture.",
      "Implemented 20+ exercise modules and 31 progressive challenge levels with automated assessment, progression tracking, and analytics.",
      "Delivered the first MVP for UK-market testing, with more than 60 players reported to be testing the platform.",
      "Designed a startup-budget infrastructure strategy using Vercel Pro and Supabase Free, avoiding dedicated GPU/model-serving infrastructure and allowing paid-tier upgrades when required.",
      "CV-reported outcomes include an 80%+ reduction in manual movement assessment effort and approximately US$20/month initial infrastructure spend (as reported in the updated CV).",
    ],
    architecture: [
      "Founder vision and Figma designs → responsive frontend and interactive workout experiences.",
      "Browser camera input → on-device MediaPipe Pose estimation and biomechanical movement analysis.",
      "Exercise-specific validation → repetition/hold detection, scoring, and adaptive voice coaching.",
      "Frontend and backend workflows → Supabase authentication, PostgreSQL, and row-level security for athlete/coach access.",
      "Progression and analytics → managed infrastructure on Vercel and Supabase, followed by iterative UK-market MVP testing.",
    ],
  },

  {
    title: "Strategic Intelligence Stack",
    icon: <BarChart3 className="h-5 w-5 text-black/70" />,
    description:
      "Production-grade customer segmentation and decision intelligence platform: deterministic clustering runs, segment personas and KPI insights, and scenario simulations without retraining — delivered via FastAPI APIs and an executive-ready Next.js dashboard.",
    badges: [
      { label: "Decision Intelligence", icon: <Target className="h-4 w-4" /> },
      { label: "Dashboards", icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: "Simulation", icon: <LineChart className="h-4 w-4" /> },
      { label: "Run Versioning", icon: <ShieldCheck className="h-4 w-4" /> },
    ],
    tags: [
      "Next.js",
      "FastAPI",
      "Customer Segmentation",
      "Clustering",
      "Run Management",
      "Simulation Engine",
      "REST APIs",
      "Swagger",
      "Vercel",
      "Render",
    ],
    links: {
      code: "https://github.com/Gujjar-Pranav/strategic-intelligence-stack",
      demo: "https://strategic-intelligence-stack.vercel.app",
      docs: "https://strategic-intelligence-stack.onrender.com/docs",
    },
    coverImage: "/projects/strategic-intelligence_1.png",
    screenshots: [
      "/projects/strategic-intelligence_1.png",
      "/projects/strategic-intelligence_2.png",
      "/projects/strategic-intelligence_3.png",
      "/projects/strategic-intelligence_4.png",
    ],
    highlights: [
      "Led a team of five developing reproducible K-Means segmentation; reported 20–25% better targeting, 30–35% less analysis effort and 40% faster decision cycles.",
      "Decision-oriented insights: revenue share, promo responsiveness, discount-risk, channel mix",
      "Scenario simulations operate on persisted runs (no retraining required)",
      "Executive-first UI with print-optimized exports",
    ],
    architecture: [
      "Dataset ingestion → validation + normalization → clustering pipeline",
      "Cluster analytics + persona generation → persisted run artifacts (run_id)",
      "Simulation engine applies business-rule transformations on persisted results",
      "Next.js frontend consumes run data via REST APIs → dashboards + exports",
    ],
  },

  {
    title: "ReviewSense AI",
    icon: <ShieldCheck className="h-5 w-5 text-black/70" />,
    description:
      "Trust-aware review intelligence dashboard: sentiment + calibrated confidence, risk routing, tricky-review detection, and executive insights in Streamlit.",
    badges: [
      { label: "Trust-aware", icon: <Shield className="h-4 w-4" /> },
      { label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: "Insights", icon: <LineChart className="h-4 w-4" /> },
      { label: "Metrics", icon: <BarChart3 className="h-4 w-4" /> },
    ],
    tags: [
      "Python",
      "NLP",
      "TF-IDF",
      "Linear SVM",
      "Model Calibration",
      "Streamlit",
      "Plotly",
      "scikit-learn",
      "Responsible AI",
    ],
    links: {
      code: "https://github.com/Gujjar-Pranav/review-sense-ai",
      demo: "https://review-sense-ai-mvvd48vdsasmys7ecjenpa.streamlit.app/",
    },
    coverImage: "/projects/review-sense-ai_1.png",
    screenshots: [
      "/projects/review-sense-ai_1.png",
      "/projects/review-sense-ai_2.png",
      "/projects/review-sense-ai_3.png",
      "/projects/review-sense-ai_4.png",
    ],
    highlights: [
      "Calibrated TF-IDF/SVM achieved 85.55% accuracy and 0.853 F1; confidence and risk scoring support manual review routing",
      "Detection of tricky reviews (negation, mixed sentiment, vague wording)",
      "Executive insights + explainability dashboards",
      "CI quality gates and artifact validation",
    ],
    architecture: [
      "Raw reviews → preprocessing → TF-IDF feature extraction",
      "Model training + benchmarking → best model selection",
      "Probability calibration → confidence scoring",
      "Risk routing → auto-approve vs manual review",
      "Reports (misclassifications, comparisons) → Streamlit dashboard",
    ],
  },

  {
    title: "Diabetes Prediction App",
    icon: <HeartPulse className="h-5 w-5 text-black/70" />,
    description:
      "End-to-end diabetes risk prediction with probability output, Low/Medium/High risk stratification, patient history, Excel export, and PDF report generation.",
    badges: [
      { label: "Healthcare", icon: <HeartPulse className="h-4 w-4" /> },
      { label: "PDF Reports", icon: <FileText className="h-4 w-4" /> },
      { label: "History", icon: <ClipboardList className="h-4 w-4" /> },
      { label: "Metrics", icon: <BarChart3 className="h-4 w-4" /> },
    ],
    tags: [
      "Python",
      "Logistic Regression",
      "Streamlit",
      "scikit-learn",
      "StandardScaler",
      "PDF",
      "Excel Export",
    ],
    links: {
      code: "https://github.com/Gujjar-Pranav/Diabetes_Prediction_App",
      demo: "https://diabetespredictionapp-ffcfgbmn3xxxe9ah7dl3rw.streamlit.app/",
    },
    coverImage: "/projects/diabetic_1.png",
    screenshots: [
      "/projects/diabetic_1.png",
      "/projects/diabetic_2.png",
      "/projects/diabetic_3.png",
      "/projects/diabetic_4.png",
    ],
    highlights: [
      "Risk level + probability output for decision support",
      "PDF reports with patient ID + QR + timestamp",
      "Patient history tracking + Excel export",
      "Automated ML pipeline (EDA → train → evaluate → app)",
    ],
    architecture: [
      "Dataset → preprocessing → scaling (StandardScaler)",
      "Train Logistic Regression → evaluation + metrics",
      "Persist model + scaler → app inference",
      "Streamlit UI → prediction + PDF report + patient history export",
    ],
  },

  {
    title: "Retina-AI",
    icon: <Eye className="h-5 w-5 text-black/70" />,
    description:
      "Clinical diabetic retinopathy screening MVP: patient & clinician registry → fundus upload → DR/No-DR inference with confidence + image-quality gates → risk stratification → Grad-CAM explainability → one-page clinical PDF reports, secured with role-based authentication.",
    badges: [
      { label: "Clinical AI", icon: <HeartPulse className="h-4 w-4" /> },
      { label: "Explainability", icon: <Eye className="h-4 w-4" /> },
      { label: "PDF Reports", icon: <FileText className="h-4 w-4" /> },
      { label: "Auth + Roles", icon: <Lock className="h-4 w-4" /> },
    ],
    tags: [
      "Python",
      "Streamlit",
      "PyTorch",
      "Grad-CAM",
      "OpenCV/Pillow",
      "Risk Stratification",
      "ReportLab",
      "Ruff",
      "GitHub Actions",
      "Clinical Workflow",
    ],
    links: {
      code: "https://github.com/Gujjar-Pranav/retina-ai",
      demo: "https://retina-ai-zpkddbsb6m2rf6tfgd6rjh.streamlit.app",
    },
    coverImage: "/projects/retina-ai_1.png",
    screenshots: [
      "/projects/retina-ai_1.png",
      "/projects/retina-ai_2.png",
      "/projects/retina-ai_3.png",
      "/projects/retina-ai_4.png",
    ],
    highlights: [
      "End-to-end screening workflow: Registry → Screening → Risk → Explainability → Reporting",
      "PyTorch inference with confidence + image quality gating",
      "Grad-CAM explainability embedded into clinical PDF reports",
      "Role-based access control (Admin / Registry / Screening / Reports)",
      "CI/CD via GitHub Actions (Ruff linting + import smoke tests)",
    ],
    architecture: [
      "Streamlit UI → Auth + Roles → Registry / Screening / Reports tabs",
      "Fundus upload → PyTorch model inference (DR/No-DR) + confidence scoring",
      "Quality gates + risk stratification + clinical recommendations",
      "Grad-CAM generation → PDF builder (ReportLab) → reports/*.pdf",
    ],
  },

  {
    title: "Glass Identification",
    icon: <FlaskConical className="h-5 w-5 text-black/70" />,
    description:
      "Production-style ML system: stacking ensemble + reproducible inference pipeline, FastAPI backend, Streamlit UI, Docker Compose, and CI/CD automation.",
    badges: [
      { label: "API", icon: <Code2 className="h-4 w-4" /> },
      { label: "Docker", icon: <ExternalLink className="h-4 w-4" /> },
      { label: "CI/CD", icon: <Wrench className="h-4 w-4" /> },
      { label: "Deployment", icon: <ExternalLink className="h-4 w-4" /> },
    ],
    tags: [
      "Python",
      "Ensembles",
      "Stacking",
      "SMOTE",
      "FastAPI",
      "Streamlit",
      "Docker",
      "GitHub Actions",
    ],
    links: { code: "https://github.com/Gujjar-Pranav/Glass_Identification" },
    coverImage: "/projects/glass_indetification_1.png",
    screenshots: [
      "/projects/glass_indetification_1.png",
      "/projects/glass_indetification_2.png",
      "/projects/glass_indetification_3.png",
      "/projects/glass_indetification_4.png",
    ],
    highlights: [
      "Advanced feature engineering + imbalance handling",
      "Stacking ensemble selected over tuned baselines",
      "FastAPI inference service with trained artifacts",
      "Dockerized services with CI builds",
    ],
    architecture: [
      "UCI data → cleaning → outlier handling → features",
      "Scaling + stratified split + SMOTE → training/eval",
      "Persist model + scaler + schema artifacts",
      "FastAPI /predict endpoint → Streamlit UI calls API",
    ],
  },

  {
    title: "Meeting Task Assignment",
    icon: <Mic className="h-5 w-5 text-black/70" />,
    description:
      "Local-only pipeline that turns meeting audio into structured task JSON using offline Whisper speech-to-text + rule-based NLP (no cloud/APIs).",
    badges: [
      { label: "Audio → Text", icon: <Mic className="h-4 w-4" /> },
      { label: "Task Extraction", icon: <ClipboardList className="h-4 w-4" /> },
      { label: "NLP", icon: <MessageCircle className="h-4 w-4" /> },
      { label: "JSON Output", icon: <ExternalLink className="h-4 w-4" /> },
    ],
    tags: ["Python", "Whisper", "NLP", "Automation", "Offline", "JSON"],
    links: { code: "https://github.com/Gujjar-Pranav/Meeting_task_assignment" },
    coverImage: "/projects/task_identification_output.png",
    screenshots: ["/projects/task_identification_output.png"],
    highlights: [
      "Audio (.m4a) → transcript → task candidates → JSON output",
      "Team-member aware assignment logic via skills mapping",
      "Runs fully locally with ffmpeg + Whisper",
    ],
    architecture: [
      "Meeting audio → Whisper STT → transcript.txt",
      "Sentence splitting → rule-based task identification",
      "Feature extraction → task objects → tasks_output.json",
    ],
  },
];

export const skillGroups: SkillGroup[] = [
  {
    title: "Enterprise GenAI",
    subtitle: "Retrieval and document automation",
    items: [
      "Azure OpenAI",
      "Azure AI Search",
      "RAG",
      "LLMs",
      "Prompt Engineering",
    ],
  },
  {
    title: "Cloud ML & Analytics",
    subtitle: "Model lifecycle and data workflows",
    items: [
      "XGBoost",
      "MLflow",
      "Azure ML",
      "Model Registry",
      "Azure Databricks",
      "PySpark",
      "Azure DevOps",
      "ARIMA",
      "Prophet",
    ],
  },
  {
    title: "Core",
    subtitle: "Primary tools used across projects",
    items: [
      "Python",
      "SQL",
      "scikit-learn",
      "PyTorch",
      "TensorFlow",
      "FastAPI",
      "Streamlit",
      "Docker",
    ],
  },
  {
    title: "Machine Learning",
    subtitle: "Modeling + evaluation in real workflows",
    items: [
      "Supervised/Unsupervised Learning",
      "Feature Engineering",
      "Model Evaluation (ROC-AUC, Precision/Recall)",
      "Calibration & Confidence Scoring",
      "Hyperparameter Tuning",
    ],
  },
  {
    title: "NLP & Speech",
    subtitle: "Text pipelines + speech-to-text",
    items: [
      "TF-IDF",
      "Linear SVM",
      "Text Preprocessing",
      "Rule-based NLP",
      "Speech-to-Text (Whisper)",
    ],
  },
  {
    title: "Computer Vision",
    subtitle: "Segmentation + image workflows",
    items: [
      "U-Net",
      "Image Segmentation",
      "Augmentation",
      "Dice/IoU",
      "Preprocessing (CLAHE)",
    ],
  },
  {
    title: "Data & Analytics",
    subtitle: "Pipelines + BI + visualization",
    items: [
      "pandas",
      "NumPy",
      "PostgreSQL",
      "MongoDB",
      "Matplotlib",
      "Plotly",
      "Power BI",
      "Tableau",
    ],
  },
  {
    title: "MLOps",
    subtitle: "Production readiness + repeatability",
    items: [
      "CI/CD (GitHub Actions)",
      "Model Persistence",
      "APIs",
      "Training–Inference Parity",
      "Reproducible Pipelines",
    ],
  },
];

/**
 * ✅ Project-linked skills
 * Used by the Skills UI: click a skill chip → show related projects.
 * (We keep it here so you only update this file to maintain mappings.)
 */
export type SkillToProjectsMap = Record<string, string[]>;

const PROJECT_TITLES = new Set(projects.map((p) => p.title));
const pick = (...titles: string[]) =>
  titles.filter((t) => PROJECT_TITLES.has(t));

export const SKILL_TO_PROJECTS: SkillToProjectsMap = {
  XGBoost: pick(
    "Healthcare Claims & Patient Risk Analytics Platform",
    "Insurance Claims Fraud Detection & Automation",
  ),
  MLflow: pick(
    "Healthcare Claims & Patient Risk Analytics Platform",
    "Insurance Customer Churn & Premium Forecasting",
  ),
  "Azure OpenAI": pick("Healthcare Claims & Patient Risk Analytics Platform"),
  "Azure AI Search": pick(
    "Healthcare Claims & Patient Risk Analytics Platform",
  ),
  RAG: pick("Healthcare Claims & Patient Risk Analytics Platform"),
  LLMs: pick("Insurance Claims Fraud Detection & Automation"),
  PySpark: pick("Insurance Claims Fraud Detection & Automation"),
  "Azure ML": pick("Insurance Customer Churn & Premium Forecasting"),
  "Dense U-Net": pick("Retinal Vessel Segmentation"),
  // Core tools
  Python: pick(
    "Strategic Intelligence Stack",
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Retina-AI",
    "Glass Identification",
    "Meeting Task Assignment",
  ),
  SQL: pick("Strategic Intelligence Stack"),
  "scikit-learn": pick(
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Glass Identification",
  ),
  PyTorch: pick("Retina-AI"),
  TensorFlow: pick("Retinal Vessel Segmentation"),
  FastAPI: pick("Strategic Intelligence Stack", "Glass Identification"),
  Streamlit: pick(
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Retina-AI",
    "Glass Identification",
  ),
  Docker: pick("Glass Identification"),

  // ML concepts
  "Supervised/Unsupervised Learning": pick(
    "Strategic Intelligence Stack",
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Retina-AI",
    "Glass Identification",
  ),
  "Feature Engineering": pick(
    "Strategic Intelligence Stack",
    "Glass Identification",
    "ReviewSense AI",
  ),
  "Model Evaluation (ROC-AUC, Precision/Recall)": pick(
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Glass Identification",
  ),
  "Calibration & Confidence Scoring": pick("ReviewSense AI", "Retina-AI"),
  "Hyperparameter Tuning": pick("Glass Identification", "ReviewSense AI"),

  // Voice coaching and browser speech synthesis
  "Text-to-Speech (TTS)": pick("AI Movement Intelligence Platform"),
  "Adaptive Voice Coaching": pick("AI Movement Intelligence Platform"),
  "Browser Speech Synthesis": pick("AI Movement Intelligence Platform"),

  // NLP & Speech
  "TF-IDF": pick("ReviewSense AI"),
  "Linear SVM": pick("ReviewSense AI"),
  "Text Preprocessing": pick("ReviewSense AI"),
  "Rule-based NLP": pick("Meeting Task Assignment"),
  "Speech-to-Text (Whisper)": pick("Meeting Task Assignment"),

  // Professional Computer Vision and product engineering
  "MediaPipe Pose": pick("AI Movement Intelligence Platform"),
  "Pose Estimation": pick("AI Movement Intelligence Platform"),
  "Movement Validation": pick("AI Movement Intelligence Platform"),
  "Biomechanical Analysis": pick("AI Movement Intelligence Platform"),
  "Real-Time Inference": pick("AI Movement Intelligence Platform"),
  "Voice Coaching": pick("AI Movement Intelligence Platform"),
  "Full-Stack Engineering": pick("AI Movement Intelligence Platform"),
  "Figma to Frontend": pick("AI Movement Intelligence Platform"),
  JavaScript: pick("AI Movement Intelligence Platform"),
  Supabase: pick("AI Movement Intelligence Platform"),
  "Row-Level Security": pick("AI Movement Intelligence Platform"),
  Vercel: pick(
    "AI Movement Intelligence Platform",
    "Strategic Intelligence Stack",
  ),

  // CV
  "U-Net": pick("Retinal Vessel Segmentation"),
  "Image Segmentation": pick("Retinal Vessel Segmentation"),
  Augmentation: pick(),
  "Dice/IoU": pick(),
  "Preprocessing (CLAHE)": pick(),

  // Data & Analytics
  pandas: pick(
    "Strategic Intelligence Stack",
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Retina-AI",
    "Glass Identification",
  ),
  NumPy: pick(
    "Strategic Intelligence Stack",
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Retina-AI",
    "Glass Identification",
  ),
  PostgreSQL: pick(
    "AI Movement Intelligence Platform",
    "Strategic Intelligence Stack",
  ),
  MongoDB: pick(),
  Matplotlib: pick(
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Glass Identification",
  ),
  Plotly: pick("ReviewSense AI", "Strategic Intelligence Stack"),
  "Power BI": pick(),
  Tableau: pick(),

  // MLOps
  "CI/CD (GitHub Actions)": pick(
    "Strategic Intelligence Stack",
    "Retina-AI",
    "Glass Identification",
  ),
  "Model Persistence": pick(
    "Strategic Intelligence Stack",
    "Diabetes Prediction App",
    "Glass Identification",
    "ReviewSense AI",
  ),
  APIs: pick("Strategic Intelligence Stack", "Glass Identification"),
  "Training–Inference Parity": pick(
    "Strategic Intelligence Stack",
    "Glass Identification",
    "Retina-AI",
  ),
  "Reproducible Pipelines": pick(
    "Strategic Intelligence Stack",
    "Glass Identification",
    "Retina-AI",
  ),
};
