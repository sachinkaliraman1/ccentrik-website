import type { Metadata } from "next";
import { PageShell, PageHero, Section, CTA } from "@/components/PageShell";
import InsightsLibrary from "@/components/InsightsLibrary";

export const metadata: Metadata = { title: "Insights – Ccentrik" };

export default function Page() {
  return (
    <PageShell>
      <PageHero eyebrow="Insights" title="Ideas that move business forward" text="Practical SAP perspectives, ideas for better business, and stories from our people." img="/img/premium/data-insights.webp" imgAlt="Illustrative scene of an analyst exploring business data" />
      <Section>
        <InsightsLibrary />
      </Section>
      <CTA />
    </PageShell>
  );
}
