export const additionalCaseStudies = [
  {
    title: "Healthcare Claims & Patient Risk Analytics Platform",
    slug: "healthcare-claims-patient-risk-analytics-platform",
    category: "Enterprise AI / Healthcare",
    filter: "Enterprise AI",
    description:
      "An anonymised professional case study covering patient readmission risk, claim-denial prediction and retrieval-augmented document assistance.",
    tags: [
      "XGBoost",
      "MLflow",
      "Azure OpenAI",
      "Azure AI Search",
      "RAG",
      "Python",
    ],
    highlights: [
      "Built patient readmission-risk and claim-denial models with feature engineering, validation and hyperparameter tuning, improving recall by 9% over baseline.",
      "Tracked ML experiments with MLflow and developed an Azure OpenAI and Azure AI Search RAG assistant over clinical and policy documents, reducing search and reporting effort by 32%.",
    ],
    architecture: [
      "Feature engineering → XGBoost risk and denial models → evaluation and tuning.",
      "MLflow experiment tracking → model evaluation and comparison.",
      "Clinical and policy documents → Azure AI Search retrieval → Azure OpenAI RAG assistant.",
    ],
    facts: [
      "9% recall improvement",
      "32% less search and reporting effort",
      "Azure OpenAI + MLflow",
    ],
    problem:
      "Healthcare teams need reliable risk signals and efficient access to clinical and policy documents.",
    value:
      "Predictive analytics and retrieval-augmented document assistance, with reported improvements in recall and document search efficiency.",
    keywords: [
      "healthcare claims",
      "patient risk",
      "readmission",
      "claim denial",
      "rag assistant",
    ],
  },
  {
    title: "Insurance Claims Fraud Detection & Automation",
    slug: "insurance-claims-fraud-detection-automation",
    category: "Enterprise AI / Insurance",
    filter: "Enterprise AI",
    description:
      "An anonymised professional case study combining fraud scoring, claim-severity modelling and LLM-assisted document extraction.",
    tags: [
      "XGBoost",
      "Python",
      "scikit-learn",
      "PySpark",
      "FastAPI",
      "LLMs",
      "Docker",
      "CI/CD",
    ],
    highlights: [
      "Developed fraud-scoring and claim-severity models, improving precision by 11% and reducing false positives by 14%.",
      "Integrated LLM-based document extraction into FastAPI workflows with Docker and CI/CD, reducing manual claim review by 38%.",
    ],
    architecture: [
      "Claims data → Python/PySpark feature processing → XGBoost scoring.",
      "Claim documents → LLM-assisted extraction → FastAPI integration.",
      "Docker and CI/CD support repeatable deployment workflows.",
    ],
    facts: [
      "11% better precision",
      "14% fewer false positives",
      "38% less manual review",
    ],
    problem:
      "Insurance claim teams need more accurate fraud signals and less repetitive document review.",
    value:
      "Combined predictive fraud scoring with document automation to improve precision and reduce manual review, as reported in the CV.",
    keywords: [
      "insurance claims fraud",
      "fraud detection",
      "fraud scoring",
      "claim severity",
      "document extraction",
    ],
  },
  {
    title: "Insurance Customer Churn & Premium Forecasting",
    slug: "insurance-customer-churn-premium-forecasting",
    category: "Enterprise AI / Insurance",
    filter: "Enterprise AI",
    description:
      "An anonymised professional case study applying churn classification and time-series forecasting to insurance retention and premium planning.",
    tags: [
      "Python",
      "scikit-learn",
      "Time-series forecasting",
      "MLflow",
      "Azure ML",
      "Power BI",
    ],
    highlights: [
      "Developed churn classifiers and premium-forecasting workflows; supported MLflow tracking, retraining and monitoring with Azure ML.",
      "Delivered forecast and retention insights through Power BI, helping improve campaign response by 17%.",
    ],
    architecture: [
      "Customer information → classification workflow → churn signals.",
      "Historical premium observations → time-series forecasting → forecast insights.",
      "MLflow tracking and Azure ML monitoring → Power BI reporting.",
    ],
    facts: [
      "17% campaign response improvement",
      "Churn classification",
      "Premium forecasting",
    ],
    problem:
      "Retention teams need actionable churn signals and reliable premium forecasts.",
    value:
      "Customer retention and forecasting insights delivered through machine learning and Power BI.",
    keywords: [
      "insurance customer churn",
      "premium forecasting",
      "customer churn",
      "retention insights",
    ],
  },
  {
    title: "UK Train Ticketing Chatbot",
    slug: "uk-train-ticketing-chatbot",
    category: "Applied NLP / Project",
    filter: "NLP & speech",
    description:
      "Applied NLP project for interpreting railway ticketing queries using intent classification and entity extraction.",
    tags: [
      "Python",
      "scikit-learn",
      "NLP",
      "Intent classification",
      "Entity extraction",
      "Random Forest",
      "Gradient Boosting",
      "KNN",
    ],
    highlights: [
      "Built intent classification and entity extraction workflows in Python and scikit-learn.",
      "Benchmarked Random Forest, Gradient Boosting and KNN over 400K+ records.",
    ],
    architecture: [
      "Ticketing query data → NLP preprocessing.",
      "Intent classification and entity extraction → structured request.",
      "Random Forest, Gradient Boosting and KNN → comparative evaluation.",
    ],
    facts: ["400K+ records", "Intent classification", "Entity extraction"],
    problem:
      "Free-form railway queries need to be interpreted into structured ticketing intents and entities.",
    value:
      "A comparative applied NLP workflow for identifying ticketing intents and extracting relevant entities from text.",
    keywords: [
      "uk train ticketing chatbot",
      "train chatbot",
      "train ticket",
      "railway chatbot",
    ],
  },
  {
    title: "Retinal Vessel Segmentation",
    slug: "retinal-vessel-segmentation",
    category: "MSc Dissertation / Research",
    filter: "Computer vision",
    description:
      "MSc research comparing TensorFlow U-Net and Dense U-Net for retinal vessel segmentation on the DRIVE dataset.",
    tags: [
      "TensorFlow",
      "Deep Learning",
      "U-Net",
      "Dense U-Net",
      "DRIVE",
      "ROC-AUC",
    ],
    highlights: [
      "Compared U-Net and Dense U-Net for retinal vessel segmentation using DRIVE.",
      "Achieved a reported ROC-AUC of 97.34% in the dissertation evaluation.",
    ],
    architecture: [
      "DRIVE retinal images → segmentation data preparation.",
      "TensorFlow U-Net and Dense U-Net → vessel predictions.",
      "Model evaluation → comparison using ROC-AUC.",
    ],
    facts: ["97.34% ROC-AUC", "U-Net / Dense U-Net", "DRIVE dataset"],
    problem:
      "Accurate retinal vessel segmentation is a challenging medical-image analysis research task.",
    value:
      "A comparative deep learning dissertation evaluating retinal vessel segmentation on the DRIVE dataset; not a clinically validated diagnostic product.",
    keywords: [
      "retinal vessel segmentation",
      "msc dissertation",
      "dense u-net",
      "drive dataset",
    ],
  },
] satisfies {
  title: string;
  slug: string;
  category: string;
  filter: "Enterprise AI" | "NLP & speech" | "Computer vision";
  description: string;
  tags: string[];
  highlights: string[];
  architecture: string[];
  facts: [string, string, string];
  problem: string;
  value: string;
  keywords: string[];
}[];

export const enterpriseCaseStudies = additionalCaseStudies.filter(
  (study) => study.filter === "Enterprise AI",
);
