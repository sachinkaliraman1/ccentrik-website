"use client";
import { useEffect, useState } from "react";

export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    // smooth scrolling comes from `html { scroll-behavior }` in globals.css, which respects reduced motion
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => {
        window.dispatchEvent(new Event("back-to-top")); // releases sections that hold the scroll (JourneyTower)
        window.scrollTo({ top: 0 });
      }}
      className={`fixed bottom-6 right-6 z-40 grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-brand text-white shadow-lg transition-all duration-300 hover:bg-brand-dark ${show ? "visible opacity-100" : "invisible translate-y-3 opacity-0"}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
