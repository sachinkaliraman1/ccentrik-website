import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, PageHero, Section, CTA } from "@/components/PageShell";
import Img from "@/components/Img";
import ImageBanner from "@/components/ImageBanner";
import ServicesExplorer from "@/components/ServicesExplorer";
import { services } from "@/lib/content";
export const metadata: Metadata = { title: "What We Do | Ccentrik", description: "SAP implementation, migration, AMS, integration, staff augmentation and digital transformation." };
export default function Page() {
 return <PageShell><PageHero eyebrow="What we do" title="From your first SAP decision to what comes next." text="Implement, modernise, connect and support. Find the expertise you need for the stage your business is at." img="/img/premium/people-collaboration.webp" imgAlt="Illustrative scene of consultants planning an enterprise project" actions={<a href="#services" className="button-primary">Explore our services</a>} />
 <div id="services" className="product-page-anchor"><Section title="Expertise for the whole journey." sub="Start with a specific challenge. We'll bring the right people and a clear plan."><div className="service-directory photo-service-directory">{services.map((s,i)=><Link href={`/services/${s.slug}`} key={s.slug} className="service-directory-item"><Img className="service-directory-photo" src={`/img/premium/${["intelligent-manufacturing","cloud-infrastructure","data-insights","people-collaboration","cloud-applications","ai-human"][i]}.webp`} alt="" /><h3>{s.title}</h3><p>{s.intro}</p><span aria-hidden>↗</span></Link>)}</div></Section></div>
 <section aria-label="Specialist SAP capabilities"><ServicesExplorer /></section>
 <ImageBanner image="/img/premium/cloud-infrastructure.webp" alt="Modern data centre infrastructure" title="Connected systems. Clearer possibilities." text="Bring your applications, data and people into a more connected way of working." href="/services/system-integrations" label="Explore integrations" />
 <Section title="Clarity before complexity." tint><ol className="product-process">{[["Understand", "Map your current processes, priorities and constraints with the people who run them."],["Plan", "Agree the scope, responsibilities, delivery stages and what success should look like."],["Deliver", "Configure, develop and test with your team involved throughout."],["Improve", "Support adoption and use feedback to decide what to improve next."]].map(([t,d],i)=><li key={t}><span className="product-process-number">0{i+1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol></Section><CTA title="What does your business need next?" /></PageShell>;
}
