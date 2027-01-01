export const solutions = [
  {
    id: "claims",
    name: "Claims risk & decision economics",
    short: "Predictive ML",
    problem: "High review volumes and overlooked risk",
    delivery:
      "Individual claim scoring, threshold tuning and human review routing",
    project: "insurance-claims-fraud-detection-automation",
    proof: "Insurance fraud & claims automation",
    method: "Logistic regression · held-out evaluation",
  },
  {
    id: "retrieval",
    name: "Grounded document intelligence",
    short: "GenAI / retrieval",
    problem: "Slow policy search and unsupported AI answers",
    delivery:
      "Editable knowledge base, ranked evidence, cited answers and optional browser-local generation",
    project: "healthcare-claims-patient-risk-analytics-platform",
    proof: "Healthcare risk & RAG",
    method: "BM25 · retrieval · local LLM",
  },
  {
    id: "vision",
    name: "Computer vision studio",
    short: "Computer vision",
    problem: "Visual inspection and scene understanding",
    delivery:
      "Multi-object detection, individual object and semantic segmentation, real-time movement tracking and surface inspection",
    project: "ai-movement-intelligence-platform",
    proof: "Browser-based movement intelligence",
    method: "Neural inference · image processing",
  },
  {
    id: "voice",
    name: "Voice-operated analytics assistant",
    short: "Speech / NLP",
    problem: "Hands-free business data queries",
    delivery:
      "Interactive speech-to-action: calculate sales, revenue, inventory and reorder insights, then speak the answer",
    project: "uk-train-ticketing-chatbot",
    proof: "Train ticketing NLP project",
    method: "Speech recognition · NLP tool routing · speech synthesis",
  },
  {
    id: "monitoring",
    name: "Model reliability & drift",
    short: "MLOps",
    problem: "Models degrade as incoming data changes",
    delivery:
      "Feature drift, labeled performance checks, challenger training and evaluation gate",
    project: "insurance-customer-churn-premium-forecasting",
    proof: "Churn & forecasting lifecycle",
    method: "PSI · holdout evaluation · retraining",
  },
  {
    id: "forecast",
    name: "Demand & inventory planning",
    short: "Forecasting",
    problem: "Uncertain demand and expensive inventory",
    delivery:
      "Upload demand history, compare forecasts, validate on held-out data and calculate inventory replenishment",
    project: "insurance-customer-churn-premium-forecasting",
    proof: "Forecasting experience",
    method: "Model comparison · chronological holdout",
  },
] as const;
