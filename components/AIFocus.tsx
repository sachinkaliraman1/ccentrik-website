"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import Img from "./Img";
import PhotoRailControls from "./PhotoRailControls";

const items = [
  { name: "Custom AI Solutions", text: "AI and automation built around your SAP data, processes and the problems your teams face every day.", tags: ["Automation", "Predictive", "Workflows"], points: ["Use cases picked from your own SAP data", "Prototype in weeks, not months", "Secure, auditable and built to scale"], href: "/services/system-integrations", icon: "M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z" },
  { name: "Joule AI", text: "SAP's generative AI copilot, rolled out for your users so they can ask in plain language and get things done.", tags: ["Copilot", "Joule Agents", "SAP apps"], points: ["Ask SAP in plain language", "Faster decisions from live business data", "Rollout, setup and user training"], href: "/our-services", icon: "M7 4h10l4 5-9 11L3 9l4-5zM3 9h18" },
  { name: "Integrations", text: "Connect SAP with third-party, cloud and AI services using APIs and event-driven patterns.", tags: ["Integration Suite", "APIs", "Events"], points: ["SAP to third-party and legacy systems", "Real-time APIs and events", "One connected, AI-ready landscape"], href: "/services/system-integrations", icon: "M7 7h10M13 3l4 4-4 4M17 17H7M11 13l-4 4 4 4" },
  { name: "BTP CAP Apps", text: "Cloud-native apps on SAP BTP using the Cloud Application Programming Model, with AI built in.", tags: ["SAP BTP", "CAP", "Fiori"], points: ["Clean-core extensions, no core changes", "Fiori front ends your users enjoy", "Cloud-native and easy to upgrade"], href: "/our-services", icon: "M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7z" },
  { name: "AI Agents & Automation", text: "Agents that take care of repetitive SAP work such as approvals, reconciliations and follow-ups, with people in control.", tags: ["Agents", "Process automation", "Approvals"], points: ["Handles routine approvals and follow-ups", "Human sign-off where it matters", "Fewer errors, hours saved every week"], href: "/our-services", icon: "M12 8V4M8 4h8M5 10h14a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM9 14h.01M15 14h.01" },
  { name: "Data & Analytics", text: "Clean, connected SAP data and dashboards that your AI and your decision-makers can both rely on.", tags: ["SAP Analytics Cloud", "Datasphere", "Insights"], points: ["One trusted view of your SAP data", "Live dashboards for every team", "Data ready for AI and forecasting"], href: "/our-services", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
  { name: "AI Adoption & Support", text: "Training, governance and ongoing support so your teams actually use what we build and keep getting value from it.", tags: ["Training", "Governance", "AMS"], points: ["Hands-on training for your teams", "Clear governance and guardrails", "Ongoing support after go-live"], href: "/services/ams", icon: "M16 11a4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0" },
];

const photos = [
  ["ai-human", "Technology consultant working with an illuminated glass display"],
  ["data-insights", "Analyst working with an intelligent enterprise interface"],
  ["cloud-infrastructure", "Connected infrastructure in a modern data centre"],
  ["cloud-applications", "Architectural glass corridor illustrating connected cloud applications"],
  ["intelligent-manufacturing", "Engineer overseeing intelligent manufacturing operations"],
  ["data-insights", "Analyst exploring connected business data"],
  ["people-collaboration", "Consultants sharing knowledge around a laptop"],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Page scroll drives the photo strip on desktop; smaller screens use native swipe.
export default function AIFocus() {
  const wrap = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  const vid = useRef<HTMLVideoElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)");
    let dist = 0, raf = 0;
    const measure = () => {
      const w = wrap.current, v = view.current, t = track.current;
      if (!w || !v || !t) return;
      if (!mq.matches) { w.style.height = "auto"; return; }
      dist = Math.max(0, t.scrollWidth - v.clientWidth);
      w.style.height = `${window.innerHeight + dist * 0.75}px`;
    };
    const update = () => {
      raf = 0;
      const w = wrap.current, t = track.current;
      if (!w || !t) return;
      if (!mq.matches) {
        t.style.transform = "none";
        if (head.current) { head.current.style.opacity = "1"; head.current.style.transform = "none"; }
        if (vid.current) vid.current.style.transform = "none";
        if (shade.current) shade.current.style.opacity = "0.8";
        Array.from(t.children).forEach((child) => { const el = child as HTMLElement; el.style.opacity = "1"; el.style.transform = "none"; });
        return;
      }
      const p = clamp(-w.getBoundingClientRect().top / Math.max(1, w.offsetHeight - window.innerHeight));
      t.style.transform = `translate3d(${-p * dist}px,0,0)`;
      // cinematic: slow push-in on the video, background deepens as you read
      if (vid.current) vid.current.style.transform = `scale(${1.05 + p * 0.15})`;
      if (shade.current) shade.current.style.opacity = String(0.55 + p * 0.45);
      if (head.current) {
        head.current.style.opacity = String(1 - clamp(p / 0.35));
        head.current.style.transform = `translate3d(0,${-p * 40}px,0)`;
      }
      // each card eases in as it enters from the right edge
      const vw = window.innerWidth;
      Array.from(t.children).forEach((c) => {
        const el = c as HTMLElement;
        const k = clamp((vw - el.getBoundingClientRect().left) / (vw * 0.3));
        el.style.opacity = String(k);
        el.style.transform = `translate3d(0,${(1 - k) * 36}px,0) scale(${0.94 + 0.06 * k})`;
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onResize = () => { measure(); onScroll(); };
    measure(); update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onResize);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize); mq.removeEventListener("change", onResize); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={wrap} id="ai" className="content-rail photo-rail photo-rail-dark relative">
      <section className="rail-stage sticky top-0 isolate flex h-screen flex-col justify-center overflow-hidden pt-6">
        <video
          ref={vid}
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full scale-105 object-cover blur-[2px] will-change-transform"
          src="/video/gemini_generated_video_4e9f8e18.mp4"
          autoPlay muted loop playsInline preload="auto" aria-hidden
        />
        <div ref={shade} aria-hidden className="absolute inset-0 -z-10 bg-black/40" style={{ opacity: 0.55 }} />
        <div aria-hidden className="absolute inset-0 -z-10 [background:radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,.45)_100%)]" />

        <div ref={head} className="site-container will-change-transform">
          <h2 className="hero-title text-3xl font-semibold text-white sm:text-5xl">AI-Powered SAP Solutions</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base [@media(max-height:700px)]:hidden">Custom AI solutions, Joule, integrations and BTP CAP apps, built to make your SAP landscape smarter.</p>
        </div>

        <div ref={view} className="rail-view mt-2 w-full overflow-hidden">
          <div ref={track} className="rail-track flex w-max gap-5 py-6 ">
            {items.map((it, i) => (
              <div key={it.name} className="rail-item will-change-transform">
                <Link href={it.href} className="rail-card photo-card group" aria-describedby={`ai-description-${i}`}>
                  <Img src={`/img/premium/${photos[i][0]}.webp`} alt={photos[i][1]} className="photo-card-image" />
                  <div className="photo-card-shade" aria-hidden="true" />
                  <p id={`ai-description-${i}`} className="sr-only">{it.text} {it.points.join(". ")}</p>
                  <div className="photo-card-caption"><h3>{it.name}</h3><span aria-hidden="true">&rsaquo;</span></div>
                </Link>
              </div>
            ))}
          </div>
        </div>

        <PhotoRailControls label="AI solution" />
      </section>
    </div>
  );
}
