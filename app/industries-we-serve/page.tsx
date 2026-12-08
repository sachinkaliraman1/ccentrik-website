import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, PageHero, Section, CTA } from "@/components/PageShell";
import Img from "@/components/Img";
import { industries } from "@/lib/content";
export const metadata: Metadata={title:"Industries We Serve | Ccentrik",description:"SAP expertise for retail, energy, chemicals, real estate and manufacturing."};

const descriptions=["Connect customer journeys with the stock, pricing and fulfilment processes behind them.","Give teams a clearer view of assets, resources and the operations they keep running.","Bring production, quality and supply-chain information into a more connected flow.","Keep project costs, property portfolios and financial reporting in view as your business grows.","Connect planning with the shop floor, so teams can respond to what is happening in production."];
export default function Page(){return <PageShell><PageHero eyebrow="Industries we serve" title="Your industry shapes the solution." text="The right SAP approach starts with how your business actually runs. We bring technology into the context of your operations." img="/img/premium/intelligent-manufacturing.webp" imgAlt="Engineer reviewing an advanced manufacturing line" />
<nav className="site-container industry-jump" aria-label="Industry sections">{industries.map((ind,i)=><a key={ind.name} href={`#industry-${i}`}>{ind.name}</a>)}</nav>
<Section>{industries.map((ind,i)=><article id={`industry-${i}`} key={ind.name} className="industry-story"><div className="editorial-split"><div className="editorial-photo"><Img src={ind.img} alt={`Illustrative view of ${ind.name.toLowerCase()}`} /></div><div className="editorial-copy"><h2 className="section-title">{ind.name}</h2><p>{descriptions[i]}</p><div className="industry-facts"><div><h3>What teams navigate</h3><ul>{ind.challenges.map(t=><li key={t}>{t}</li>)}</ul></div><div><h3>Where we help</h3><ul>{ind.services.map(t=><li key={t}>{t}</li>)}</ul></div></div><Link href="/contact-us" className="product-text-link">Discuss your industry needs ↗</Link></div></div></article>)}</Section><CTA title="Let's talk about your business." /></PageShell>}
