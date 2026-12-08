"use client";
import { useEffect, useRef, useState } from "react";

export default function Counter({ to, suffix = "", label }: { to: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 4200);
        setV(Math.round(to * (1 - Math.pow(1 - p, 2.2))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <div ref={ref} className="text-center text-white">
      <div className="flex items-start justify-center font-extralight leading-none tracking-tight">
        <span className="text-7xl tabular-nums sm:text-8xl lg:text-[8.5rem]">{v.toLocaleString("en-US")}</span>
        <span className="mt-2 text-3xl font-bold text-brand-soft sm:mt-4 sm:text-5xl">{suffix}</span>
      </div>
      <div className="mt-4 text-sm tracking-wide text-white/80 sm:text-lg">{label}</div>
    </div>
  );
}
