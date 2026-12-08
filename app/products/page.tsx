import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Section, CTA } from "@/components/PageShell";
import ProductsHero from "@/components/ProductsHero";
import ProductPreview from "@/components/ProductPreview";
import VeloBanners from "@/components/VeloBanners";
import { products } from "@/lib/products";
import "./products-page.css";
export const metadata: Metadata={title:"Our Products | Ccentrik",description:"Explore Sales CRM, Velo for Recruitment & HR and ITSM tools for everyday work."};
export default function Page(){return <PageShell className="products-page"><ProductsHero /><div id="product-range">
{products.map((p,i)=><Section key={p.slug} tint={i%2===0}>{p.slug === "recruitment-hr" ? <VeloBanners /> : <div className="editorial-split"><div className="editorial-copy"><p className="section-eyebrow">{p.category}</p><h2 className="section-title">{p.name}</h2><p>{p.intro}</p><div className="product-story-actions"><Link className="button-primary" href={`/products/${p.slug}`}>Explore {p.short}</Link><Link className="button-secondary" href="/contact-us">Request a demo</Link></div></div><ProductPreview product={p} /></div>}</Section>)}</div><CTA title="Find the right fit for your team." /></PageShell>}
