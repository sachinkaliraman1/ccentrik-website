"use client";
// "Our Journey": a row of real desk calendars, one per year. Click a year → its page flips
// up and the camera dives into it, landing on a 3D Earth that shows where that year took
// Ccentrik. Glowing points open the story behind each place.
// Data: lib/journey.ts. Earth renderer: components/journey/earth.ts.
import { useCallback, useEffect, useRef, useState } from "react";
import { JOURNEY, HQ, type JourneyEvent } from "@/lib/journey";
import type { ArcSpec, EarthApi } from "@/components/journey/earth";

const N = JOURNEY.length;
const WEEK = ["S", "M", "T", "W", "T", "F", "S"];
const sameSpot = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) =>
  Math.abs(a.lat - b.lat) < 1.5 && Math.abs(a.lon - b.lon) < 1.5;

// stage: 0 calendar wall · 1 others step back · 2 page flipped · 3 inside (globe)
type Stage = 0 | 1 | 2 | 3;

function arcsFor(yi: number): ArcSpec[] {
  const vision = JOURNEY[yi].events.some((e) => e.kind === "Vision");
  const out = new Map<string, ArcSpec>();
  JOURNEY.slice(0, yi + 1).forEach((y, j) =>
    y.events.forEach((e) => {
      if (sameSpot(e, HQ)) return;
      const key = `${Math.round(e.lat)},${Math.round(e.lon)}`;
      const bright = j === yi || vision || !!out.get(key)?.bright;
      out.set(key, { id: key, from: [HQ.lat, HQ.lon], to: [e.lat, e.lon], bright });
    })
  );
  return [...out.values()];
}

// places reached in earlier years (dim footprint dots), excluding this year's own pins
function footprintFor(yi: number) {
  const now = JOURNEY[yi].events;
  const seen: { id: string; lat: number; lon: number; place: string }[] = [];
  JOURNEY.slice(0, yi).forEach((y) =>
    y.events.forEach((e) => {
      if (now.some((n) => sameSpot(n, e)) || seen.some((s) => sameSpot(s, e))) return;
      seen.push({ id: `fp-${e.id}`, lat: e.lat, lon: e.lon, place: e.place });
    })
  );
  return seen;
}

function MonthGrid({ year }: { year: number }) {
  const first = new Date(year, 0, 1).getDay();
  const cells = [...Array(first).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)];
  return (
    <div className="grid grid-cols-7 gap-y-[0.9cqw] text-center text-[3.1cqw] leading-none tabular-nums text-[#33405a]">
      {WEEK.map((d, i) => (
        <span key={i} className={`pb-[0.8cqw] text-[2.6cqw] font-semibold ${i === 0 ? "text-[#c2410c]" : "text-[#8a93a6]"}`}>{d}</span>
      ))}
      {cells.map((d, i) => (
        <span key={i} className={i % 7 === 0 && d ? "text-[#c2410c]" : ""}>{d ?? ""}</span>
      ))}
    </div>
  );
}

