"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { products, type Product } from "@/lib/products";
import { PRODUCT_PIN_QUERY, PRODUCT_TOP, clamp01, productLayout, productFrame } from "@/lib/productMotion";
import ProductPreview from "./ProductPreview";
import VeloLogo from "./VeloLogo";

function ProductCard({ product: p }: { product: Product }) {
  return <article className={`showcase-card showcase-${p.slug}`} aria-label={p.name}>
    <div className="showcase-card-copy">
      <p className="showcase-category">{p.category}</p>
      <h3>{p.slug === "recruitment-hr" ? <VeloLogo /> : p.name}</h3>
      <p className="showcase-promise">{p.tagline}</p>
      <p className="showcase-description">{p.intro}</p>
      <div className="product-story-actions"><Link className="button-primary" href={`/products/${p.slug}`}>Explore {p.short}<span aria-hidden="true">↗</span></Link><Link className="product-text-link" href="/contact-us">Book a demo</Link></div>
    </div>
    <ProductPreview product={p} />
    <ul className="showcase-capabilities">{p.features.slice(0, 3).map(f => <li key={f.title}>{f.title}</li>)}</ul>
  </article>;
}

export default function Products() {
  const [pinned, setPinned] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const docks = useRef<(HTMLAnchorElement | null)[]>([]);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(PRODUCT_PIN_QUERY);
    const change = () => setPinned(mq.matches);
    change(); mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    if (!pinned || !track.current || !stage.current || !area.current) return;
    const tr = track.current, st = stage.current, ar = area.current;
    const els = cards.current.filter((el): el is HTMLDivElement => !!el);
    let layout: ReturnType<typeof productLayout>, raf = 0, shown = 0, last = 0, disposed = false;
    const frame = (now: number) => {
      if (!layout) return;
      const real = -tr.getBoundingClientRect().top;
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      shown += (real - shown) * (1 - Math.exp(-dt / 95));
      if (Math.abs(real - shown) < .25) shown = real;
      els.forEach((el, i) => {
        const f = productFrame(layout, shown, i);
        el.style.transform = `translate3d(${f.x}px, ${f.y}px, 0) scale(${f.scale})`;
        el.style.zIndex = String(f.move > 0 && f.move < 1 ? 10 : i + 1);
        el.style.visibility = f.arrive > 0 && f.move < 1 ? "visible" : "hidden";
        el.style.opacity = String(f.opacity);
        const inner = el.firstElementChild as HTMLElement;
        inner.style.transform = `perspective(1600px) rotateX(${f.tiltX}deg) rotateY(${f.tiltY}deg)`;
        el.inert = f.arrive < .5 || f.move > .8;
        el.setAttribute("aria-hidden", String(el.inert));
        const dock = docks.current[i];
        if (dock) {
          dock.style.opacity = String(f.dockOpacity);
          dock.style.visibility = f.dockOpacity > 0 ? "visible" : "hidden";
          dock.inert = f.dockOpacity < .8;
        }
      });
      if (progress.current) progress.current.style.transform = `scaleX(${clamp01(shown / layout.story)})`;
      st.style.height = `${layout.height - Math.min(Math.max(real - layout.story, 0), layout.height - layout.endHeight)}px`;
      if (shown !== real) raf = requestAnimationFrame(frame); else { raf = 0; last = 0; }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const measure = () => {
      if (disposed) return;
      els.forEach(el => { el.style.height = "auto"; });
      const height = Math.max(...els.map(el => el.offsetHeight));
      els.forEach(el => { el.style.height = `${height}px`; });
      layout = productLayout(ar.clientWidth, window.innerHeight, height, els.length);
      ar.style.setProperty("--dock-height", `${layout.shelfHeight}px`);
      tr.style.height = `${layout.story + layout.height}px`;
      shown = -tr.getBoundingClientRect().top;
      schedule();
    };
    measure(); document.fonts.ready.then(measure);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    return () => { disposed = true; cancelAnimationFrame(raf); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", measure); };
  }, [pinned]);

  return <section id="products" className="product-collection" aria-labelledby="products-heading">
    <div className="site-container showcase-heading"><p className="section-eyebrow">Our products</p><div><h2 id="products-heading" className="section-title">Good teams deserve<br />better tools.</h2><p>More time with customers. The right people hired.<br />One less issue waiting to be solved.</p></div></div>
    {pinned ? <div ref={track} className="product-flight-track" key="flight">
      <div ref={stage} className="product-flight-stage">
        <div className="site-container"><div ref={area} className="product-flight-area">
          <div className="product-dock-shelf" style={{ top: PRODUCT_TOP }} aria-label="Explore our products">{products.map((p, i) => <Link ref={el => { docks.current[i] = el; }} key={p.slug} href={`/products/${p.slug}`} className={`product-dock dock-${p.slug}`} style={{ visibility: "hidden" }}><span>{p.category}</span><strong>{p.short}</strong><span className="product-dock-link">Explore product <span aria-hidden="true">↗</span></span></Link>)}</div>
          {products.map((p, i) => <div key={p.slug} ref={el => { cards.current[i] = el; }} className="product-flight-card" style={{ visibility: "hidden" }}><div className="product-flight-inner"><ProductCard product={p} /></div></div>)}
        </div></div>
        <div className="product-flight-guide"><span>Keep scrolling. Meet your next tool.</span><div><div ref={progress} /></div><span aria-hidden="true">↓</span></div>
      </div>
    </div> : <div key="list" className="site-container product-card-list">{products.map(p => <ProductCard key={p.slug} product={p} />)}</div>}
  </section>;
}