import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell, PageHero, Section, CTA } from "@/components/PageShell";
import { insightArticles } from "@/lib/insightArticles";
import { posts } from "@/lib/content";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  return { title: `${p?.title ?? "Insight"} – Ccentrik` };
}

export default async function Page({ params }: P) {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <PageShell>
      <PageHero eyebrow={`${p.tag} · ${p.date}`} title={p.title} img={p.img} />
      <Section>
        <div className="article-layout"><aside className="article-aside"><p>Ccentrik perspectives</p><p className="mt-3">{p.date}</p><p className="mt-3">{p.tag}</p></aside><article className="article-body"><p className="!text-xl !text-copy">{p.summary}</p>
          {(insightArticles[p.slug] ?? []).map(section => <section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(t => <p className="mb-5 text-[16px] text-copy" key={t}>{t}</p>)}</section>)}
          <Link href="/insights" className="link-u inline-block text-sm font-semibold text-brand">← Back to Insights</Link>
        </article></div>
      </Section>
      <CTA />
    </PageShell>
  );
}