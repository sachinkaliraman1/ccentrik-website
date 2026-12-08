"use client";
import { useEffect, useMemo, useRef, type CSSProperties, type RefObject } from "react";

/*
  Cinematic silhouette journey.
  One long "world" the camera pans through as the user scrolls: the sky moves from dawn (2020)
  to night (2027), the skyline grows taller to the right and its windows light up after dusk.
  Figures are unDraw illustrations (free, no attribution required) converted to silhouettes:
  public/img/journey/sil/*.svg
*/

type Fig = { src: string; h: number }; // h = height as % of the stage
const SCENES: { title: string; kicker: string; figs: Fig[] }[] = [
  { kicker: "Chapter 01", title: "Two founders. One coffee. One idea.", figs: [{ src: "breakfast-together", h: 50 }] },
  { kicker: "Chapter 02", title: "The first chairs get filled.", figs: [{ src: "shared-workspace", h: 34 }, { src: "founding-team", h: 44 }] },
  { kicker: "Chapter 03", title: "Handshakes turn into clients.", figs: [{ src: "business-plan", h: 46 }, { src: "sharing-knowledge", h: 52 }] },
  { kicker: "Chapter 04", title: "Back together, building as one team.", figs: [{ src: "co-workers", h: 42 }, { src: "our-solution", h: 50 }] },
  { kicker: "Chapter 05", title: "Going deep on SAP.", figs: [{ src: "hr-presentation", h: 50 }, { src: "conference-speaker", h: 50 }] },
  { kicker: "Chapter 06", title: "Across the ocean — hello, United States.", figs: [{ src: "travelers", h: 52 }, { src: "at-the-airport", h: 54 }] },
  { kicker: "Chapter 07", title: "Into the cloud with SAP BTP.", figs: [{ src: "deploy-globally", h: 44 }, { src: "stepping-up", h: 50 }] },
  { kicker: "Chapter 08", title: "The Smarter Side.", figs: [{ src: "successful", h: 52 }, { src: "visionary-technology", h: 50 }] },
];

// Sky gradient per chapter: [top, horizon]
const SKY: [string, string][] = [
  ["#1d2b52", "#f2a65e"], // dawn
  ["#3566ad", "#f7c98f"], // morning
  ["#4a8be0", "#cfe7ff"], // day
  ["#3b69bd", "#ffd8a0"], // afternoon
  ["#283d78", "#ff9a5a"], // golden hour
  ["#1c2150", "#e2708a"], // dusk
  ["#0d1536", "#5b4fa9"], // twilight
  ["#040917", "#14336f"], // night
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};
// Hold each chapter for the middle of its scroll segment, glide between chapters.
const settle = (p: number) => {
  const i = Math.floor(p), t = clamp((p - i - 0.22) / 0.56);
  return i + t * t * (3 - 2 * t);
};

// Deterministic skyline (same on server and client).
function skyline(n: number, seed: number, minH: number, growth: number) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out: { x: number; w: number; h: number; win: { x: number; y: number }[] }[] = [];
  let x = 0;
  while (x < n * 100) {
    const w = 3 + rnd() * 5;
    const h = minH + rnd() * 14 + (x / (n * 100)) * growth;
    const win: { x: number; y: number }[] = [];
    for (let wy = 100 - h + 2; wy < 96; wy += 3.2)
      for (let wx = x + 0.8; wx < x + w - 1; wx += 1.6) if (rnd() > 0.55) win.push({ x: wx, y: wy });
    out.push({ x, w, h, win });
    x += w + rnd() * 1.2;
  }
  return out;
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\")";

