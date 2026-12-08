"use client";
// SAVED COPY of the original road + car journey. To switch back: in app/page.tsx and
// app/about-us/page.tsx import this file instead of "@/components/JourneyRace".
import { useEffect, useRef, useState } from "react";
import { timeline } from "@/lib/content";

// 2020–2025 come from lib/content.ts. 2026–2027 are roadmap placeholders.
// TODO: replace the two roadmap entries with Ccentrik's real goals.
const MILESTONES: { year: string; text: string; future?: boolean }[] = [
  ...timeline.map(([year, text]) => ({ year, text })),
  { year: "2026", text: "We adopted Joule BTP CAP services, building intelligent, cloud-native SAP solutions on SAP Business Technology Platform." },
  { year: "2027", text: "Our vision is the Smarter Side: delivering smart, AI-powered solutions that help industries work smarter." },
];
const N = MILESTONES.length;
const G0 = 0.06, G1 = 0.94;
const gateU = (i: number) => G0 + (i * (G1 - G0)) / (N - 1);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Wide, low mountain climb: starts flat at the foot, rises steadily to the summit.
// Start/end are inset ~140px so the 240px-wide car never leaves the viewBox.
const ROAD_TAIL = "C 330 310 400 270 560 240 S 800 200 970 170 S 1250 110 1470 70";
const ROAD = `M 140 310 ${ROAD_TAIL}`;
const INK = "#0b1b33";

