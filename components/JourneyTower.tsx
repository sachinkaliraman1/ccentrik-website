"use client";
// "Ccentrik Tower": the journey as a building you walk into.
// Tower video → click a floor (Act) → 360° hall → click a glowing door (year) → 360° room.
// Content and hotspot positions: lib/journeyTower.ts. 360 viewer: components/journey/pano.ts.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Pano } from "@/components/journey/pano";
import {
  ACTS, YEARS, TOWER, TITLE, SUBTITLE, CLOSING, CTA, actOf, yearOf,
  type ActId, type Spot,
} from "@/lib/journeyTower";

type Scene = { kind: "tower" } | { kind: "hall"; act: ActId } | { kind: "year"; year: number };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const VEIL_MS = 380;
const range = (act: ActId) => {
  const ys = YEARS.filter((y) => y.act === act).map((y) => y.year);
  return `${ys[0]} to ${ys[ys.length - 1]}`;
};

export default function JourneyTower() {
  const [scene, setScene] = useState<Scene>({ kind: "tower" });
  const [introDone, setIntroDone] = useState(false);
  const [veil, setVeil] = useState(false);
  const [zoomAct, setZoomAct] = useState<ActId | null>(null);
  const [finale, setFinale] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [storyMoment, setStoryMoment] = useState(-1);
  const [hoveringStory, setHoveringStory] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const sceneRef = useRef<Scene>(scene);
  sceneRef.current = scene;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const panoRef = useRef<Pano | null>(null);
  const busy = useRef(false);
  useEffect(() => {
    if (panoRef.current) panoRef.current.reading = hoveringStory || info !== null;
  }, [hoveringStory, info]);

  // 360 viewer: created once, renders only while a 360 scene is on screen
  useEffect(() => {
    let alive = true;
    import("@/components/journey/pano").then(({ Pano }) => {
      if (!alive || !canvasRef.current) return;
      panoRef.current = new Pano(canvasRef.current, (p) => {
        const layer = layerRef.current;
        if (!layer) return;
        const w = layer.clientWidth;
        layer.querySelectorAll<HTMLElement>("[data-spot]").forEach((el) => {
          const r = p.project({ s: +el.dataset.s!, t: +el.dataset.t! });
          const state = r.on ? "on" : el.dataset.edge ? "edge" : "off";
          if (el.dataset.state !== state) el.dataset.state = state;
          const side = r.side > 0 ? "r" : "l";
          if (el.dataset.side !== side) el.dataset.side = side;
          if (state === "on") el.style.transform = `translate3d(${r.x}px,${r.y}px,0) translate(-50%,-50%)`;
          else if (state === "edge")
            el.style.transform = r.side > 0
              ? `translate3d(${w - 16}px,${r.y}px,0) translate(-100%,-50%)`
              : `translate3d(16px,${r.y}px,0) translate(0,-50%)`;
        });
      });
    });
    return () => { alive = false; panoRef.current?.dispose(); panoRef.current = null; };
  }, []);

  const run = useCallback(async (fn: (p: Pano) => Promise<void>) => {
    const p = panoRef.current;
    if (busy.current || !p) return;
    busy.current = true;
    p.locked = true;
    setLoadError(false);
    try { await fn(p); } catch (e) { console.error(e); setVeil(false); setZoomAct(null); setLoadError(true); } finally { busy.current = false; p.locked = false; }
  }, []);

  const enter = useCallback(async (p: Pano, url: string, view: Spot, next: Scene) => {
    await p.load(url);
    setScene(next);
    setInfo(null);
    setStoryMoment(-1);
    setHoveringStory(false);
    p.reading = false;
    p.autoRotate = next.kind === "hall" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    p.start();
    void p.show(url, view);
    setVeil(false);
  }, []);

  const goHall = useCallback((act: ActId) => run(async (p) => {
    const A = actOf(act);
    const loading = p.load(A.pano);
    if (sceneRef.current.kind === "tower") { setZoomAct(act); await sleep(800); }
    setVeil(true);
    await sleep(VEIL_MS);
    await loading;
    setZoomAct(null);
    await enter(p, A.pano, A.view, { kind: "hall", act });
    YEARS.filter((y) => y.act === act && y.pano).forEach((y) => void p.load(y.pano!).catch(() => {}));
  }), [run, enter]);

  const goYear = useCallback((year: number, door?: Spot) => run(async (p) => {
    const Y = yearOf(year);
    const url = Y.pano ?? actOf(Y.act).pano;
    const loading = p.load(url);
    if (door && sceneRef.current.kind === "hall") {
      const d = p.dive(door, 900);
      await sleep(560);
      setVeil(true);
      await d;
    } else {
      setVeil(true);
      await sleep(VEIL_MS);
    }
    await enter(p, url, Y.view, { kind: "year", year });
  }), [run, enter]);

  const goTower = useCallback(() => run(async (p) => {
    setVeil(true);
    await sleep(VEIL_MS);
    p.stop();
    setFinale(false);
    setScene({ kind: "tower" });
    setVeil(false);
  }), [run]);

  // full screen + locked: when the visitor scrolls into the section it snaps to the top and the
  // page stops scrolling until they leave with the Up / Skip buttons (or Esc on the tower).
  const sectionRef = useRef<HTMLElement>(null);
  const [locked, setLocked] = useState(false);
  const armed = useRef(true); // false after leaving, until the section is well out of view again
  const holding = useRef(false); // same as `locked`, but readable at once inside event handlers
  const snap = useCallback(() => {
    const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
    if (Math.abs(top) > 0.5) window.scrollTo({ top: window.scrollY + top, behavior: "instant" });
  }, []);
  useEffect(() => {
    let inputAt = -Infinity; // only a real scroll locks, so menu / anchor jumps can pass through
    let prev = sectionRef.current!.getBoundingClientRect().top;
    const lock = () => {
      armed.current = false;
      holding.current = true;
      snap();
      setLocked(true);
    };
    const mark = () => { inputAt = performance.now(); };
    // catch the wheel step that would reach the section, before the page can overshoot it
    const onWheel = (e: WheelEvent) => {
      mark();
      if (!armed.current || e.ctrlKey) return;
      const top = sectionRef.current!.getBoundingClientRect().top;
      const next = top - e.deltaY * (e.deltaMode === 1 ? 40 : 1);
      const edge = window.innerHeight * 0.35;
      if ((top > 0 && e.deltaY > 0 && next < edge) || (top < 0 && e.deltaY < 0 && next > -edge)) {
        e.preventDefault();
        lock();
      }
    };
    // touch, keyboard and scrollbar
    const onScroll = () => {
      const top = sectionRef.current!.getBoundingClientRect().top;
      const near = Math.abs(top) < window.innerHeight * 0.35;
      const crossed = prev * top < 0;
      prev = top;
      if (holding.current) return;
      if (!armed.current) { if (!near) armed.current = true; return; }
      if ((near || crossed) && performance.now() - inputAt < 1500) lock();
    };
    // back-to-top button: let go of the page and don't grab it on the way past
    const onJump = () => {
      inputAt = -Infinity;
      armed.current = false;
      holding.current = false;
      document.documentElement.style.overflow = "";
      setLocked(false);
    };
    window.addEventListener("back-to-top", onJump);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchmove", mark, { passive: true });
    window.addEventListener("keydown", mark);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("back-to-top", onJump);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", mark);
      window.removeEventListener("keydown", mark);
      window.removeEventListener("scroll", onScroll);
    };
  }, [snap]);
  useEffect(() => {
    if (!locked) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    // hold the section in place: momentum scrolling, the vanishing scrollbar or late-loading
    // content above can all move it after the first snap
    let raf = 0;
    const hold = () => {
      if (holding.current) snap();
      raf = requestAnimationFrame(hold);
    };
    hold();
    return () => {
      cancelAnimationFrame(raf);
      root.style.overflow = "";
    };
  }, [locked, snap]);
  const leave = useCallback((dir: "up" | "down") => {
    const el = sectionRef.current!;
    holding.current = false;
    document.documentElement.style.overflow = "";
    setLocked(false);
    (dir === "down" ? el.nextElementSibling : el.previousElementSibling)?.scrollIntoView({ block: dir === "down" ? "start" : "end" });
  }, []);

  const back = useCallback(() => {
    const s = sceneRef.current;
    if (finale) setFinale(false);
    else if (s.kind === "year") goHall(yearOf(s.year).act);
    else if (s.kind === "hall") goTower();
    else if (locked) leave("down");
  }, [finale, goHall, goTower, locked, leave]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") back(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [back]);

  // intro: play the tower once, then hold the last frame and reveal the floors
  const endIntro = useCallback(() => {
    const v = videoRef.current;
    if (v) {
      const hold = () => { v.pause(); v.currentTime = Math.max(0, v.duration - 0.05); };
      // skipped before the video loaded: jump to the last frame as soon as its length is known
      if (Number.isFinite(v.duration)) hold();
      else { v.pause(); v.addEventListener("loadedmetadata", hold, { once: true }); v.load(); }
    }
    setIntroDone(true);
  }, []);
  // home page section: start the intro when scrolled to, pause 360 rendering when scrolled away
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return panoRef.current?.stop();
      if (sceneRef.current.kind !== "tower") panoRef.current?.start();
      const v = videoRef.current;
      if (e.intersectionRatio >= 0.4 && v && v.paused && v.currentTime === 0) v.play().catch(endIntro);
    }, { threshold: [0, 0.4] });
    io.observe(sectionRef.current!);
    return () => io.disconnect();
  }, [endIntro]);
  useEffect(() => {
    if (!introDone) return;
    const t = setTimeout(() => ACTS.forEach((a) => void panoRef.current?.load(a.pano).catch(() => {})), 300);
    return () => clearTimeout(t);
  }, [introDone]);
  const replay = () => {
    const v = videoRef.current;
    if (!v) return;
    setIntroDone(false);
    v.currentTime = 0;
    v.play().catch(endIntro);
  };

  // every time the section locks, start over: back to the tower and play the video from the top
  useEffect(() => {
    if (!locked) return;
    panoRef.current?.stop();
    setScene({ kind: "tower" });
    setZoomAct(null);
    setFinale(false);
    setInfo(null);
    setVeil(false);
    const v = videoRef.current;
    if (!v) return;
    setIntroDone(false);
    v.currentTime = 0;
    v.play().catch(endIntro);
  }, [locked, endIntro]);

  const inPano = scene.kind !== "tower";
  const year = scene.kind === "year" ? yearOf(scene.year) : null;
  const actId: ActId | null = scene.kind === "hall" ? scene.act : year ? year.act : null;
  const act = actId ? actOf(actId) : null;
  const yi = year ? YEARS.indexOf(year) : -1;
  const soon = !!year && !year.pano;
  const zoomA = zoomAct ? actOf(zoomAct) : null;

  const exits = locked && (
    <>
      <button onClick={() => leave("up")} aria-label="Scroll up, leave the journey" className="pointer-events-auto shrink-0 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-ink shadow-lg ring-1 ring-black/10 hover:text-brand">↑</button>
      <button onClick={() => leave("down")} className="pointer-events-auto shrink-0 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-ink shadow-lg ring-1 ring-black/10 hover:text-brand">Continue ↓</button>
    </>
  );

  return (
    <section ref={sectionRef} id="journey" aria-label="Our journey" className={`jt relative h-svh min-h-[34rem] overflow-hidden bg-ink text-white select-none`}>
      {/* ── 360 canvas ── */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full ${locked ? "touch-none" : "touch-pan-y"} cursor-grab transition-[opacity,filter] duration-500 ${inPano ? "opacity-100" : "opacity-0 pointer-events-none"} ${soon ? "blur-[6px] brightness-[.5]" : ""}`}
      />

      {/* ── tower video, cover-fitted so floor hotspots stay glued to the building ── */}
      <div className={`absolute inset-0 flex items-center justify-center overflow-hidden transition-opacity duration-300 ${inPano ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        <div
          className="relative aspect-video shrink-0"
          style={{ width: "max(100%, calc(100svh * 16 / 9))" }}
        >
          <div
            className="absolute inset-0 transition-transform duration-[850ms] ease-in"
            style={zoomA ? {
              transform: "scale(2.6)",
              transformOrigin: `${TOWER.left + TOWER.width / 2}% ${zoomA.zone.top + zoomA.zone.height / 2}%`,
            } : undefined}
          >
            <video
              ref={videoRef}
              src={TOWER.video}
              poster={TOWER.poster}
              muted
              playsInline
              preload="metadata"
              onEnded={endIntro}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* hides the generator's watermark */}
            <div className="absolute left-[88.9%] top-[80.4%] h-[5.8%] w-[3.4%] rounded-full backdrop-blur-xl" />

            {introDone && !zoomAct && ACTS.map((a) => (
              <div key={a.id} className="jt-in jt-act pointer-events-none absolute inset-0 z-[2]">
                <button
                  onClick={() => goHall(a.id)}
                  aria-label={`${a.name}, ${range(a.id)}`}
                  className="jt-floor pointer-events-auto absolute"
                  style={{ left: `${TOWER.left}%`, width: `${TOWER.width}%`, top: `${a.zone.top}%`, height: `${a.zone.height}%` }}
                >
                  <span className={`absolute inset-0 grid justify-items-center sm:hidden ${a.id === "outcome" ? "place-items-end pb-2" : "place-items-center"}`}>
                    <FloorLabel name={a.name} range={range(a.id)} />
                  </span>
                </button>
                {/* drawing-style callout: dot on the floor, leader line, name */}
                <button
                  onClick={() => goHall(a.id)}
                  tabIndex={-1}
                  className={`pointer-events-auto absolute hidden -translate-y-1/2 items-center gap-4 sm:flex ${a.side === "left" ? "flex-row-reverse" : ""}`}
                  style={{
                    // capped so the lowest label stays above the timeline when the video is cropped
                    top: `min(${a.zone.top + a.zone.height / 2}%, calc(50% + 50svh - 6.5rem))`,
                    ...(a.side === "right" ? { left: `${TOWER.left + TOWER.width - 2}%` } : { right: `${100 - TOWER.left - 2}%` }),
                  }}
                >
                  <span className={`jt-leader relative h-px w-[6vw] bg-white/70 ${a.side === "left" ? "jt-leader-l" : ""}`} />
                  <FloorLabel name={a.name} range={range(a.id)} />
                </button>
              </div>
            ))}
          </div>
        </div>
        {/* shade behind the title and the timeline */}
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(120deg,rgba(255,255,255,.75)_0%,rgba(255,255,255,.4)_24%,transparent_42%)]" />
      </div>

      {/* ── tower title ── */}
      {!inPano && !zoomAct && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-5 pt-6 sm:px-10 sm:pt-16">
          <h2 className="hero-title max-w-md text-3xl font-semibold leading-tight text-heading sm:text-5xl">{TITLE}</h2>
          <p className="mt-3 hidden max-w-xs text-sm leading-relaxed text-copy sm:block sm:text-base">
            {SUBTITLE}{introDone && " Choose a floor to step inside."}
          </p>
        </div>
      )}
      {!inPano && !introDone && (
        <button onClick={endIntro} className="absolute bottom-20 right-5 z-30 sm:right-10 px-5 py-2.5 text-xs font-semibold rounded-full bg-white text-ink shadow-lg ring-1 ring-black/10 hover:text-brand">
          Skip intro
        </button>
      )}

      {!inPano && <div className="absolute right-5 top-5 z-30 flex gap-2 sm:right-10">{exits}</div>}

      {/* ── 360 hotspots ── */}
      <div ref={layerRef} className={`pointer-events-none absolute inset-0 z-10 ${inPano && !veil ? "" : "invisible"}`}>
        {scene.kind === "hall" && act!.doors.map((d) => {
          const Y = yearOf(d.year);
          return (
            <button
              key={`door-${d.year}`}
              data-spot data-edge="1" data-s={d.s} data-t={d.t} data-state="off"
              onClick={() => goYear(d.year, d)}
              className="group pointer-events-auto absolute left-0 top-0 transition-opacity duration-200 data-[state=off]:pointer-events-none data-[state=off]:opacity-0"
            >
              <span className="block px-5 py-3 text-left transition duration-300 group-hover:-translate-y-1 rounded-3xl bg-[linear-gradient(160deg,#fff,#f6faff)] text-ink shadow-[0_20px_60px_rgba(10,108,216,.28)] ring-1 ring-black/5">
                <span className="hero-title block text-2xl font-semibold leading-none text-brand">{d.year}</span>
                <span className="mt-1 block whitespace-nowrap text-sm font-medium">{Y.title}</span>
              </span>
            </button>
          );
        })}
        {year?.pano && year.info.map((h) => {
          const key = `${year.year}-${h.title}`;
          const open = info === key;
          return (
            <div
              key={key}
              data-spot data-s={h.s} data-t={h.t} data-state="off"
              className="group absolute left-0 top-0 data-[state=off]:invisible"
              onMouseEnter={() => setHoveringStory(true)}
              onMouseLeave={() => setHoveringStory(false)}
            >
              <button
                onClick={() => setInfo(open ? null : key)}
                onFocus={() => setHoveringStory(true)}
                onBlur={() => setHoveringStory(false)}
                aria-expanded={open}
                aria-label={h.title}
                className="pointer-events-auto grid h-8 w-8 place-items-center rounded-full bg-white text-lg leading-none text-ink shadow-[0_0_0_5px_rgba(255,255,255,.28)] transition-colors hover:bg-brand hover:text-white"
              >
                {open ? "×" : "+"}
              </button>
              <div className={`absolute bottom-full left-1/2 mb-4 w-60 -translate-x-1/2 p-4 text-left rounded-3xl bg-white text-ink shadow-xl ring-1 ring-black/5 transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"}`}>
                <p className="hero-title text-base font-semibold leading-tight">{h.title}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-copy">{h.text}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── top bar ── */}
      {inPano && (
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 bg-gradient-to-b from-ink/85 to-transparent px-5 pb-12 pt-5 sm:px-10">
          <nav className="flex min-w-0 items-center gap-2 px-4 py-2 text-xs font-medium rounded-full bg-white text-ink shadow-lg ring-1 ring-black/10" aria-label="Breadcrumb">
            <button onClick={goTower} className="text-copy hover:text-brand">Tower</button>
            <span className="text-copy">/</span>
            {scene.kind === "year"
              ? <button onClick={() => goHall(act!.id)} className="truncate text-copy hover:text-brand">{act!.name}</button>
              : <span className="truncate">{act!.name}</span>}
            {year && <><span className="text-copy">/</span><span className="truncate">{year.year}</span></>}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <button onClick={back} className="shrink-0 rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-brand/30 transition duration-300 hover:-translate-y-0.5 hover:bg-brand-dark">Back</button>
            {exits}
          </div>
        </div>
      )}

      {inPano && !veil && !soon && (
        <p key={JSON.stringify(scene)} className="jt-hint pointer-events-none absolute left-1/2 top-[4.5rem] z-20 -translate-x-1/2 whitespace-nowrap text-sm text-white [text-shadow:0_1px_8px_rgba(0,0,0,.8)]">
          <span className="pointer-coarse:hidden">Move your mouse</span><span className="hidden pointer-coarse:inline">Drag</span>
          {scene.kind === "hall" ? " to look around, then choose a year" : " to look around"}
        </p>
      )}

      {/* ── year plaque ── */}
      {year && (
        <article key={year.year} className="jt-story jt-in absolute z-20 text-ink">
          <p className="jt-story-year font-semibold text-brand">{year.year}</p>
          <h3 className="jt-story-title hero-title font-bold">{storyMoment >= 0 ? year.info[storyMoment]?.title : year.title}</h3>
          <div aria-live="polite" className="jt-story-copy mt-3">
            <p className="text-[13px] leading-relaxed text-copy sm:text-[15px]">{storyMoment >= 0 ? year.info[storyMoment]?.text : year.text}</p>
          </div>
          {year.info.length > 0 && <div className="mt-3 flex items-center gap-1.5" role="group" aria-label="Story moments">
            <button onClick={() => setStoryMoment(-1)} aria-pressed={storyMoment === -1} className={`rounded-full px-3 py-1.5 text-xs ${storyMoment === -1 ? "bg-brand-soft text-brand" : "text-copy hover:bg-mist"}`}>Overview</button>
            {year.info.map((h, i) => <button key={h.title} aria-label={h.title} aria-pressed={storyMoment === i} onClick={() => setStoryMoment(i)} className={`grid h-8 w-8 place-items-center rounded-full text-xs ${storyMoment === i ? "bg-brand text-white" : "bg-mist text-copy hover:text-brand"}`}>{i + 1}</button>)}
            {year.year === 2026 && <img src="/img/i'm joule.png" alt="Hi, I'm Joule" className="ml-auto h-8 w-auto rounded" />}
          </div>}
          {year.illustration && <p className="mt-3 text-[11px] text-copy">Illustrated moments from our journey</p>}
          {soon && <p className="mt-4 text-[13px] text-copy">The 360° room for this year is coming soon.</p>}
          <div className="mt-4 flex items-center justify-between gap-3">
            {yi > 0
              ? <button onClick={() => goYear(YEARS[yi - 1].year)} className="py-2.5 text-xs font-medium text-copy transition hover:text-brand">Back to {YEARS[yi - 1].year}</button>
              : <span />}
            {yi < YEARS.length - 1
              ? <button onClick={() => goYear(YEARS[yi + 1].year)} className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-dark">On to {YEARS[yi + 1].year}</button>
              : <button onClick={() => setFinale(true)} className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-dark">Finish the journey</button>}
          </div>
        </article>
      )}

      {/* ── timeline: same pill bar as the header nav ── */}
      {(inPano || introDone) && !zoomAct && (
        <nav aria-label="Journey timeline" className="jt-in absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-4">
          <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto px-2 py-1.5 rounded-full bg-white text-ink shadow-lg ring-1 ring-black/10">
            {ACTS.map((a) => (
              <div key={a.id} className="flex shrink-0 items-center gap-1 border-l border-black/10 pl-1 first:border-0 first:pl-0">
                <button onClick={() => goHall(a.id)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition hover:bg-brand-soft ${actId === a.id ? "bg-brand-soft text-brand" : "text-brand"}`}>
                  {a.name}
                </button>
                {YEARS.filter((y) => y.act === a.id).map((y) => (
                  <button
                    key={y.year}
                    onClick={() => goYear(y.year)}
                    aria-current={year?.year === y.year ? "step" : undefined}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${year?.year === y.year ? "bg-brand text-white" : "text-ink hover:bg-brand-soft hover:text-brand"}`}
                  >
                    {y.year}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </nav>
      )}

      {/* ── transition veil ── */}
      {loadError && <div role="alert" className="absolute left-1/2 top-24 z-50 w-72 -translate-x-1/2 rounded-xl bg-white p-4 text-sm text-ink shadow-lg">This scene could not load. Please choose the year again.<button className="mt-2 block text-brand underline" onClick={() => setLoadError(false)}>Dismiss</button></div>}
      <div className={`pointer-events-none absolute inset-0 z-40 bg-ink transition-opacity ${veil ? "opacity-100" : "opacity-0"}`} style={{ transitionDuration: `${VEIL_MS}ms` }} />

      {/* ── finale ── */}
      {finale && (
        <div className="jt-in absolute inset-0 z-50 flex items-center bg-ink/95 px-6 sm:px-24">
          <div className="max-w-3xl">
            <h3 className="hero-title text-3xl font-semibold leading-tight sm:text-5xl">{CLOSING}</h3>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm">
              <Link href={CTA.href} className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-brand/30 transition duration-300 hover:-translate-y-0.5 hover:bg-brand-dark">{CTA.label}</Link>
              <button onClick={() => { goTower(); setTimeout(replay, VEIL_MS * 2); }} className="text-white/75 underline underline-offset-4 hover:text-white">Replay the journey</button>
              <button onClick={() => setFinale(false)} className="text-white/75 underline underline-offset-4 hover:text-white">Keep exploring</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function FloorLabel({ name, range }: { name: string; range: string }) {
  return (
    <span className="block px-5 py-3 text-left rounded-3xl bg-[linear-gradient(160deg,#fff,#f6faff)] text-ink shadow-[0_20px_60px_rgba(10,108,216,.28)] ring-1 ring-black/5">
      <span className="hero-title block text-lg font-semibold leading-tight sm:text-xl">{name}</span>
      <span className="block text-xs text-copy">{range}</span>
    </span>
  );
}