export default function StoryStage({ pos, years }: { pos: RefObject<number>; years: string[] }) {
  const N = years.length;
  const r = {
    sky: useRef<HTMLDivElement>(null),
    sun: useRef<HTMLDivElement>(null),
    stars: useRef<HTMLDivElement>(null),
    far: useRef<HTMLDivElement>(null),
    near: useRef<HTMLDivElement>(null),
    farWin: useRef<SVGGElement>(null),
    nearWin: useRef<SVGGElement>(null),
    world: useRef<HTMLDivElement>(null),
    cam: useRef<HTMLDivElement>(null),
  };
  const titles = useRef<(HTMLDivElement | null)[]>([]);
  const far = useMemo(() => skyline(N, 7, 10, 30), [N]);
  const near = useMemo(() => skyline(N, 31, 6, 18), [N]);
  const stars = useMemo(() => {
    let s = 99;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: 70 }, () => ({ x: rnd() * 100, y: rnd() * 55, r: rnd() * 1.4 + 0.4 }));
  }, []);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, prev = NaN;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const p = settle(clamp(pos.current ?? 0, 0, N - 1));
      if (Math.abs(p - prev) < 1e-4) return;
      prev = p;
      const i = Math.min(Math.floor(p), N - 2), t = p - i;
      const top = mix(SKY[i][0], SKY[i + 1][0], t), hor = mix(SKY[i][1], SKY[i + 1][1], t);
      if (r.sky.current) r.sky.current.style.background = `linear-gradient(180deg, ${top} 0%, ${hor} 78%)`;
      const night = clamp((p - 4.3) / 2.2);
      // Sun rises, arcs over, sets; the moon takes over at night.
      const arc = p / (N - 1);
      if (r.sun.current) {
        r.sun.current.style.transform = `translate(-50%, ${70 - Math.sin(Math.PI * clamp(arc * 1.15)) * 55}%)`;
        r.sun.current.style.left = `${18 + arc * 64}%`;
        r.sun.current.style.background = night > 0.6
          ? "radial-gradient(circle, #f4f6ff 0 22%, rgba(200,215,255,.35) 24%, transparent 62%)"
          : "radial-gradient(circle, #fff6df 0 20%, rgba(255,214,150,.55) 24%, transparent 66%)";
      }
      if (r.stars.current) r.stars.current.style.opacity = String(night);
      if (r.farWin.current) r.farWin.current.style.opacity = String(clamp(night * 1.2));
      if (r.nearWin.current) r.nearWin.current.style.opacity = String(clamp(night * 1.2 - 0.1));
      const pan = (f: number) => (still ? `translate3d(${-Math.round(p) * f * 100}%,0,0)` : `translate3d(${-p * f * 100}%,0,0)`);
      if (r.far.current) r.far.current.style.transform = pan(0.18 / N);
      if (r.near.current) r.near.current.style.transform = pan(0.4 / N);
      if (r.world.current) r.world.current.style.transform = pan(1);
      // Slight dolly-in while moving between chapters.
      const f = p - Math.floor(p);
      if (r.cam.current && !still) r.cam.current.style.transform = `scale(${1 + Math.sin(Math.PI * f) * 0.05})`;
      titles.current.forEach((el, k) => {
        if (!el) return;
        const a = Math.abs(k - p);
        el.style.opacity = String(clamp(1 - a * 2.6));
        el.style.transform = still ? "none" : `translate3d(0,${(k - p) * 40}px,0)`;
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [pos, N, r.cam, r.far, r.farWin, r.near, r.nearWin, r.sky, r.stars, r.sun, r.world]);

  const city = (b: typeof far, fill: string, winRef: RefObject<SVGGElement | null>, winFill: string) => (
    <svg viewBox={`0 0 ${N * 100} 100`} preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full" style={{ width: `${N * 100}%` }}>
      {b.map((d, k) => <rect key={k} x={d.x} y={100 - d.h} width={d.w} height={d.h} fill={fill} />)}
      <g ref={winRef} style={{ opacity: 0 }}>
        {b.flatMap((d, k) => d.win.map((w, j) => <rect key={`${k}-${j}`} x={w.x} y={w.y} width=".7" height="1.3" fill={winFill} />))}
      </g>
    </svg>
  );

  return (
    <div className="relative h-full max-h-[48vh] mt-3 w-full overflow-hidden rounded-[28px] bg-[#040917] shadow-[0_30px_80px_-20px_rgba(4,9,23,.55)]" role="img" aria-label="Cinematic story of Ccentrik from 2020 to 2027">
      <div ref={r.cam} className="absolute inset-0 origin-[50%_70%] will-change-transform">
        {/* sky */}
        <div ref={r.sky} className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${SKY[0][0]} 0%, ${SKY[0][1]} 78%)` }} />
        <div ref={r.stars} className="absolute inset-0" style={{ opacity: 0 }}>
          {stars.map((s, k) => <span key={k} className="absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.r * 2, height: s.r * 2, opacity: 0.4 + (k % 5) / 10 }} />)}
        </div>
        <div ref={r.sun} className="absolute top-0 h-[70%] aspect-square" style={{ left: "18%", transform: "translate(-50%,70%)", background: "radial-gradient(circle, #fff6df 0 20%, rgba(255,214,150,.55) 24%, transparent 66%)" }} />

        {/* skyline: far + near, parallax */}
        <div className="absolute inset-x-0 bottom-[16%] h-[62%] opacity-60">
          <div ref={r.far} className="absolute inset-0 will-change-transform">{city(far, "#0d1a36", r.farWin, "#ffd88a")}</div>
        </div>
        <div className="absolute inset-x-0 bottom-[16%] h-[42%]">
          <div ref={r.near} className="absolute inset-0 will-change-transform">{city(near, "#0a1328", r.nearWin, "#ffcf7a")}</div>
        </div>
        {/* haze over the horizon */}
        <div className="absolute inset-x-0 bottom-[16%] h-[30%] bg-gradient-to-t from-white/10 to-transparent mix-blend-screen" />

        {/* ground */}
        <div className="absolute inset-x-0 bottom-0 h-[16.5%] bg-[linear-gradient(180deg,#0a1226,#03060f)]" />
        <div className="absolute inset-x-0 bottom-[16.5%] h-px bg-white/20" />

        {/* chapters (camera pans across) */}
        <div ref={r.world} className="absolute inset-0 will-change-transform">
          {SCENES.map((s, k) => (
            <div key={k} className="absolute bottom-[16.5%] flex h-full items-end justify-center gap-[3%]" style={{ left: `${k * 100}%`, width: "100%" }}>
              {s.figs.map((f) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={f.src} src={`/img/journey/sil/${f.src}.svg`} alt="" draggable={false}
                  className="w-auto max-w-[44%] select-none object-contain"
                  style={{ height: `${f.h}%`, filter: "drop-shadow(0 0 1.5px rgba(255,236,200,.55)) drop-shadow(0 0 14px rgba(255,214,160,.18))", WebkitBoxReflect: "below 1px linear-gradient(transparent 55%, rgba(0,0,0,.28))" } as CSSProperties} />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* chapter titles */}
      {SCENES.map((s, k) => (
        <div key={k} ref={(el) => { titles.current[k] = el; }} className="pointer-events-none absolute left-[5%] top-[13%] max-w-[60%] text-white will-change-transform" style={{ opacity: k === 0 ? 1 : 0 }}>
          <p className="text-[11px] font-semibold uppercase tracking-[.35em] text-white/70 sm:text-xs">{s.kicker} · {years[k]}</p>
          <h3 className="hero-title mt-2 text-2xl italic leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,.45)] sm:text-4xl">{s.title}</h3>
        </div>
      ))}

      {/* lens: vignette, grain, letterbox */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,.55))]" />
      <div className="pointer-events-none absolute inset-0 opacity-[.12] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[7%] bg-black" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[7%] bg-black" />
    </div>
  );
}