export default function JourneyRaceCar() {
  const wrap = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const done = useRef<SVGPathElement>(null);
  const car = useRef<SVGGElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const [pins, setPins] = useState<{ x: number; y: number }[]>([]);
  const [idx, setIdx] = useState(-1);
  const idxRef = useRef(-1);

  useEffect(() => {
    const p = path.current, d = done.current;
    if (!p || !d) return;
    const L = p.getTotalLength();
    setPins(MILESTONES.map((_, i) => { const pt = p.getPointAtLength(L * gateU(i)); return { x: pt.x, y: pt.y }; }));
    d.style.strokeDasharray = `${L}`;

    let target = 0, u = 0, raf = 0, ticking = false, last = performance.now();
    const read = () => {
      const w = wrap.current;
      if (!w) return;
      const r = w.getBoundingClientRect();
      target = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };
    const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; read(); }); };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      u += (target - u) * Math.min(1, dt * 5);
      const len = L * clamp(u, 0.0, 1);
      const a = p.getPointAtLength(Math.max(0, len - 2)), b = p.getPointAtLength(Math.min(L, len + 2));
      const pt = p.getPointAtLength(len);
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      car.current?.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${ang})`);
      d.style.strokeDashoffset = `${L - len}`;
      let act = -1;
      for (let i = 0; i < N; i++) if (u >= gateU(i) - 0.004) act = i;
      if (act !== idxRef.current) { idxRef.current = act; setIdx(act); }
      if (hint.current) hint.current.style.opacity = String(1 - clamp(target / 0.03));
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  const m = idx >= 0 ? MILESTONES[idx] : null;

  return (
    <div ref={wrap} className="relative" style={{ height: "600vh" }}>
      <div className="sticky top-0 flex h-screen w-full flex-col overflow-hidden pt-24 sm:pt-28">
        <div className="px-5 text-center">
          <p className="text-sm font-semibold text-brand">Our Journey</p>
          <h2 className="hero-title mt-1 text-3xl font-semibold sm:text-5xl">The road from 2020 to 2027</h2>
        </div>

        <div className="relative mx-auto flex min-h-0 w-full max-w-[1700px] flex-1 items-center px-3">
          <svg viewBox="0 0 1620 440" className="h-full max-h-[52vh] w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* sky doodles */}
            <g stroke={INK} strokeWidth="2" opacity=".85">
              <g transform="translate(95 70)"><path d="M0 40h70a16 16 0 0 0 0-32 22 22 0 0 0-42-4A18 18 0 0 0 0 40z" fill="#fff" /></g>
              <g transform="translate(640 40)"><path d="M0 34h60a14 14 0 0 0 0-28 20 20 0 0 0-38-3A16 16 0 0 0 0 34z" fill="#fff" /></g>
              <g transform="translate(1000 20)"><path d="M0 34h60a14 14 0 0 0 0-28 20 20 0 0 0-38-3A16 16 0 0 0 0 34z" fill="#fff" /></g>
            </g>

            {/* mountain: far peaks + front slope the road climbs */}
            <path d="M 640 440 L 960 130 L 1100 250 L 1330 20 L 1620 290 L 1620 440 Z" fill="#e6eef9" stroke={INK} strokeWidth="2" opacity=".9" />
            <path d="M 1290 62 L 1330 20 L 1372 60 L 1345 52 L 1330 66 L 1312 52 Z" fill="#fff" stroke={INK} strokeWidth="2" />
            <path d={`M 0 310 L 140 310 ${ROAD_TAIL} L 1620 70 L 1620 440 L 0 440 Z`} fill="#cfe0f5" stroke={INK} strokeWidth="2" />
            {[[150, 400], [330, 380], [700, 330], [1120, 270]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="2"><path d="M0 0v-16" /><path d="M0 -50 L-16 -16 H16 Z" fill={i % 2 ? "#e9fbd5" : "#d6f2b0"} /></g>
            ))}

            {/* road */}
            <path d={ROAD} stroke={INK} strokeWidth="50" opacity=".9" />
            <path ref={path} d={ROAD} stroke="#e7edf7" strokeWidth="44" />
            <path d={ROAD} stroke="#9fb3d1" strokeWidth="3" strokeDasharray="2 18" />
            <path ref={done} d={ROAD} stroke="#0A6CD8" strokeWidth="5" style={{ strokeDashoffset: 1e5 }} />

            {/* milestone pins */}
            {pins.map((pt, i) => {
              const up = false;
              const on = i <= idx, cur = i === idx, fut = MILESTONES[i].future;
              return (
                <g key={i}>
                  <path d={`M${pt.x} ${pt.y + (up ? -26 : 26)}v${up ? -22 : 22}`} stroke={INK} strokeWidth="2" />
                  <circle cx={pt.x} cy={pt.y + (up ? -56 : 56)} r={cur ? 26 : 22} fill={on ? "#0A6CD8" : "#fff"} stroke={INK} strokeWidth="2.5" strokeDasharray={fut && !on ? "5 5" : undefined} style={{ transition: "all .3s" }} />
                  <text x={pt.x} y={pt.y + (up ? -56 : 56) + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={on ? "#fff" : INK} fontFamily="inherit">{MILESTONES[i].year.slice(2)}</text>
                  <text x={pt.x} y={pt.y + (up ? -92 : 100)} textAnchor="middle" fontSize="15" fontWeight="600" fill={INK} opacity={on ? 1 : 0.55} fontFamily="inherit">{MILESTONES[i].year}</text>
                </g>
              );
            })}

            {/* finish flag */}

            {/* car (faces +x) */}
            <g ref={car} transform="translate(140 310)">
              <path d="M-120 4h-26M-114 -10h-32M-117 18h-22" stroke={INK} strokeWidth="2.5" opacity=".5" />
              <image href="/img/Glossy%20Navy%20SUV%20Side%20Profile.png" x="-120" y="-52" width="240" height="80" preserveAspectRatio="xMidYMid meet" />
            </g>
          </svg>
        </div>

        <div className="relative mx-auto w-full max-w-4xl px-5 pb-8 sm:pb-10">
          <div ref={hint} className="pointer-events-none absolute inset-x-0 bottom-10 text-center text-sm font-medium text-copy">
            Scroll to start the race <span className="inline-block animate-bounce">↓</span>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#0a2a55,#0A6CD8_70%,#2f8cf0)] p-px shadow-[0_20px_60px_rgba(10,108,216,.35)] transition-opacity duration-500" style={{ opacity: m ? 1 : 0 }}>
            <div className="relative grid overflow-hidden rounded-[calc(1.5rem-1px)] bg-[#06142b] px-6 py-6 text-white sm:px-8 sm:py-7">
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#0A6CD8]/40 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-[#b6f24a]/15 blur-3xl" />
              {MILESTONES.map((it, i) => {
                const active = i === idx;
                return (
                  <div key={it.year} aria-hidden={!active} className="relative col-start-1 row-start-1 flex min-h-[150px] items-center gap-5 sm:min-h-[130px] sm:gap-7"
                    style={{ opacity: active ? 1 : 0, transform: active ? "none" : i < idx ? "translateY(-14px) scale(.98)" : "translateY(14px) scale(.98)", filter: active ? "none" : "blur(4px)", transition: "opacity .6s cubic-bezier(.22,1,.36,1), transform .6s cubic-bezier(.22,1,.36,1), filter .6s", pointerEvents: active ? "auto" : "none" }}>
                    <span className="bg-gradient-to-b from-white to-[#7db8ff] bg-clip-text text-5xl font-semibold tabular-nums leading-none text-transparent sm:text-7xl">{it.year}</span>
                    <div className="min-w-0 border-l border-white/15 pl-5 sm:pl-7">
                      <div className="mb-2 flex gap-2">
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9cc9ff]">Milestone {i + 1}/{N}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-white/85 sm:text-base">{it.text}</p>
                    </div>
                  </div>
                );
              })}
              <div className="relative mt-5 flex gap-1.5">
                {MILESTONES.map((_, i) => <span key={i} className="h-1 flex-1 rounded-full transition-colors duration-500" style={{ background: i <= idx ? "#4da3ff" : "rgba(255,255,255,.15)" }} />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
