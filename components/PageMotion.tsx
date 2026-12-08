"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function PageMotion() {
  const bar = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = Array.from(document.querySelectorAll<HTMLElement>(".site-section .float-card, [data-page-reveal]"));
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("page-in-view"); observer.unobserve(entry.target); }
    }), { threshold: .08 });
    if (!mq.matches) elements.forEach((el, i) => { el.classList.add("page-scroll-reveal"); el.style.setProperty("--reveal-delay", `${i % 3 * 80}ms`); observer.observe(el); });
    let raf = 0;
    const update = () => { raf = 0; const total = document.documentElement.scrollHeight - window.innerHeight; if (bar.current) bar.current.style.transform = `scaleX(${total > 0 ? window.scrollY / total : 0})`; };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update(); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    return () => { observer.disconnect(); elements.forEach(el => el.classList.remove("page-scroll-reveal")); cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [pathname]);
  return <div ref={bar} className="page-reading-progress" aria-hidden="true" />;
}
