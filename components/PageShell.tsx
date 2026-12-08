import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import Clients from "./Clients";
import Img from "./Img";

export function PageShell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (<><Header /><main className={`site-page ${className}`.trim()}>{children}</main><Clients /><Footer /></>);
}

export function PageHero({ eyebrow, title, text, img, imgAlt, visual, actions, className = "" }: { eyebrow?: string; title: string; text?: string; img?: string; imgAlt?: string; visual?: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <section className={`site-page-hero ${className}`}>
      <div className={`site-container site-page-hero-grid ${img || visual ? "has-visual" : ""}`}>
        <div className="site-page-hero-copy hero-enter">
          {eyebrow && <p className="page-hero-label">{eyebrow}</p>}
          <h1 className="hero-title hero-headline">{title}</h1>
          {text && <p className="site-page-lead">{text}</p>}
          {actions && <div className="product-story-actions">{actions}</div>}
        </div>
        {visual ? <div className="site-page-visual hero-enter hero-enter-2">{visual}</div> : img ? <div className="site-page-image hero-enter hero-enter-2"><Img src={img} alt={imgAlt || `Illustrative image for ${eyebrow || title}`} eager /></div> : null}
      </div>
      <div className="site-container page-hero-end" aria-hidden="true"><span /><span>Ideas. Action. Outcome.</span><span>↓</span></div>
    </section>
  );
}

export function Section({ title, sub, children, tint = false }: { title?: string; sub?: string; children: React.ReactNode; tint?: boolean }) {
  return (
    <section className={`site-section ${tint ? "site-section-tint" : ""}`}>
      <div className="site-container">
        {title && <div className="site-section-heading" data-page-reveal><h2 className="section-title">{title}</h2>{sub && <p>{sub}</p>}</div>}
        {children}
      </div>
    </section>
  );
}

export function CTA({ title = "Let's build your next move.", text = "Tell us what your team needs. We'll help you find the right way forward.", image = "/img/premium/connected-progress.webp" }: { title?: string; text?: string; image?: string }) {
  return (
    <section className="site-cta photo-cta">
      <Img src={image} alt="" className="photo-cta-image" />
      <div className="site-container site-cta-content" data-page-reveal><div><p className="section-eyebrow">Together with Ccentrik</p><h2 className="section-title">{title}</h2><p>{text}</p></div><Link href="/contact-us" className="button-secondary">Let&apos;s connect <span aria-hidden="true">↗</span></Link></div>
    </section>
  );
}
