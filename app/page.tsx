import Image from "next/image";
import Link from "next/link";
import Shell from "./components/site/Shell";
import { solutions } from "./components/lab/catalog";
import styles from "./home.module.css";

const healthcare =
  "/projects/healthcare-claims-patient-risk-analytics-platform";
const insurance = "/projects/insurance-claims-fraud-detection-automation";
const movement = "/projects/ai-movement-intelligence-platform";

const outcomes = [
  {
    value: "9%",
    label: "Higher recall",
    detail: "Healthcare risk models",
    href: healthcare,
  },
  {
    value: "32%",
    label: "Less search & reporting effort",
    detail: "Clinical & policy RAG",
    href: healthcare,
  },
  {
    value: "38%",
    label: "Less manual claim review",
    detail: "LLM document automation",
    href: insurance,
  },
  {
    value: "97.34%",
    label: "ROC-AUC",
    detail: "MSc retinal segmentation · DRIVE",
    href: "/projects/retinal-vessel-segmentation",
  },
];

const featured = [
  {
    category: "Enterprise AI · Healthcare",
    title: "Claims & patient risk analytics",
    description:
      "XGBoost risk prediction and a retrieval-augmented assistant for clinical and policy documents.",
    evidence: "9% recall improvement · 32% less search effort",
    stack: "XGBoost / Azure OpenAI / MLflow",
    href: healthcare,
  },
  {
    category: "Enterprise AI · Insurance",
    title: "Fraud detection & claims automation",
    description:
      "Predictive fraud scoring and LLM-based document extraction integrated into API workflows.",
    evidence: "11% better precision · 14% fewer false positives",
    stack: "PySpark / FastAPI / Docker",
    href: insurance,
  },
  {
    category: "Voluntary engineering · UK startup",
    title: "AI movement intelligence",
    description:
      "Real-time pose assessment, exercise validation and adaptive voice coaching in the browser.",
    evidence: "60+ players in reported MVP testing",
    stack: "MediaPipe / JavaScript / Supabase",
    href: movement,
  },
];

const steps = [
  { title: "Define", detail: "Business problem & success criteria" },
  { title: "Build", detail: "Data, model selection & baseline" },
  { title: "Evaluate", detail: "Trade-offs, reliability & human review" },
  { title: "Deliver", detail: "Deployment, monitoring & iteration" },
];

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

export default function Home() {
  return (
    <Shell>
      <div className={styles.home}>
        <div className={styles.heroWash}>
          <section
            className={styles.container + " " + styles.hero}
            aria-labelledby="home-title"
          >
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                AI/ML Engineer &amp; Data Scientist
              </p>
              <h1 id="home-title" className={styles.heroTitle}>
                Building AI systems that <span>deliver real value.</span>
              </h1>
              <p className={styles.lead}>
                I build predictive models, generative AI applications and
                computer vision systems that help businesses make better
                decisions, reduce manual effort and turn complex problems into
                practical solutions.
              </p>
              <p className={styles.domains}>
                Healthcare <span>·</span> Insurance <span>·</span> Manufacturing
              </p>
              <div className={styles.actions}>
                <Link href="/projects" className={styles.primary}>
                  Explore my work <Arrow />
                </Link>
                <Link href="/lab" className={styles.secondary}>
                  Try the AI Lab <Arrow />
                </Link>
                <a
                  href="/Pranav_Gujjar_CV.pdf"
                  className={styles.secondary}
                  download
                >
                  Download CV <Arrow />
                </a>
              </div>
            </div>
            <figure className={styles.profile}>
              <div className={styles.portrait}>
                <Image
                  src="/images/pranav-gujjar-profile-final.jpg"
                  alt="Pranav Gujjar"
                  fill
                  priority
                  sizes="(max-width: 640px) 245px, 285px"
                  className={styles.photo}
                />
              </div>
              <figcaption className={styles.profileCaption}>
                <strong>Pranav Gujjar</strong>
                <span>MSc Data Science · Distinction</span>
              </figcaption>
            </figure>
          </section>
        </div>

        <section
          className={styles.container + " " + styles.outcomes}
          aria-labelledby="outcomes-title"
        >
          <div className={styles.proofHeading}>
            <h2 id="outcomes-title">Impact in numbers</h2>
            <p>Reported professional outcomes and academic evaluation</p>
          </div>
          <div className={styles.metricGrid}>
            {outcomes.map((metric) => (
              <Link
                href={metric.href}
                key={metric.label}
                className={styles.metric}
              >
                <div className={styles.metricTop}>
                  <span className={styles.metricValue}>{metric.value}</span>
                  <Arrow />
                </div>
                <strong>{metric.label}</strong>
                <span className={styles.metricDetail}>{metric.detail}</span>
              </Link>
            ))}
          </div>
        </section>

        <section
          className={styles.container + " " + styles.section}
          aria-labelledby="work-title"
        >
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.eyebrow}>What I have delivered</p>
              <h2 id="work-title">Selected engineering work.</h2>
            </div>
            <Link className={styles.textLink} href="/projects">
              View all projects <Arrow />
            </Link>
          </div>
          <div className={styles.workGrid}>
            {featured.map((project) => (
              <article key={project.href} className={styles.workCard}>
                <p className={styles.category}>{project.category}</p>
                <h3>
                  <Link href={project.href}>{project.title}</Link>
                </h3>
                <p className={styles.description}>{project.description}</p>
                <div className={styles.workEvidence}>{project.evidence}</div>
                <p className={styles.stack}>{project.stack}</p>
                <Link href={project.href} className={styles.textLink}>
                  Explore case study <Arrow />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section
          className={styles.container + " " + styles.section}
          aria-labelledby="capabilities-title"
        >
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.eyebrow}>What I can deliver</p>
              <h2 id="capabilities-title">Solve problems that matter.</h2>
            </div>
            <Link className={styles.textLink} href="/expertise">
              Explore expertise <Arrow />
            </Link>
          </div>
          <p className={styles.sectionIntro}>
            Explore how my skills address business pain points, then test the
            engineering principles in the independent AI Lab.
          </p>
          <div className={styles.solutionGrid}>
            {solutions.map((solution) => (
              <article key={solution.id} className={styles.solutionCard}>
                <p className={styles.category}>{solution.short}</p>
                <h3>{solution.problem}</h3>
                <p className={styles.description}>{solution.delivery}.</p>
                <div className={styles.solutionLinks}>
                  <Link
                    className={styles.textLink}
                    href={"/projects/" + solution.project}
                  >
                    Related work <Arrow />
                  </Link>
                  <Link
                    className={styles.textLink}
                    href={"/lab#" + solution.id}
                  >
                    Try demo <Arrow />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          className={styles.container + " " + styles.approach}
          aria-labelledby="approach-title"
        >
          <div className={styles.approachIntro}>
            <p className={styles.eyebrow}>How I engineer</p>
            <h2 id="approach-title">From problem to production.</h2>
            <Link href="/insights" className={styles.textLink}>
              Read engineering notes <Arrow />
            </Link>
          </div>
          <ol className={styles.steps}>
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className={styles.stepNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <strong>{step.title}</strong>
                <span>{step.detail}</span>
              </li>
            ))}
          </ol>
        </section>

        <section
          className={styles.container + " " + styles.contact}
          aria-labelledby="contact-title"
        >
          <div>
            <h2 id="contact-title">Let’s solve something meaningful.</h2>
            <p>
              Open to AI/ML engineering opportunities and practical AI
              collaborations.
            </p>
          </div>
          <Link href="/contact" className={styles.primary}>
            Connect with me <Arrow />
          </Link>
        </section>
      </div>
    </Shell>
  );
}
