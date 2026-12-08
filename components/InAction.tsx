import Link from "next/link";
import { industries } from "@/lib/content";
import Img from "./Img";

export default function InAction() {
  return (
    <section className="bg-mist/20 py-20">
      <div className="mx-auto max-w-[1300px] px-5">
        <h2 className="text-center text-2xl font-semibold">SAP in Action</h2>
        <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-copy">Across industries, Ccentrik streamlines operations and sharpens decision-making by modernising your SAP landscape.</p>
        <div className="no-scrollbar -my-6 mt-4 flex gap-5 overflow-x-auto py-10">
          {industries.map((c) => (
            <Link key={c.name} href="/industries-we-serve" className="float-card no-skin block w-[85%] shrink-0 rounded-2xl sm:w-[46%] lg:w-[34%]">
              <div className="h-72 overflow-hidden rounded-2xl"><Img src={c.img} alt={c.name} /></div>
              <div className="premium-card relative -mt-14 mx-3 rounded-lg bg-white p-5 ring-1 ring-black/5 shadow-[0_12px_40px_rgba(10,108,216,.18)]">
                <span className="rounded bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">Industry</span>
                <h3 className="mt-3 text-sm font-semibold">{c.name}</h3>
                <p className="mt-1 text-xs text-copy">{c.impact[0]}</p>
                <div className="mt-4 text-right"><span className="inline-block rounded bg-ink px-3 py-1.5 text-[11px] font-semibold text-white">I&apos;m Curious ↗</span></div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
