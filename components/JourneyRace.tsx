"use client";
import { useEffect, useRef } from "react";

// Fullscreen scroll-scrubbed video journey. The video already contains the year cards.
// The original road + car version is saved in ./JourneyRaceCar.tsx.
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function JourneyRace() {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const hint = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.pause();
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
      if (v.duration && !v.seeking) {
        const t = clamp(u) * (v.duration - 0.05);
        if (Math.abs(v.currentTime - t) > 1 / 60) v.currentTime = t;
      }
      if (hint.current) hint.current.style.opacity = String(1 - clamp(target / 0.03));
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  return (
    <div id="journey" ref={wrap} className="relative" style={{ height: "600vh" }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#0b1b33]">
        <video ref={video} src="/video/gemini_generated_video_a55583cc.mp4" muted playsInline preload="auto" disablePictureInPicture
          className="absolute inset-0 h-full w-full object-cover" />
        <div ref={hint} className="pointer-events-none absolute inset-x-0 bottom-8 text-center text-sm font-medium text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.6)]">
          Scroll to play the story <span className="inline-block animate-bounce">↓</span>
        </div>
      </div>
    </div>
  );
}
