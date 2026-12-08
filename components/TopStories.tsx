"use client";
import { useRef, useState } from "react";
import { stories } from "@/lib/data";
import Img from "./Img";

export default function TopStories() {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const go = (d: number) => {
    const n = Math.min(stories.length - 1, Math.max(0, i + d));
    setI(n);
    const el = ref.current;
    if (el) el.scrollTo({ left: n * ((el.firstElementChild as HTMLElement).offsetWidth + 20), behavior: "smooth" });
  };
  return (
    <section className="bg-mist/20 py-16">
      <div className="mx-auto max-w-[1300px] px-5">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-brand">Top Stories</h2>
          <div className="flex items-center gap-3 text-xs">
            <button onClick={() => go(-1)} disabled={i === 0} className="grid h-8 w-8 place-items-center rounded border border-brand/30 text-brand disabled:opacity-30">←</button>
            <span>{i + 1}/{stories.length}</span>
            <button onClick={() => go(1)} disabled={i === stories.length - 1} className="grid h-8 w-8 place-items-center rounded border border-brand bg-white text-brand disabled:opacity-30">→</button>
          </div>
        </div>
        <div ref={ref} className="no-scrollbar -my-6 flex gap-5 overflow-x-auto py-6">
          {stories.map((s) => (
            <article key={s.title} className="float-card flex min-h-[260px] w-full shrink-0 overflow-hidden rounded-xl bg-white shadow-sm md:w-[72%]">
              <div className="w-2/5 overflow-hidden"><Img src={s.img} alt={s.title} /></div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <span className="rounded bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand">{s.tag}</span>
                  <h3 className="mt-3 text-sm font-semibold">{s.title}</h3>
                  <p className="mt-2 text-xs text-copy">{s.text}</p>
                </div>
                <span className="link-u w-fit text-xs font-semibold text-brand">Read More ↗</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
