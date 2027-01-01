import { additionalCaseStudies } from "./caseStudies";

// data/knowledge.ts

export type KBItem = {
  id: string;
  title: string;
  keywords: string[];
  answer: string;

  // Only used in project-specific replies
  link?: string;
  demo?: string;

  // Optional: lets UI (PortfolioChat) show “related projects” chips if you decide to render them
  relatedProjects?: string[];
};

export const LINKS = {
  githubProfile: "https://github.com/Gujjar-Pranav",
  linkedin: "https://www.linkedin.com/in/pranav-b-gujjar",
  resumePdf: "/Pranav_Gujjar_CV.pdf",
  whatsapp: "https://wa.me/919008913366",
  phone: "tel:+919632901006",
  email: "mailto:pranav.gujjar1990@gmail.com",
  linkedinCertifications:
    "https://www.linkedin.com/in/pranav-b-gujjar/details/certifications/",
  githubCertificatesRepo:
    "https://github.com/Gujjar-Pranav/Data-Science-Traning-Certificates",

  // Project links (used ONLY in project-specific replies)
  strategicIntelRepo:
    "https://github.com/Gujjar-Pranav/strategic-intelligence-stack",
  strategicIntelDemo: "https://strategic-intelligence-stack.vercel.app",
  strategicIntelDocs: "https://strategic-intelligence-stack.onrender.com/docs",

  retinaAiRepo: "https://github.com/Gujjar-Pranav/retina-ai",
  retinaAiDemo: "https://retina-ai-zpkddbsb6m2rf6tfgd6rjh.streamlit.app",
};

/**
 * Skill → related projects mapping (NO links here).
 * Used for “click a skill → show related projects” AND “FastAPI projects?” style chat queries.
 */
export const SKILL_PROJECT_MAP: Record<string, string[]> = {
  XGBoost: [
    "Healthcare Claims & Patient Risk Analytics Platform",
    "Insurance Claims Fraud Detection & Automation",
  ],
  MLflow: [
    "Healthcare Claims & Patient Risk Analytics Platform",
    "Insurance Customer Churn & Premium Forecasting",
  ],
  "Azure OpenAI": ["Healthcare Claims & Patient Risk Analytics Platform"],
  "Azure AI Search": ["Healthcare Claims & Patient Risk Analytics Platform"],
  RAG: ["Healthcare Claims & Patient Risk Analytics Platform"],
  LLMs: [
    "Healthcare Claims & Patient Risk Analytics Platform",
    "Insurance Claims Fraud Detection & Automation",
  ],
  PySpark: ["Insurance Claims Fraud Detection & Automation"],
  "Azure ML": ["Insurance Customer Churn & Premium Forecasting"],
  "Intent classification": ["UK Train Ticketing Chatbot"],
  "Entity extraction": ["UK Train Ticketing Chatbot"],
  "Dense U-Net": ["Retinal Vessel Segmentation"],
  "MediaPipe Pose": ["AI Movement Intelligence Platform"],
  // Core
  Python: [
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Retina-AI",
    "Glass Identification",
    "Meeting Task Assignment",
  ],
  SQL: ["Vertexblue Internship (Forecasting)"],
  "scikit-learn": [
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Glass Identification",
  ],
  PyTorch: ["Retina-AI"],
  TensorFlow: ["Retinal Vessel Segmentation"],
  FastAPI: ["Strategic Intelligence Stack", "Glass Identification"],
  Streamlit: [
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Retina-AI",
    "Glass Identification",
  ],
  Docker: ["Glass Identification"],

  // ML
  "Supervised/Unsupervised Learning": [
    "Strategic Intelligence Stack",
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Glass Identification",
  ],
  "Feature Engineering": [
    "Glass Identification",
    "Vertexblue Internship (Forecasting)",
  ],
  "Model Evaluation (ROC-AUC, Precision/Recall)": [
    "ReviewSense AI",
    "Diabetes Prediction App",
  ],
  "Calibration & Confidence Scoring": ["ReviewSense AI", "Retina-AI"],
  "Hyperparameter Tuning": ["Glass Identification", "ReviewSense AI"],

  // NLP & Speech
  "TF-IDF": ["ReviewSense AI"],
  "Linear SVM": ["ReviewSense AI"],
  "Text Preprocessing": ["ReviewSense AI", "Meeting Task Assignment"],
  "Rule-based NLP": ["Meeting Task Assignment"],
  "Speech-to-Text (Whisper)": ["Meeting Task Assignment"],

  // CV
  "Image Segmentation": ["(MSc Dissertation: Retinal vessel segmentation)"],
  "U-Net": ["(MSc Dissertation: Retinal vessel segmentation)"],
  Augmentation: ["(MSc Dissertation / CV work)"],
  "Dice/IoU": ["(MSc Dissertation / CV work)"],
  "Preprocessing (CLAHE)": ["(MSc Dissertation / CV work)"],
  "Grad-CAM": ["Retina-AI"],

  // Data & Analytics
  pandas: [
    "Strategic Intelligence Stack",
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Retina-AI",
    "Glass Identification",
  ],
  NumPy: [
    "Strategic Intelligence Stack",
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Retina-AI",
    "Glass Identification",
  ],
  PostgreSQL: ["Vertexblue Internship (Forecasting)"],
  MongoDB: ["(Project / learning experience)"],
  Matplotlib: [
    "ReviewSense AI",
    "Diabetes Prediction App",
    "Glass Identification",
  ],
  Plotly: ["ReviewSense AI"],
  "Power BI": ["(Analytics / BI work)"],
  Tableau: ["(Analytics / BI work)"],

  // MLOps
  "CI/CD (GitHub Actions)": ["Glass Identification", "Retina-AI"],
  "Model Persistence": [
    "Diabetes Prediction App",
    "Glass Identification",
    "ReviewSense AI",
  ],
  APIs: ["Strategic Intelligence Stack", "Glass Identification"],
  "Training–Inference Parity": [
    "Glass Identification",
    "Strategic Intelligence Stack",
  ],
  "Reproducible Pipelines": [
    "Strategic Intelligence Stack",
    "Glass Identification",
    "Retina-AI",
  ],
};

