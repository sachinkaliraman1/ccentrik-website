"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { posts } from "@/lib/content";
import StoryCard from "./StoryCard";

export default function InsightsGrid() {
  const ref = useRef<HTMLDivElement>(null);
  const carouselId = useId();
  const [position, setPosition] = useState({ start: 1, end: 3, prev: false, next: true });

  const updatePosition = () => {
    const el = ref.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.getBoundingClientRect().width + 24;
    const visible = Math.max(1, Math.round((el.clientWidth + 24) / step));
    const start = Math.round(el.scrollLeft / step) + 1;
    setPosition({ start, end: Math.min(posts.length, start + visible - 1), prev: el.scrollLeft > 2, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 });
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(updatePosition);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const go = (direction: number) => {
    const el = ref.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.getBoundingClientRect().width + 24;
    const target = (Math.round(el.scrollLeft / step) + direction) * step;
    el.scrollTo({ left: Math.max(0, Math.min(target, el.scrollWidth - el.clientWidth)), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section className="insights-section py-16 sm:py-24" aria-labelledby="insights-heading">
      <div className="site-container">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h2 id="insights-heading" className="hero-title text-3xl font-semibold sm:text-5xl">Insights &amp; Stories</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-copy sm:text-base">Practical SAP perspectives, ideas for better business, and stories from our people.</p>
          </div>
          <Link href="/insights" className="insights-all shrink-0 self-start text-sm font-semibold text-brand sm:self-auto">View all insights <span aria-hidden="true">↗</span></Link>
        </div>

        <div ref={ref} id={carouselId} onScroll={updatePosition} tabIndex={0} aria-label="Stories. Use the arrow buttons or swipe to browse." onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            go(event.key === "ArrowLeft" ? -1 : 1);
          }
        }} className="ins-row no-scrollbar mt-8">
          {posts.map((post) => <StoryCard key={post.slug} post={post} />)}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <p className="text-xs text-copy" aria-live="polite" aria-atomic="true">{position.start}–{position.end} of {posts.length} stories</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(-1)} disabled={!position.prev} aria-label="Previous story" aria-controls={carouselId} className="ins-nav">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
            </button>
            <button type="button" onClick={() => go(1)} disabled={!position.next} aria-label="Next story" aria-controls={carouselId} className="ins-nav">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
