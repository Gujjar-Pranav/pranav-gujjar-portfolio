import Link from "next/link";
import { solutions } from "../lab/catalog";
export default function BusinessImpact() {
  return (
    <div className="site-container impact-extension">
      <section className="impact-head">
        <div>
          <p className="eyebrow">From delivery to business value</p>
          <h2>Problems I can help solve.</h2>
        </div>
        <p>
          My experience spans applied ML, GenAI, vision and model operations.
          Explore the work behind each capability, then test the underlying
          engineering principles.
        </p>
      </section>
      <div className="impact-grid">
        {solutions.map((s) => (
          <article key={s.id}>
            <p className="eyebrow">{s.short}</p>
            <h3>{s.problem}</h3>
            <p>{s.delivery}.</p>
            <div>
              <Link href={"/projects/" + s.project}>Related work ↗</Link>
              <Link href={"/lab#" + s.id}>Try the lab ↗</Link>
            </div>
          </article>
        ))}
      </div>
      <section className="impact-process">
        <div>
          <p className="eyebrow">Engineering approach</p>
          <h2>Start with the decision. Build for the outcome.</h2>
          <p>
            Define the problem, establish a baseline, evaluate trade-offs and
            build a system that can be maintained.
          </p>
          <Link href="/insights">Read engineering notes ↗</Link>
        </div>
        <ol>
          {[
            "Business problem & success criteria",
            "Data, modelling & baseline",
            "Evaluation, risk & human oversight",
            "Deployment, monitoring & iteration",
          ].map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </section>
      <section className="lab-cta">
        <div>
          <h2>Let’s solve something meaningful.</h2>
          <p>
            Open to AI/ML engineering opportunities and practical AI
            collaborations.
          </p>
        </div>
        <Link href="/contact" className="site-primary">
          Connect with me ↗
        </Link>
      </section>
    </div>
  );
}