export const KNOWLEDGE_BASE: KBItem[] = [
  ...additionalCaseStudies.map((study) => ({
    id: study.slug,
    title: study.title,
    keywords: study.keywords,
    answer:
      "**" +
      study.title +
      "**\n\n" +
      study.description +
      "\n\n" +
      study.highlights.map((item) => "- " + item).join("\n") +
      "\n\n[View case study](/projects/" +
      study.slug +
      ")",
  })),
  {
    id: "about",
    title: "About",
    keywords: [
      "about",
      "summary",
      "profile",
      "who is pranav",
      "who are you",
      "tell me about",
      "bio",
      "introduction",
    ],
    answer:
      "Pranav Gujjar is an AI/ML Engineer at Deloitte (Sep 2025–Present) with experience in production machine learning, GenAI and computer vision across healthcare, insurance and manufacturing. MSc Data Science (Distinction), University of East Anglia. Core tools: Python, XGBoost, scikit-learn, MLflow, Azure OpenAI, Azure AI Search, FastAPI and Docker.",
  },

  {
    id: "whyhire",
    title: "Why hire",
    keywords: [
      "why hire",
      "hire",
      "why should we hire",
      "strength",
      "strengths",
      "why pranav",
      "value",
      "fit",
    ],
    answer:
      "Why hire Pranav:\n- Production-ready delivery: APIs + dashboards + persisted artifacts\n- Reliable ML: calibration, confidence scoring, risk routing, human-in-the-loop\n- Measurable ROI: forecasting gains, cost reduction, automation improvements\n- Engineering mindset: reproducibility, training–inference parity, CI checks",
  },

  {
    id: "experience",
    title: "Experience",
    keywords: [
      "experience",
      "exp",
      "work",
      "intern",
      "internship",
      "career",
      "job",
    ],
    answer:
      "**Professional experience**\n- Deloitte — AI/ML Engineer (Sep 2025–Present): healthcare risk and claims models, RAG, insurance fraud automation, churn and premium forecasting.\n- Wesco Wood Pvt Ltd — Operations Manager (Jan 2021–Aug 2023): data science and process improvement.\n\n**Internship experience**\n- DR.VIKI — AI/ML Intern (May–Sep 2026).\n- AI Variant — Data Science Intern (Nov 2025–Feb 2026).\n- Vertexblue — Data Science Intern (Jun–Dec 2022).\n\n**Voluntary project:** AI Movement Intelligence Platform for an anonymised UK startup, not formal employment.\n[Full experience](/about)",
  },

  {
    id: "achievements",
    title: "Achievements / ROI",
    keywords: [
      "achievement",
      "achievements",
      "roi",
      "impact",
      "metrics",
      "results",
      "numbers",
      "forecasting",
      "cost reduction",
      "automation",
    ],
    answer:
      "**Reported achievement metrics:**\n- Healthcare: 9% recall improvement and 32% reduction in search/reporting effort.\n- Insurance: 11% higher fraud precision, 14% fewer false positives, 38% less manual review, 17% better campaign response.\n- Manufacturing: 9% lower carrying costs, 11% fewer stock-outs, 12% better forecasting accuracy.\n- Movement intelligence: 80%+ lower manual assessment effort.\n- MSc dissertation: 97.34% ROC-AUC.",
  },

  {
    id: "education",
    title: "Education",
    keywords: [
      "education",
      "educa",
      "edcation",
      "eduction",
      "study",
      "studies",
      "degree",
      "msc",
      "master",
      "university",
      "uea",
      "east anglia",
      "dissertation",
    ],
    answer:
      "MSc Data Science (Distinction), University of East Anglia, UK (Sep 2023–Sep 2024). Dissertation: TensorFlow U-Net and Dense U-Net retinal vessel segmentation on DRIVE; achieved 97.34% ROC-AUC. Coursework: statistical modelling, time series, deep learning, computer vision and NLP. [Research case study](/projects/retinal-vessel-segmentation)",
  },

  {
    id: "certifications",
    title: "Certifications",
    keywords: [
      "certification",
      "certifications",
      "certi",
      "certificate",
      "certificates",
      "courses",
      "training",
      "course",
      "upskilling",
      "linkedin certifications",
      "github certificates",
    ],
    answer:
      "**Courses and learning achievements**\n- AWS ML Engineer Associate Specialization — AWS / Coursera, Dec 2026 (course completion, not the proctored AWS exam).\n- IBM Fundamentals of Building AI Agents — Dec 2026, 100%.\n- Microsoft Learn: Explore Azure Databricks; Use Apache Spark in Azure Databricks; Train a Machine Learning Model in Azure Databricks.\n- IBM coursework in GenAI applications, RAG, vector databases and multimodal AI.\n[Selected credentials](/about#certifications)",
  },

  {
    id: "links",
    title: "Links",
    keywords: [
      "links",
      "link",
      "link details",
      "all links",
      "profiles",
      "social",
      "github link",
      "linkedin link",
      "resume link",
      "cv link",
      "certifications link",
      "certificate link",
    ],
    // As requested: "links" should NOT include specific project links
    answer:
      `Links:\n` +
      `- GitHub: ${LINKS.githubProfile}\n` +
      `- LinkedIn: ${LINKS.linkedin}\n` +
      `- Download CV: [Pranav_Gujjar_CV.pdf](${LINKS.resumePdf})\n` +
      `- WhatsApp: ${LINKS.whatsapp}\n` +
      `- Call: ${LINKS.phone}\n` +
      `- Email: ${LINKS.email}\n` +
      `- LinkedIn Certifications: ${LINKS.linkedinCertifications}\n` +
      `- GitHub Certificates Repo: ${LINKS.githubCertificatesRepo}`,
  },

  {
    id: "contact",
    title: "Contact",
    keywords: [
      "contact",
      "email",
      "phone",
      "call",
      "whatsapp",
      "reach",
      "message",
    ],
    answer: `Contact Pranav:\n- Email: ${LINKS.email}\n- WhatsApp: ${LINKS.whatsapp}\n- Call: ${LINKS.phone}\n- Location: Bangalore, India (open to relocation & remote)`,
  },

  {
    id: "skills",
    title: "Skills",
    keywords: [
      "skills",
      "skill",
      "stack",
      "tech",
      "mlops",
      "deployment",
      "ats",
      "tools",
    ],
    answer:
      "**Programming & analytics:** Python, SQL, PySpark, pandas, NumPy, R, PostgreSQL, Power BI.\n**Machine learning:** XGBoost, scikit-learn, classification, regression, clustering, ARIMA, Prophet, RNN, feature engineering, tuning, evaluation.\n**GenAI/NLP:** Azure OpenAI, RAG, Azure AI Search, LLMs, prompt engineering, TF-IDF, SVM.\n**Deep learning/CV:** PyTorch, TensorFlow, CNNs, U-Net, Dense U-Net, MediaPipe Pose, OpenCV, Grad-CAM.\n**MLOps:** MLflow, Azure ML, Model Registry, FastAPI, Docker, GitHub Actions, Azure DevOps, CI/CD.\n**Cloud/tools:** Azure Databricks, Vercel, Supabase, Render, Streamlit.\n[Explore expertise](/expertise)",
  },

  {
    id: "skill-projects",
    title: "Skill → Projects",
    keywords: [
      "skill projects",
      "skill to project",
      "projects by skill",
      "related projects",
      "which projects use",
      "fastapi projects",
      "streamlit projects",
      "pytorch projects",
      "docker projects",
      "ci/cd projects",
      "github actions projects",
      "grad-cam projects",
    ],
    answer:
      "Tell me a skill (example: “Streamlit”, “FastAPI”, “PyTorch”, “Grad-CAM”, “CI/CD”), and I’ll list the related projects.\n" +
      "Note: I won’t include project links unless you ask for a specific project by name.",
  },

  {
    id: "projects",
    title: "Projects",
    keywords: [
      "projects",
      "project",
      "portfolio",
      "work samples",
      "case studies",
      "project list",
    ],
    answer:
      "**Enterprise AI case studies**\n- Healthcare Claims & Patient Risk Analytics Platform\n- Insurance Claims Fraud Detection & Automation\n- Insurance Customer Churn & Premium Forecasting\n\n**Voluntary project**\n- AI Movement Intelligence Platform\n\n**Applied projects**\n- Strategic Intelligence Stack\n- ReviewSense AI\n- UK Train Ticketing Chatbot\n- Retina-AI\n- Diabetes Prediction App\n- Glass Identification\n- Meeting Task Assignment\n\n**Academic research:** Retinal Vessel Segmentation (97.34% ROC-AUC).\n[Explore all projects](/projects)",
  },

  // --- Specific projects ---

  {
    id: "movement-intelligence",
    title: "AI Movement Intelligence Platform",
    keywords: [
      "movement intelligence",
      "movement intelligence platform",
      "movement intelligence project",
      "voluntary UK startup AI project",
      "movement AI",
      "ai movement intelligence",
      "real time exercise detection",
      "mediapipe pose",
      "uk startup movement platform",
    ],
    answer:
      "**AI Movement Intelligence Platform**\n\n" +
      "**Voluntary AI Engineering Contribution | UK Startup**\n\n" +
      "Pranav voluntarily contributed to a UK startup to turn the founder's product vision and Figma designs into a working AI-powered exercise platform. His responsibilities span frontend development, backend engineering, real-time Computer Vision, movement validation, adaptive voice coaching, and deployment.\n\n" +
      "**How the system works:**\n" +
      "- The browser camera captures an athlete's movements.\n" +
      "- MediaPipe Pose estimates body landmarks directly in the browser.\n" +
      "- Exercise-specific logic evaluates movement, repetitions, holds, and progression.\n" +
      "- Browser Speech Synthesis converts coaching feedback into spoken workout instructions.\n" +
      "- Supabase authentication, PostgreSQL, and row-level security support athlete and coach workflows.\n\n" +
      "**MVP and engineering outcomes:**\n" +
      "- 60+ players were reported to test the first MVP in the UK market.\n" +
      "- 20+ exercise modules and 31 progressive challenge levels.\n- 80%+ reported reduction in manual assessment effort.\n" +
      "- Cost-conscious architecture using Vercel Pro and Supabase Free, with browser-based AI inference.\n" +
      "- Security and data-protection considerations incorporated into the implementation.\n\n" +
      "**[View movement intelligence case study](/projects/ai-movement-intelligence-platform)**",
  },

  {
    id: "strategic-intelligence",
    title: "Strategic Intelligence Stack",
    keywords: [
      "strategic intelligence",
      "strategic intelligence stack",
      "segmentation",
      "customer segmentation",
      "decision intelligence",
      "clustering",
      "run management",
      "simulation",
      "scenario simulation",
      "fastapi",
      "nextjs",
      "vercel",
      "render",
      "swagger",
      "api docs",
    ],
    link: LINKS.strategicIntelRepo,
    demo: LINKS.strategicIntelDemo,
    answer:
      "Strategic Intelligence Stack:\n- Team of five; reported 20–25% improved campaign targeting, 30–35% less analysis effort and 40% faster decision cycles.\n- Production-grade customer segmentation + decision intelligence system\n- Deterministic segmentation runs with persisted artifacts (run_id)\n- Segment personas + KPI insights (revenue share, promo responsiveness, discount risk, channel mix)\n- Scenario simulations on persisted runs (no retraining)\n- FastAPI backend + Swagger API docs; Next.js executive-ready dashboard\n\nGitHub: " +
      LINKS.strategicIntelRepo +
      "\nLive App: " +
      LINKS.strategicIntelDemo +
      "\nAPI Docs (Swagger): " +
      LINKS.strategicIntelDocs,
  },

  {
    id: "retina-ai",
    title: "Retina-AI",
    keywords: [
      "retina-ai",
      "retina ai",
      "retina",
      "diabetic retinopathy",
      "retinopathy",
      "dr screening",
      "fundus",
      "fundus image",
      "grad-cam",
      "explainability",
      "clinical pdf",
      "pdf report",
      "screening",
      "registry",
      "role based",
      "authentication",
      "pytorch",
      "streamlit",
    ],
    link: LINKS.retinaAiRepo,
    demo: LINKS.retinaAiDemo,
    answer:
      "Retina-AI — Clinical Diabetic Retinopathy Screening (MVP):\n- End-to-end workflow: patient/clinician registry → fundus upload → DR/No-DR inference\n- Confidence + image-quality gates + automatic risk stratification\n- Grad-CAM explainability integrated into the workflow\n- One-page clinical PDF reports (patient summary, prediction + confidence, risk factors, quality metrics, Grad-CAM, clinician notes)\n- Role-based authentication (Admin / Registry / Screening / Reports)\n- CI/CD via GitHub Actions (Ruff linting + import smoke tests)\n\nGitHub: " +
      LINKS.retinaAiRepo +
      "\nLive Demo: " +
      LINKS.retinaAiDemo,
  },

  {
    id: "reviewsense",
    title: "ReviewSense AI",
    keywords: [
      "reviewsense",
      "review sense",
      "review-sense",
      "sentiment dashboard",
      "confidence",
      "calibration",
      "risk routing",
    ],
    link: "https://github.com/Gujjar-Pranav/review-sense-ai",
    demo: "https://review-sense-ai-mvvd48vdsasmys7ecjenpa.streamlit.app/",
    answer:
      "ReviewSense AI:\n- 85.55% accuracy and 0.853 F1\n- TF-IDF + Linear SVM + probability calibration\n- Confidence & risk scoring for auto-approve vs human review\n- Tricky review detection (negation, mixed sentiment)\n- Streamlit dashboard with insights\n\nGitHub: https://github.com/Gujjar-Pranav/review-sense-ai\nDemo: https://review-sense-ai-mvvd48vdsasmys7ecjenpa.streamlit.app/",
  },

  {
    id: "glass",
    title: "Glass Identification",
    keywords: [
      "glass",
      "glass identification",
      "stacking",
      "smote",
      "fastapi",
      "docker",
      "cicd",
      "glass_identification",
    ],
    link: "https://github.com/Gujjar-Pranav/Glass_Identification",
    answer:
      "Glass Identification:\n- Stacking ensemble + SMOTE (imbalance handling)\n- FastAPI backend + Streamlit UI\n- Docker / Compose + CI/CD automation\n\nGitHub: https://github.com/Gujjar-Pranav/Glass_Identification",
  },

  {
    id: "diabetes",
    title: "Diabetes Prediction App",
    keywords: [
      "diabetes",
      "diabetic",
      "diabatic",
      "doiabativs",
      "diabetes app",
      "diabetes prediction",
      "logistic regression",
      "pdf report",
      "excel export",
      "patient history",
      "diabetes_prediction_app",
    ],
    link: "https://github.com/Gujjar-Pranav/Diabetes_Prediction_App",
    demo: "https://diabetespredictionapp-ffcfgbmn3xxxe9ah7dl3rw.streamlit.app/",
    answer:
      "Diabetes Prediction App:\n- Logistic Regression + StandardScaler\n- Probability output + risk levels (Low/Med/High)\n- PDF report + patient history + Excel export\n\nGitHub: https://github.com/Gujjar-Pranav/Diabetes_Prediction_App\nDemo: https://diabetespredictionapp-ffcfgbmn3xxxe9ah7dl3rw.streamlit.app/",
  },

  {
    id: "meeting",
    title: "Meeting Task Assignment",
    keywords: [
      "meeting",
      "whisper",
      "audio",
      "task assignment",
      "stt",
      "asr",
      "json tasks",
      "meeting_task_assignment",
    ],
    link: "https://github.com/Gujjar-Pranav/Meeting_task_assignment",
    answer:
      "Meeting Task Assignment:\n- Offline Whisper speech-to-text + rule-based NLP\n- Meeting audio → transcript → tasks_output.json\n- Fully local (no cloud)\n\nGitHub: https://github.com/Gujjar-Pranav/Meeting_task_assignment",
  },
];
