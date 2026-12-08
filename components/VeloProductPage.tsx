import Link from "next/link";
import { PageShell, CTA } from "./PageShell";
import ProductPreview from "./ProductPreview";
import VeloLogo from "./VeloLogo";
import { products } from "@/lib/products";
import { productDetails } from "@/lib/productDetails";
import type { Product } from "@/lib/products";
import "@/app/velo-product.css";

const workflow = [
  { title: "Give every opening a place.", text: "Keep the job title, team and applicants together. See which positions are open and where applications are coming in.", detail: "Jobs & applications" },
  { title: "Keep track of the people.", text: "Review candidates and follow their progress through the pipeline. Pick up where you left off when it’s time to shortlist or follow up.", detail: "Candidates & pipeline" },
  { title: "Make room for the next conversation.", text: "See upcoming interviews alongside your hiring activity. Keep the next round in view without losing track of the rest of the pipeline.", detail: "Interviews & follow-ups" },
  { title: "Follow the offer through.", text: "Keep offers extended and offers accepted in view, so your team knows where each hiring decision stands.", detail: "Offers & decisions" },
];

export default function VeloProductPage({ product }: { product: Product }) {
  const detail = productDetails[product.slug];
  const isVelo = product.slug === "recruitment-hr";
  const workflowId = isVelo ? "hiring" : "workflow";
  return <PageShell><div className="velo-detail">
    <section className="velo-detail-hero">
      <div className="site-container">
        <Link className="velo-back-link" href="/products"><span aria-hidden="true">←</span> All products</Link>
        <div className="velo-detail-hero-grid">
          <div className="velo-detail-intro">
            {isVelo ? <VeloLogo /> : <p className="product-detail-name">{product.name}</p>}
            <p className="velo-detail-category">{product.category}</p>
            <h1>{isVelo ? <>A clearer view<br />of hiring.</> : <>{detail.headline[0]}<br />{detail.headline[1]}</>}</h1>
            <p>{isVelo ? "Open roles, candidate progress and upcoming interviews. Velo brings the day-to-day work of recruitment into one place." : detail.intro}</p>
            <div className="product-story-actions"><Link className="button-primary" href="/contact-us">Request a demo</Link><a className="velo-detail-text-link" href={`#${workflowId}`}>See how it works <span aria-hidden="true">↓</span></a></div>
          </div>
          <ProductPreview product={product} />
        </div>
        <p className="velo-detail-audience">{isVelo ? "For recruiters, HR teams and the managers they hire with." : detail.audience}</p>
      </div>
    </section>

    <section className="velo-detail-section product-detail-workflow-section" id={workflowId}>
      <div className="site-container velo-detail-content-grid">
        <div className="velo-detail-section-intro"><h2>{isVelo ? <>From an open role<br />to an accepted offer.</> : <>{detail.workflowTitle[0]}<br />{detail.workflowTitle[1]}</>}</h2><p>{isVelo ? "One hiring process, with the details kept together along the way." : detail.workflowIntro}</p></div>
        <ol className="velo-detail-workflow">{(isVelo ? workflow : detail.workflow).map((item, index) => <li key={item.title}>
          <span className="velo-detail-step" aria-hidden="true">0{index + 1}</span>
          <div><p className="velo-detail-step-label">{item.detail}</p><h3>{item.title}</h3><p>{item.text}</p></div>
        </li>)}</ol>
      </div>
    </section>

    <section className="velo-detail-section velo-detail-overview" id="overview">
      <div className="site-container velo-detail-content-grid">
        <div className="velo-detail-section-intro"><h2>{isVelo ? <>Start the day<br />with the full picture.</> : <>{detail.overviewTitle[0]}<br />{detail.overviewTitle[1]}</>}</h2><p>{isVelo ? "The dashboard puts hiring activity and the next things to do in the same view." : detail.overviewIntro}</p></div>
        <dl className="velo-detail-facts">{isVelo ? <>
          <div><dt>Where hiring stands</dt><dd>Candidate totals, open jobs, scheduled interviews and offers extended.</dd></div>
          <div><dt>What’s coming up</dt><dd>Upcoming interviews and items that need your team’s attention.</dd></div>
          <div><dt>What’s changing</dt><dd>Application activity and candidate sources, so you can see how the pipeline is developing.</dd></div>
        </> : detail.facts.map(fact => <div key={fact.title}><dt>{fact.title}</dt><dd>{fact.text}</dd></div>)}</dl>
      </div>
    </section>

    <CTA title="Take a closer look at Velo." text="Tell us how your team hires. We’ll walk you through the product." />
    <nav className="velo-detail-other" aria-label="Other products"><div className="site-container"><p>Also from Ccentrik</p><Link href="/products/sales-crm">Sales CRM <span aria-hidden="true">↗</span></Link><Link href="/products/itsm">ITSM <span aria-hidden="true">↗</span></Link></div></nav>
  </div></PageShell>;
}