export default function JourneyWorld() {
  const [active, setActive] = useState(0);
  const [yearIdx, setYearIdx] = useState(0);
  const [stage, setStage] = useState<Stage>(0);
  const [eventId, setEventId] = useState<string | null>(null);
  const [sceneClosed, setSceneClosed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [globeShot, setGlobeShot] = useState<string | null>(null);

  const section = useRef<HTMLElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const portals = useRef<(HTMLDivElement | null)[]>([]);
  const cals = useRef<(HTMLDivElement | null)[]>([]);
  const worldHost = useRef<HTMLDivElement>(null);
  const earthRef = useRef<EarthApi | null>(null);
  const earthPromise = useRef<Promise<EarthApi | null> | null>(null);
  const pins = useRef<{ lat: number; lon: number; el: HTMLElement | null }[]>([]);
  const timers = useRef<number[]>([]);
  const busy = useRef(false);
  const swipe = useRef({ x: 0, moved: false });

  const reduce = useRef(false);
  useEffect(() => { reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);
  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, reduce.current ? 0 : ms)); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); earthRef.current?.dispose(); }, []);

  // ---- load the Earth ahead of time, once the section is near the viewport ----
  const ensureEarth = useCallback(() => {
    if (!earthPromise.current) {
      earthPromise.current = (async () => {
        try {
          const host = worldHost.current;
          if (!host) return null;
          const { createEarth } = await import("@/components/journey/earth");
          const api = await createEarth(host);
          api.onFrame(() => {
            for (const p of pins.current) {
              if (!p.el) continue;
              const pr = api.project(p.lat, p.lon);
              const vis = Math.min(1, Math.max(0, (pr.front - 0.05) / 0.25));
              p.el.style.transform = `translate3d(${pr.x}px, ${pr.y}px, 0)`;
              p.el.style.opacity = String(vis);
              p.el.style.pointerEvents = vis > 0.6 ? "auto" : "none";
            }
          });
          earthRef.current = api;
          setGlobeShot(api.snapshot(HQ.lat - 8, HQ.lon));
          return api;
        } catch (err) {
          console.error("Journey globe failed to start", err);
          return null;
        }
      })();
    }
    return earthPromise.current;
  }, []);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const go = () => ensureEarth();
        if ("requestIdleCallback" in window) (window as any).requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 300);
        io.disconnect();
      }
    }, { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ensureEarth]);

  // ---- per-year globe state ----
  const year = JOURNEY[yearIdx];
  const footprint = footprintFor(yearIdx);
  const event = year.events.find((e) => e.id === eventId) ?? null;
  const sceneOpen = stage === 3 && !!year.video && !sceneClosed && !event;
  pins.current.length = year.events.length + footprint.length; // drop pins from the previous year

  const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;
  const frameYear = useCallback((yi: number, instant = false) => {
    const api = earthRef.current;
    if (!api) return;
    const y = JOURNEY[yi];
    const pts = y.events;
    // look at the middle of this year's places
    const lat = pts.reduce((s, e) => s + e.lat, 0) / pts.length;
    const lon = pts.reduce((s, e) => s + e.lon, 0) / pts.length;
    // desktop: globe to the right of the HUD · mobile: globe below the HUD
    api.focus(lat, lon, isDesktop() ? { zoom: 4.1, shift: 0.35, instant } : { zoom: 5.8, lift: -0.42, instant });
    api.setArcs(arcsFor(yi));
  }, []);

  const openEvent = useCallback((e: JourneyEvent) => {
    setEventId(e.id);
    // desktop: globe left of the story card · mobile: globe above the bottom sheet
    earthRef.current?.focus(e.lat, e.lon, isDesktop() ? { zoom: 3.45, shift: -0.6 } : { zoom: 5, lift: 0.5 });
  }, []);
  const closeEvent = useCallback(() => { setEventId(null); frameYear(yearIdx); }, [frameYear, yearIdx]);

  const goYear = useCallback((yi: number) => {
    if (yi < 0 || yi >= N) return;
    setYearIdx(yi);
    setActive(yi);
    setEventId(null);
    setSceneClosed(false);
    frameYear(yi);
  }, [frameYear]);

  // ---- enter / leave a calendar ----
  const enter = useCallback(async (i: number) => {
    if (busy.current) return;
    busy.current = true;
    setActive(i);
    setYearIdx(i);
    setEventId(null);
    setSceneClosed(false);
    setStage(1);
    later(520, () => setStage(2));
    const apiP = ensureEarth();
    later(1350, async () => {
      setLoading(true);
      const api = await apiP;
      setLoading(false);
      // zoom toward the little Earth inside the calendar page
      const w = wall.current, portal = portals.current[i];
      if (w && portal) {
        const wr = w.getBoundingClientRect(), pr = portal.getBoundingClientRect();
        w.style.transformOrigin = `${pr.left + pr.width / 2 - wr.left}px ${pr.top + pr.height / 2 - wr.top}px`;
      }
      if (api) {
        frameYear(i, true);
        api.intro();
        api.setRunning(true);
      }
      setStage(3);
      later(1200, () => { busy.current = false; });
    });
  }, [ensureEarth, frameYear]);

  const leave = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setEventId(null);
    setStage(2);
    later(950, () => { setStage(1); earthRef.current?.setRunning(false); });
    later(1800, () => { setStage(0); busy.current = false; });
  }, []);

  // keyboard: arrows move through years, Enter opens, Escape backs out
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const r = section.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (stage === 0) {
        if (e.key === "ArrowRight") setActive((a) => Math.min(N - 1, a + 1));
        if (e.key === "ArrowLeft") setActive((a) => Math.max(0, a - 1));
      } else if (stage === 3) {
        if (e.key === "Escape") { if (sceneOpen) setSceneClosed(true); else if (eventId) closeEvent(); else leave(); }
        if (!eventId && e.key === "ArrowRight") goYear(yearIdx + 1);
        if (!eventId && e.key === "ArrowLeft") goYear(yearIdx - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, eventId, yearIdx, sceneOpen, closeEvent, leave, goYear]);

  // pause the globe whenever the section is off screen
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (stage === 3) earthRef.current?.setRunning(e.isIntersecting); });
    io.observe(el);
    return () => io.disconnect();
  }, [stage]);

  // calendar tilt toward the pointer
  const tilt = (i: number, e: React.PointerEvent) => {
    const el = cals.current[i];
    if (!el || i !== active || stage) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ty", `${nx * 14}deg`);
    el.style.setProperty("--tx", `${-ny * 10}deg`);
    el.style.setProperty("--sx", `${(nx + 0.5) * 100}%`);
    el.style.setProperty("--sy", `${(ny + 0.5) * 100}%`);
  };
  const untilt = (i: number) => {
    const el = cals.current[i];
    if (!el) return;
    el.style.setProperty("--ty", "0deg");
    el.style.setProperty("--tx", "0deg");
  };

  const calTransform = (i: number) => {
    const d = i - active, ad = Math.abs(d), s = Math.sign(d);
    if (stage >= 1) {
      if (i === active) return `translate3d(0, 0, 160px) rotateY(0deg)`;
      return `translate3d(calc(var(--cw) * ${s * (1.4 + ad * 0.5)}), 0, ${-700 - ad * 120}px) rotateY(${-s * 55}deg)`;
    }
    const x = ad === 0 ? 0 : s * (0.86 + (ad - 1) * 0.44);
    const z = ad === 0 ? 0 : -(150 + ad * 95);
    const ry = -s * Math.min(ad, 1) * 40;
    return `translate3d(calc(var(--cw) * ${x}), 0, ${z}px) rotateY(calc(${ry}deg + var(--ty, 0deg))) rotateX(var(--tx, 0deg))`;
  };

  const wallStyle: React.CSSProperties = stage === 3
    ? { transform: "scale(11)", opacity: 0, transition: "transform 1.25s cubic-bezier(.7,0,.84,.2), opacity .4s ease-in .5s", pointerEvents: "none" }
    : { transform: "scale(1)", opacity: 1, transition: "transform 1s cubic-bezier(.16,.84,.3,1), opacity .45s ease-out" };

  const kindTone: Record<string, string> = {
    Founded: "#fbbf24", Hiring: "#34d399", "Client meeting": "#60a5fa", Team: "#f472b6",
    Delivery: "#a3e635", Office: "#f97316", Innovation: "#a78bfa", Vision: "#22d3ee",
  };

  return (
    <section ref={section} id="journey" aria-label="Our journey" className="relative h-svh min-h-160 overflow-hidden bg-[#04060b] text-white">
      {/* ================= the calendar wall ================= */}
      <div ref={wall} className="jw-room absolute inset-0 flex flex-col will-change-transform" style={wallStyle} aria-hidden={stage === 3}>
        <div className="relative z-10 px-5 pt-20 text-center sm:pt-24 [@media(max-height:760px)]:pt-16" style={{ opacity: stage ? 0 : 1, transition: "opacity .5s" }}>
          <p className="text-xs font-semibold uppercase tracking-[.3em] text-[#7fb6ff]">Our Journey</p>
          <h2 className="hero-title mt-3 text-3xl font-semibold sm:text-5xl [@media(max-height:760px)]:mt-2 [@media(max-height:760px)]:sm:text-4xl">From one room in Noida to the world</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-white/60 [@media(max-height:760px)]:mt-2">Pick a year and step inside it.</p>
        </div>

        <div className="jw-stage relative min-h-0 flex-1"
          onPointerDown={(e) => { swipe.current = { x: e.clientX, moved: false }; }}
          onPointerMove={(e) => { if (e.buttons && Math.abs(e.clientX - swipe.current.x) > 12) swipe.current.moved = true; }}
          onPointerUp={(e) => {
            if (stage || !swipe.current.moved) return;
            const dx = e.clientX - swipe.current.x;
            setActive((a) => Math.max(0, Math.min(N - 1, a + (dx < 0 ? 1 : -1) * Math.max(1, Math.round(Math.abs(dx) / 160)))));
          }}>
          <div className="jw-floor" />
          <div className="jw-cals">
            {JOURNEY.map((y, i) => {
              const d = Math.abs(i - active);
              const hidden = stage >= 1 ? i !== active : d > 3;
              const cover = y.events[0];
              return (
                <div key={y.year} ref={(el) => { cals.current[i] = el; }}
                  className="jw-cal"
                  style={{
                    transform: calTransform(i),
                    opacity: hidden ? 0 : 1 - d * 0.14,
                    filter: stage === 0 && d ? `brightness(${1 - d * 0.18})` : undefined,
                    zIndex: 50 - d,
                    transitionDuration: stage >= 1 && i === active ? "1.1s" : undefined,
                  }}
                  onPointerMove={(e) => tilt(i, e)} onPointerLeave={() => untilt(i)}>
                  <button type="button" className="absolute inset-0 z-10 cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7fb6ff]"
                    aria-label={i === active ? `Step into ${y.year}: ${y.headline}` : `Show ${y.year}`}
                    tabIndex={stage || hidden ? -1 : 0}
                    onClick={() => { if (swipe.current.moved || stage) return; if (i === active) enter(i); else setActive(i); }} />
                  <div className="jw-shadow" />
                  <div className="jw-board" style={{ transform: stage >= 1 && i === active ? "rotateX(0deg)" : undefined }}>
                    {/* the page underneath: a window into the world */}
                    <div className="jw-under">
                      <div ref={(el) => { portals.current[i] = el; }} className={`jw-portal-earth ${globeShot ? "is-real" : ""} ${loading && i === active ? "animate-pulse" : ""}`}
                        style={globeShot ? { backgroundImage: `url(${globeShot})` } : undefined} />
                      <p className="absolute inset-x-0 bottom-[9%] text-center text-[clamp(10px,1.1vw,13px)] font-semibold tracking-[.35em] text-white/50">{y.year}</p>
                    </div>
                    {/* the top page that flips over the rings */}
                    <div className="jw-page" style={{ transform: stage >= 2 && i === active ? "rotateX(172deg)" : "rotateX(0deg)" }}>
                      <div className="jw-face jw-front">
                        <div className="relative mx-[5cqw] mt-[8cqw] h-[60cqw] overflow-hidden rounded-[1.5cqw] bg-[#1a2333] shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={cover.img} alt="" loading={i < 3 ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover" draggable={false} />
                          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(0,0,0,.35))]" />
                          <span className="absolute bottom-[3cqw] left-[3.5cqw] text-[3.4cqw] font-semibold uppercase tracking-[.2em] text-white/90">{y.headline}</span>
                        </div>
                        <div className="mx-[6cqw] mt-[4cqw] flex items-end justify-between">
                          <span className="hero-title text-[14cqw] font-extrabold leading-[.8] text-ink">{y.year}</span>
                          <span className="pb-[1cqw] text-[3.2cqw] font-bold uppercase tracking-[.28em] text-brand">January</span>
                        </div>
                        <div className="mx-[6cqw] mt-[3.5cqw]"><MonthGrid year={y.year} /></div>
                        <div className="jw-sheen" />
                      </div>
                      <div className="jw-face jw-back" />
                    </div>
                    <div className="jw-rings" aria-hidden>{Array.from({ length: 13 }, (_, k) => <span key={k} className="jw-ring" />)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* caption + controls for the year in front */}
        <div className="relative z-10 px-5 pb-10 text-center sm:pb-14 [@media(max-height:760px)]:pb-6" style={{ opacity: stage ? 0 : 1, transition: "opacity .4s" }}>
          <div className="flex items-center justify-center gap-4">
            <button type="button" onClick={() => setActive((a) => Math.max(0, a - 1))} disabled={active === 0} tabIndex={stage ? -1 : 0}
              className="grid size-10 place-items-center rounded-full border border-white/15 text-lg text-white/80 transition hover:bg-white/10 disabled:opacity-25" aria-label="Previous year">‹</button>
            {/* fixed box (room for title + 2 summary lines): arrows and button never move,
                only the text inside swaps, with a short fade */}
            <div className="flex h-[4.5rem] w-[min(28rem,calc(100vw-9rem))] shrink-0 flex-col justify-center overflow-hidden" aria-live="polite">
              <div key={active} className="jw-cap">
                <p className="text-sm font-semibold text-white"><span className="text-[#7fb6ff]">{JOURNEY[active].year}</span> · {JOURNEY[active].headline}</p>
                <p className="mt-1 line-clamp-2 text-xs text-white/55 sm:text-sm">{JOURNEY[active].summary}</p>
              </div>
            </div>
            <button type="button" onClick={() => setActive((a) => Math.min(N - 1, a + 1))} disabled={active === N - 1} tabIndex={stage ? -1 : 0}
              className="grid size-10 place-items-center rounded-full border border-white/15 text-lg text-white/80 transition hover:bg-white/10 disabled:opacity-25" aria-label="Next year">›</button>
          </div>
          <button type="button" onClick={() => enter(active)} tabIndex={stage ? -1 : 0}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 tabular-nums [@media(max-height:760px)]:mt-3 text-sm font-semibold text-ink shadow-[0_10px_40px_rgba(127,182,255,.35)] transition hover:-translate-y-0.5">
            Step into {JOURNEY[active].year} <span aria-hidden>→</span>
          </button>
        </div>
      </div>

      {/* ================= inside the year: the world ================= */}
      <div className="absolute inset-0" aria-hidden={stage !== 3}
        style={{ opacity: stage === 3 ? 1 : 0, visibility: stage >= 2 ? "visible" : "hidden", pointerEvents: stage === 3 ? "auto" : "none",
          transition: stage === 3 ? "opacity .8s ease .4s" : "opacity .5s ease" }}>
        <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_60%_50%,#0b1730_0%,#04060b_70%)]" />
        <div ref={worldHost} className="absolute inset-0" />
        {/* keeps the HUD readable over the bright day side */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full max-w-xl bg-[linear-gradient(90deg,rgba(4,6,11,.78),rgba(4,6,11,.35)_60%,transparent)] max-lg:h-1/2 max-lg:max-w-none max-lg:bg-[linear-gradient(180deg,rgba(4,6,11,.85),transparent)]" />

        {/* pins */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {footprint.map((f, k) => (
            <div key={f.id} ref={(el) => { pins.current[year.events.length + k] = { lat: f.lat, lon: f.lon, el }; }} className="jw-pin" style={{ opacity: 0 }}>
              <span className="jw-pin-past" title={f.place} />
            </div>
          ))}
          {year.events.map((e, k) => (
            <div key={e.id} ref={(el) => { pins.current[k] = { lat: e.lat, lon: e.lon, el }; }} className="jw-pin" style={{ opacity: 0 }}>
              <button type="button" onClick={() => openEvent(e)} className={`jw-pin-btn group ${eventId === e.id ? "is-on" : ""}`}
                style={{ ["--tone" as any]: kindTone[e.kind] }} aria-label={`${e.kind}, ${e.place}: ${e.title}`}>
                <span className="jw-pin-ring" /><span className="jw-pin-ring jw-pin-ring2" /><span className="jw-pin-dot" />
                <span className="jw-pin-label">
                  <span className="block text-[10px] font-semibold uppercase tracking-[.18em]" style={{ color: kindTone[e.kind] }}>{e.kind}</span>
                  <span className="block text-[13px] font-semibold text-white">{e.place}</span>
                </span>
              </button>
            </div>
          ))}
        </div>

        {/* year HUD */}
        <div className={`absolute left-0 top-0 z-10 w-full max-w-md px-5 pt-20 transition-opacity duration-500 sm:px-10 sm:pt-24 ${event ? "max-lg:opacity-0 max-lg:pointer-events-none" : ""}`}>
          <button type="button" onClick={leave} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white/80 backdrop-blur transition hover:bg-white/10">
            <span aria-hidden>←</span> All years
          </button>
          <div className="mt-6 flex items-center gap-3">
            <button type="button" onClick={() => goYear(yearIdx - 1)} disabled={yearIdx === 0} className="grid size-9 place-items-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 disabled:opacity-25" aria-label="Previous year">‹</button>
            <p key={year.year} className="jw-year hero-title text-6xl font-extrabold tracking-tight tabular-nums sm:text-7xl">{year.year}</p>
            <button type="button" onClick={() => goYear(yearIdx + 1)} disabled={yearIdx === N - 1} className="grid size-9 place-items-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10 disabled:opacity-25" aria-label="Next year">›</button>
          </div>
          <div className={`transition-all duration-500 ${event ? "pointer-events-none -translate-x-3 opacity-0" : ""}`}>
          <p className="mt-3 text-lg font-semibold text-white">{year.headline}</p>
          <p className="mt-1 text-sm leading-relaxed text-white/60">{year.summary}</p>
          {year.video && (
            <button type="button" onClick={() => setSceneClosed(false)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-ink transition hover:-translate-y-0.5">
              <span aria-hidden>▶</span> Watch the office
            </button>
          )}
          <ul className="mt-5 space-y-2 max-lg:hidden">
            {year.events.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => openEvent(e)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left backdrop-blur transition ${eventId === e.id ? "border-white/30 bg-white/12" : "border-white/10 bg-white/4 hover:bg-white/8"}`}>
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: kindTone[e.kind], boxShadow: `0 0 12px ${kindTone[e.kind]}` }} />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-[.16em] text-white/50">{e.kind} · {e.place}</span>
                    <span className="block truncate text-sm font-medium text-white">{e.title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          </div>
        </div>

        {/* mobile: this year's stories as chips under the globe */}
        <div className={`no-scrollbar absolute inset-x-0 bottom-12 z-10 flex gap-2 overflow-x-auto px-4 transition-opacity lg:hidden ${event ? "pointer-events-none opacity-0" : ""}`}>
          {year.events.map((e) => (
            <button key={e.id} type="button" onClick={() => openEvent(e)}
              className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-[#070b14]/70 px-4 py-2 text-xs font-semibold text-white backdrop-blur">
              <span className="size-2 rounded-full" style={{ background: kindTone[e.kind], boxShadow: `0 0 10px ${kindTone[e.kind]}` }} />
              {e.kind} · {e.place}
            </button>
          ))}
        </div>

        <p className={`pointer-events-none absolute inset-x-0 bottom-4 px-4 text-center text-[11px] text-white/45 transition-opacity sm:bottom-6 sm:text-xs ${event ? "opacity-0" : ""}`}>
          Drag to spin the globe · tap a glowing point to open its story
        </p>

        {/* the year's scene: fades in once the globe has landed; closing it returns to the globe */}
        {stage === 3 && year.video && (
          <div key={year.video} className="absolute inset-0 z-30 bg-black" aria-hidden={!sceneOpen}
            style={{ opacity: sceneOpen ? 1 : 0, visibility: sceneOpen ? "visible" : "hidden",
              transition: sceneOpen ? "opacity .9s ease 1.4s, visibility 0s linear 1.4s" : "opacity .4s ease, visibility 0s linear .4s" }}>
            <video src={year.video} poster={year.events[0].img} autoPlay muted loop playsInline className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(4,6,11,.55),transparent_28%,transparent_55%,rgba(4,6,11,.85))]" />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-10">
              <div className="max-w-lg">
                <p className="hero-title text-5xl font-extrabold tabular-nums sm:text-7xl">{year.year}</p>
                <p className="mt-2 text-lg font-semibold">{year.headline}</p>
                <p className="mt-1 text-sm text-white/70">{year.summary}</p>
              </div>
              <button type="button" onClick={() => setSceneClosed(true)} tabIndex={sceneOpen ? 0 : -1}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:-translate-y-0.5">
                Explore on the globe <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        )}

        {/* event story card */}
        {event && (
          <article key={event.id} className="jw-card absolute z-20 overflow-hidden border border-white/10 bg-[#070b14]/80 shadow-[0_40px_120px_rgba(0,0,0,.6)] backdrop-blur-xl max-lg:inset-x-3 max-lg:bottom-3 max-lg:max-h-[62%] max-lg:rounded-3xl lg:right-8 lg:top-1/2 lg:w-[min(520px,40vw)] lg:-translate-y-1/2 lg:rounded-[28px]"
            aria-label={event.title}>
            <div className="relative aspect-video overflow-hidden max-lg:aspect-16/8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={event.img} alt={event.title} className="jw-kb h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,11,20,0)_45%,rgba(7,11,20,.95))]" />
              <button type="button" onClick={closeEvent} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/40 text-white/90 backdrop-blur transition hover:bg-black/60" aria-label="Close story">✕</button>
            </div>
            <div className="relative -mt-10 px-6 pb-6 sm:px-7 sm:pb-7">
              <p className="text-[11px] font-semibold uppercase tracking-[.2em]" style={{ color: kindTone[event.kind] }}>
                {event.kind} · {event.place} · {year.year}
              </p>
              <h3 className="hero-title mt-2 text-2xl font-semibold text-white sm:text-3xl">{event.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/70">{event.text}</p>
              {year.events.length > 1 && (
                <div className="mt-5 flex gap-2">
                  {year.events.map((e) => (
                    <button key={e.id} type="button" onClick={() => openEvent(e)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${e.id === event.id ? "bg-white text-ink" : "border border-white/15 text-white/70 hover:bg-white/10"}`}>
                      {e.place}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
