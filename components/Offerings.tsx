import Link from "next/link";
import { offerings } from "@/lib/data";
import Img from "./Img";
import Reveal from "./Reveal";

export default function Offerings() {
  return (
    <section className="bg-white/10 py-24">
      <div className="mx-auto max-w-5xl px-5 text-center">
        <h2 className="text-3xl font-medium">Crafting <span className="text-brand">Intelligent</span> Experiences</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-copy">From RISE with SAP to BTP innovation and managed support, we deliver the right-sized SAP outcomes for your business.</p>
        <Link href="/our-services" className="mt-6 inline-block rounded-md bg-brand px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-brand/30 hover:bg-brand-dark">View all services ↗</Link>
        <div className="mt-14 grid gap-6 text-left md:grid-cols-3">
          {offerings.map((o, idx) => (
            <Reveal key={o.name} delay={idx * 120} className={idx === 2 ? "md:-mt-10" : idx === 0 ? "md:mt-10" : ""}>
              <Link href={o.href} className="float-card no-skin block rounded-2xl">
                <div className="h-60 overflow-hidden rounded-2xl"><Img src={o.img} alt={o.name} /></div>
                <div className="premium-card relative -mt-8 mx-3 min-h-[160px] rounded-lg bg-white p-5 ring-1 ring-black/5 shadow-[0_12px_40px_rgba(10,108,216,.18)]">
                  <h3 className="font-semibold">{o.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-copy">{o.text}</p>
                  <span className="link-u mt-3 inline-block text-xs font-semibold text-brand">Learn More ↗</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
