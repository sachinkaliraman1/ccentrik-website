import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell, PageHero, Section, CTA } from "@/components/PageShell";
import { Principles } from "@/components/InnerContent";
import { services } from "@/lib/content";
import { getDetail } from "@/lib/serviceNav";
type P={params:Promise<{slug:string}>};
export const dynamicParams=false;
export const generateStaticParams=()=>services.map(s=>({slug:s.slug}));
export async function generateMetadata({params}:P):Promise<Metadata>{const {slug}=await params;const s=services.find(x=>x.slug===slug);return {title:`${s?.title??"Service"} | Ccentrik`,description:s?.intro};}
const photos:Record<string,string>={implementation:"intelligent-manufacturing","upgrades-and-migration":"cloud-infrastructure",ams:"data-insights","tm-staff-augmentation":"people-collaboration","system-integrations":"cloud-applications","business-digital-transformation":"ai-human"};
export default async function Page({params}:P){const {slug}=await params;const s=services.find(x=>x.slug===slug);if(!s)notFound();const d=getDetail(slug);return <PageShell><PageHero eyebrow="What we do" title={s.title} text={s.intro} img={`/img/premium/${photos[slug]}.webp`} actions={<><Link href="/contact-us" className="button-primary">Discuss your requirements</Link><a href="#scope" className="button-secondary">Explore the scope</a></>}/>
<div id="scope" className="product-page-anchor"><Section title="Built around your business." sub="Agree the priorities first, then shape the work around your systems, people and delivery needs."><div className="product-benefits">{s.points.map(t=><div key={t}><span aria-hidden>↗</span><h3>{t}</h3></div>)}</div></Section></div>
<Section title="Where our team helps." tint><Principles items={d.features}/></Section>
<Section title="A clear path through delivery."><ol className="product-process">{[["Assess","Understand the current landscape, key dependencies and business priorities."],["Define","Agree the scope, responsibilities, acceptance criteria and delivery plan."],["Work together","Deliver in agreed stages with testing, regular reviews and clear decisions."],["Hand over & improve","Document the solution, support adoption and agree the next improvements."]].map(([t,b],i)=><li key={t}><span className="product-process-number">0{i+1}</span><h3>{t}</h3><p>{b}</p></li>)}</ol></Section>
<Section title="What the engagement can cover." tint><div className="principle-grid">{d.offerings.map(t=><div className="principle-item" key={t}><h3 className="!text-lg">{t}</h3></div>)}</div></Section>
<Section title="Explore related services."><div className="service-directory">{services.filter(x=>x.slug!==slug).slice(0,3).map(o=><Link href={`/services/${o.slug}`} className="service-directory-item" key={o.slug}><h3>{o.title}</h3><p>{o.intro}</p><span aria-hidden>↗</span></Link>)}</div></Section><CTA title="Let's put the right expertise to work."/></PageShell>}
