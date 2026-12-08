import Link from "next/link";
import Logo from "./Logo";
import { footerCols } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="border-t border-black/5 bg-white/70 backdrop-blur">
      <div className="site-container grid gap-8 py-14 sm:grid-cols-2 lg:grid-cols-5">
        {footerCols.map((c) => (
          <div key={c.title}>
            <h4 className="mb-4 text-sm font-medium">{c.title}</h4>
            <ul className="space-y-2">
              {c.links.map((l) => <li key={l.t}><Link href={l.h} className="text-sm leading-6 text-copy hover:text-brand">{l.t}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-black/5">
        <div className="site-container flex flex-wrap items-center justify-between gap-6 py-6 text-xs text-copy">
          <Logo />
          <div className="flex gap-4 font-medium text-brand">
            <a href="https://www.linkedin.com/company/ccentrikinfotech/" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://www.youtube.com/@Ccentrik-infotech" target="_blank" rel="noreferrer">YouTube</a>
            <a href="https://www.instagram.com/ccentrikinfotech/" target="_blank" rel="noreferrer">Instagram</a>
          </div>
          <span>Copyright © {new Date().getFullYear()} Ccentrik Infotech Pvt. Ltd.</span>
        </div>
      </div>
    </footer>
  );
}
