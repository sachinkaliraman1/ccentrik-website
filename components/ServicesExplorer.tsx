"use client";
import { useEffect, useState } from "react";
import Img from "@/components/Img";
import ServiceFeatureIcon from "@/components/ServiceFeatureIcon";
import { nav, getDetail } from "@/lib/serviceNav";

export default function ServicesExplorer() {
  const [active, setActive] = useState("implementation");

  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (h) setActive(h);
  }, []);

  const select = (id: string) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  };

  const d = getDetail(active);

  return (
    <div className="site-container services-explorer grid gap-8 py-20 lg:grid-cols-[280px_1fr]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-2xl bg-white p-5 shadow-[0_6px_30px_rgba(10,108,216,.12)] ring-1 ring-black/5">
          <h2 className="mb-4 text-xl font-semibold">Our Services</h2>
          <ul className="space-y-1">
            {nav.map((n) => (
              <li key={n.id}>
                <button onClick={() => select(n.id)} aria-pressed={active === n.id} className={`w-full rounded-md px-3 py-2 text-left text-sm font-semibold transition ${active === n.id ? "bg-brand text-white" : "hover:bg-brand-soft"}`}>
                  {n.label}
                </button>
                {n.children && (
                  <ul className="ml-3 mt-1 space-y-0.5 border-l border-brand/20 pl-2">
                    {n.children.map((c) => (
                      <li key={c.id}>
                        <button onClick={() => select(c.id)} aria-pressed={active === c.id} className={`w-full rounded-md px-3 py-1.5 text-left text-xs font-medium transition ${active === c.id ? "bg-brand text-white" : "text-copy hover:bg-brand-soft"}`}>
                          {c.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div key={d.id} className="min-w-0">
        <h2 className="section-title">{d.title}</h2>
        <div className="mt-6 h-64 overflow-hidden rounded-2xl shadow-lg sm:h-80"><Img src={d.id === "tm-staff-augmentation" ? "/img/pages/team.webp" : d.id === "ams" || d.id === "implementation" ? "/img/pages/manufacturing.webp" : "/img/pages/architecture.webp"} alt={d.title} /></div>

        <section className="service-feature-layout mt-12 text-center">
          <h2 className="text-2xl font-semibold">{d.heading}</h2>
          <p className="mx-auto mt-3 max-w-3xl text-sm text-copy">{d.intro}</p>
          <div className="service-feature-grid mt-10 grid gap-x-6 gap-y-8" data-count={d.features.length}>
            {d.features.map(([t, s], index) => (
              <div key={t} className="min-w-0 [overflow-wrap:anywhere]">
                <ServiceFeatureIcon service={d.id} index={index} />
                <h3 className="mt-3 text-sm font-semibold">{t}</h3>
                {s && <p className="mx-auto mt-1 max-w-[220px] text-xs text-copy">{s}</p>}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="mb-6 text-center text-2xl font-semibold">Benefits</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {d.benefits.map((b) => (
              <li key={b} className="flex items-center justify-center rounded-lg bg-white p-4 text-center text-xs shadow-sm ring-1 ring-brand/30">{b}</li>
            ))}
          </ul>
        </section>

        <section className="mt-16 grid gap-10 md:grid-cols-2">
          <div>
            <h3 className="mb-4 text-xl font-semibold">Our Offerings</h3>
            <ul className="space-y-3">{d.offerings.map((o) => <li key={o} className="flex gap-3 text-sm"><span className="text-brand">•</span>{o}</li>)}</ul>
          </div>
          <div>
            <h3 className="mb-4 text-xl font-semibold">Why Ccentrik</h3>
            <ul className="space-y-3">{d.why.map((o) => <li key={o} className="flex gap-3 text-sm"><span className="text-brand">•</span>{o}</li>)}</ul>
          </div>
        </section>
      </div>
    </div>
  );
}
