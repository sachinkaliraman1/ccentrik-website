"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import Img from "./Img";
import PhotoRailControls from "./PhotoRailControls";
import { industries } from "@/lib/content";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// The section stays pinned while the page scroll drives the cards sideways;
// normal page scrolling resumes only after the last card has fully slid in.
export default function IndustriesStrip() {
  const wrap = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);


  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)");
    let dist = 0, raf = 0;
    const measure = () => {
      const w = wrap.current, v = view.current, t = track.current;
      if (!w || !v || !t) return;
      if (!mq.matches) { w.style.height = "auto"; return; }
      dist = Math.max(0, t.scrollWidth - v.clientWidth);
      w.style.height = `${window.innerHeight + dist * 0.75}px`;
    };
    const update = () => {
      raf = 0;
      const w = wrap.current, t = track.current;
      if (!w || !t) return;
      if (!mq.matches) { t.style.transform = "none"; return; }
      const p = clamp(-w.getBoundingClientRect().top / Math.max(1, w.offsetHeight - window.innerHeight));
      t.style.transform = `translate3d(${-p * dist}px,0,0)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onResize = () => { measure(); onScroll(); };
    measure(); update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onResize);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize); mq.removeEventListener("change", onResize); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={wrap} className="content-rail photo-rail relative">
      <section className="rail-stage sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16 sm:pt-20">
        <div className="site-container">
          <h2 className="hero-title text-3xl font-semibold sm:text-5xl">Expertise Across Industries</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-copy sm:text-base [@media(max-height:700px)]:hidden">Deep SAP domain knowledge across retail, energy, chemicals, real estate and manufacturing, with outcomes tailored to each industry.</p>
        </div>

        <div ref={view} className="rail-view mt-2 w-full overflow-hidden">
          <div ref={track} className="rail-track flex w-max gap-5 py-6  will-change-transform">
            {industries.map((ind, i) => (
              <Link key={ind.name} href={`/industries-we-serve#industry-${i}`} className="rail-card photo-card group" aria-describedby={`industry-description-${i}`}>
                <Img src={ind.img} alt={`Illustrative view of ${ind.name.toLowerCase()}`} className="photo-card-image" />
                <div className="photo-card-shade" aria-hidden="true" />
                <p className="sr-only" id={`industry-description-${i}`}>{ind.impact[0]}.</p>
                <div className="photo-card-caption"><h3>{ind.name}</h3><span aria-hidden="true">&rsaquo;</span></div>
              </Link>
            ))}
          </div>
        </div>

        <PhotoRailControls label="industry" />
      </section>
    </div>
  );
}
