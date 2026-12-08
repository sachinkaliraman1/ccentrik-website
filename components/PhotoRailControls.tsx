"use client";
import { useEffect, useRef, useState } from "react";

export default function PhotoRailControls({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  useEffect(() => {
    const rail = ref.current?.closest<HTMLElement>(".content-rail");
    const view = rail?.querySelector<HTMLElement>(".rail-view");
    if (!rail || !view) return;
    const update = () => {
      const pinned = window.matchMedia("(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)").matches && rail.offsetHeight > window.innerHeight + 10;
      const p = pinned ? -rail.getBoundingClientRect().top / (rail.offsetHeight - window.innerHeight) : view.scrollLeft / Math.max(1, view.scrollWidth - view.clientWidth);
      setPosition(Math.max(0, Math.min(1, p)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    view.addEventListener("scroll", update, { passive: true });
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); view.removeEventListener("scroll", update); };
  }, []);
  const move = (direction: number) => {
    const rail = ref.current?.closest<HTMLElement>(".content-rail");
    const view = rail?.querySelector<HTMLElement>(".rail-view");
    const track = rail?.querySelector<HTMLElement>(".rail-track");
    const card = track?.firstElementChild as HTMLElement | null;
    if (!rail || !view || !track || !card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(track).gap || "20");
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    if (window.matchMedia("(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)").matches && rail.offsetHeight > window.innerHeight + 10) {
      const distance = Math.max(1, track.scrollWidth - view.clientWidth);
      const progress = Math.max(0, Math.min(1, position + direction * step / distance));
      window.scrollTo({ top: window.scrollY + rail.getBoundingClientRect().top + progress * (rail.offsetHeight - window.innerHeight), behavior });
    } else view.scrollBy({ left: direction * step, behavior });
  };
  return <div className="photo-rail-controls site-container" ref={ref}>
    <div className="photo-rail-buttons"><button type="button" onClick={() => move(-1)} disabled={position <= .001} aria-label={`Previous ${label}`}><span aria-hidden>‹</span></button><button type="button" onClick={() => move(1)} disabled={position >= .999} aria-label={`Next ${label}`}><span aria-hidden>›</span></button></div>
    <div className="photo-rail-line" aria-hidden="true"><span style={{ transform: `scaleX(${position})` }} /></div>
  </div>;
}
