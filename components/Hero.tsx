import Link from "next/link";
import { heroCards } from "@/lib/data";
import HeroAsk from "@/components/HeroAsk";

export default function Hero() {
  return (
    <section id="hero" className="home-hero relative isolate overflow-hidden">
      <video
        className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover motion-reduce:hidden max-sm:hidden"
        src="/video/hero.mp4"
        autoPlay muted loop playsInline preload="auto" aria-hidden
      />
      <div className="hero-scrim pointer-events-none absolute inset-0 -z-10" aria-hidden />

      <div className="site-container relative text-center">
        <div className="relative">
        <div className="hero-glow" aria-hidden />
        <p className="hero-enter hero-enter-1 mb-5 text-sm font-semibold text-copy sm:text-base">Ideas. Action. Outcome.</p>
        <h1 className="hero-enter hero-enter-2 hero-title hero-headline mx-auto max-w-4xl font-semibold">
          Intelligent, Resilient,{" "}
          <span className="relative inline-block">
            Sustainable
            <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none" preserveAspectRatio="none" aria-hidden>
              <path d="M3 8c40-6 80-6 120-3s110 4 174-2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
        </h1>
        <p className="hero-enter hero-enter-3 mx-auto mt-7 max-w-xl text-base leading-7 text-copy sm:text-lg sm:leading-8">From SAP transformation to practical AI, we connect your systems, simplify your processes and help your teams move forward.</p>
        <div className="hero-enter hero-enter-3 mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/our-services" className="button-primary">Explore our services</Link>
          <Link href="/contact-us" className="button-secondary">Talk to an expert</Link>
        </div>
        </div>

        <div className="hero-enter hero-enter-3 relative mx-auto mt-24 max-w-2xl">
          <HeroAsk />
        </div>
      </div>

      <div className="site-container relative mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {heroCards.map((c, idx) => (
          <Link href={c.href} key={c.title} style={{ animationDelay: `${650 + idx * 100}ms` }} className="hero-service-card hero-card-enter group flex min-h-[144px] flex-col justify-between p-5">
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-brand" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={["M4 17V7l8-4 8 4v10l-8 4-8-4zm0-10 8 4 8-4M12 11v10", "M8 8H4V4m0 4 6-6M16 16h4v4m0-4-6 6M8 16H4v4m0-4 6 6M16 8h4V4m0 4-6-6", "M4 7h14l-3-3m3 3-3 3M20 17H6l3 3m-3-3 3-3", "M4 13v-1a8 8 0 0 1 16 0v1M4 12H2v6h4v-6H4m16 0h2v6h-4v-6h2M18 18v2h-6"][idx]} /></svg>
            <div>
              <h3 className="mb-3 mt-4 text-sm font-semibold leading-6">{c.title}</h3>
              <span className="text-xs font-semibold text-brand">Explore service <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
