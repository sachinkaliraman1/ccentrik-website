import Image from "next/image";
import Link from "next/link";
import "@/app/products-banner.css";

export default function ProductsHero() {
  return <section className="products-banner" aria-labelledby="products-banner-title">
    <div className="site-container products-banner-grid">
      <div className="products-banner-copy">
        <p className="products-banner-label">Our products</p>
        <h1 id="products-banner-title">Better tools.<br />For everyday work.</h1>
        <p className="products-banner-description">Bring customer conversations, hiring and service requests into a clearer flow. Discover Sales CRM, Velo and ITSM.</p>
        <div className="products-banner-actions">
          <a href="#product-range" className="button-primary">Explore our products</a>
          <Link href="/contact-us" className="products-banner-text-link">Request a demo</Link>
        </div>
      </div>
      <div className="products-banner-visual">
        <Image src="/img/home-ai-banner.webp" alt="An architectural corridor of blue and violet glass, opening into a new perspective." width={1600} height={900} sizes="(max-width: 900px) 100vw, 60vw" priority />
      </div>
    </div>
  </section>;
}
