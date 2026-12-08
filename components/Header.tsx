"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { nav, pillNav } from "@/lib/data";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const focusable = () => Array.from(menu.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    focusable()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "Tab") {
        const items = focusable();
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); previousFocus?.focus(); };
  }, [open]);
  useEffect(() => {
    const on = () => {
      const hero = document.getElementById("hero");
      // Home: stay transparent while the hero video is still on screen
      // hide header while the pinned AI video section is on screen
      const ai = document.getElementById("ai");
      // also hide while the fullscreen journey video is pinned
      const jr = document.getElementById("journey");
      let hide = false;
      if (ai && window.matchMedia("(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)").matches) { const r = ai.getBoundingClientRect(); hide = r.top <= 40 && r.bottom > window.innerHeight * 0.5; }
      if (jr) { const r = jr.getBoundingClientRect(); hide = hide || (r.top <= 40 && r.bottom > window.innerHeight * 0.5); }
      setHidden(hide);
      setScrolled(hero ? hero.getBoundingClientRect().bottom <= 80 : window.scrollY > 40);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${hidden ? "-translate-y-full opacity-0 pointer-events-none" : ""} ${scrolled ? "bg-white/90 shadow-[0_4px_30px_rgba(10,108,216,.12)] backdrop-blur" : ""}`}>
        {/* soft white blur behind header while the hero video is visible */}
        <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-44 bg-gradient-to-b from-white/75 via-white/35 to-transparent backdrop-blur-[8px] transition-opacity duration-500 [mask-image:linear-gradient(to_bottom,black_0%,black_35%,rgba(0,0,0,.6)_60%,rgba(0,0,0,.2)_85%,transparent_100%)] ${scrolled ? "opacity-0" : "opacity-100"}`} />
        <div className="site-container flex min-h-24 items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-3 sm:gap-5">
            <button aria-label="Open menu" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(true)}
              className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-md ring-1 ring-black/5 transition duration-300 hover:rotate-[-6deg] hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <span className="space-y-1"><i className="block h-0.5 w-4 bg-current" /><i className="block h-0.5 w-4 bg-current" /><i className="block h-0.5 w-4 bg-current" /></span>
            </button>
            <Logo />
          </div>
          <nav aria-label="Main navigation" className="hidden rounded-full bg-white/85 px-2 py-1.5 shadow-[0_4px_20px_rgba(11,27,51,.05)] ring-1 ring-ink/8 lg:flex">
            {pillNav.map((n) => (
              <Link key={n.label} href={n.href} aria-current={pathname === n.href || pathname.startsWith(`${n.href}/`) ? "page" : undefined} className="rounded-full px-4 py-1.5 text-xs font-medium text-ink transition hover:bg-brand-soft hover:text-brand aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand">{n.label}</Link>
            ))}
          </nav>
          <Link href="/contact-us" className="button-primary shrink-0 !px-4 !text-xs sm:!px-5 sm:!text-sm">
            Contact Us
          </Link>
        </div>
      </header>

      <div className={`fixed inset-0 z-[60] transition ${open ? "visible" : "invisible"}`}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-ink/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
        <aside ref={menu} id="site-menu" role="dialog" aria-modal={open || undefined} aria-label="Site navigation" inert={!open} className={`absolute left-0 top-0 h-full w-full max-w-sm overflow-y-auto bg-white p-8 shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="mb-10 flex items-center justify-between">
            <Logo />
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-mist text-xl hover:bg-brand hover:text-white">×</button>
          </div>
          <ul className="space-y-1">
            {nav.map((n) => (
              <li key={n.label}>
                <Link href={n.href} aria-current={pathname === n.href ? "page" : undefined} onClick={() => setOpen(false)} className="group flex items-center justify-between border-b border-black/5 py-4 text-xl font-medium hover:text-brand aria-[current=page]:text-brand">
                  <span className="inline-block origin-left transition-transform duration-300 ease-out group-hover:translate-x-2 group-hover:scale-110">{n.label}</span><span className="grid h-9 w-9 place-items-center rounded-full text-brand transition duration-300 group-hover:bg-brand group-hover:text-white"><span className="inline-block -rotate-45 transition-transform duration-300 ease-out group-hover:rotate-0">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
