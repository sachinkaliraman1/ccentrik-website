import Link from "next/link";
import { PageShell, PageHero } from "@/components/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <PageHero eyebrow="Page not found" title="Let's get you back on track." text="This page may have moved, or the link may be incomplete. Explore Ccentrik from here." actions={<><Link href="/" className="button-primary">Back to home</Link><Link href="/our-services" className="button-secondary">Explore our services</Link></>} />
    </PageShell>
  );
}
