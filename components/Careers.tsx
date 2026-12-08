import Link from "next/link";
import Img from "./Img";

export default function Careers() {
  return (
    <section className="bg-brand-soft/50 py-20">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 md:grid-cols-2">
        <div>
          <span className="rounded bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">Careers</span>
          <h2 className="mt-4 text-4xl font-light leading-tight">Build your future with <span className="text-brand">Ccentrik</span></h2>
          <p className="mt-4 text-sm text-copy">Join a team driven by learning, innovation and outcomes. Grow with us as we deliver SAP excellence worldwide.</p>
          <Link href="/careers" className="mt-6 inline-block rounded-md bg-brand px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-brand/30 hover:bg-brand-dark">Explore Careers ↗</Link>
        </div>
        <div className="float-card h-72 overflow-hidden rounded-2xl shadow-xl"><Img src="/img/pages/team.webp" alt="Careers" /></div>
      </div>
    </section>
  );
}
