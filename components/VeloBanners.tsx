import Image from "next/image";
import Link from "next/link";
import VeloLogo from "./VeloLogo";
import "@/app/velo-banners.css";

export default function VeloBanners() {
  return <div className="velo-campaign">
    <div className="velo-campaign-heading">
      <h2 className="section-title"><VeloLogo /></h2>
      <p>From finding your next hire to their first day.</p>
    </div>
    <div className="velo-campaign-grid">
      <article className="velo-campaign-card">
        <div className="velo-campaign-copy">
          <p className="velo-campaign-label">Talent acquisition</p>
          <h3>Make more time<br />for the right people.</h3>
          <p>Open roles, candidate screening and interviews. Bring your hiring together in one place.</p>
          <Link className="button-primary" href="/products/recruitment-hr">Explore Velo <span aria-hidden="true">↗</span></Link>
        </div>
        <Image className="velo-campaign-art" src="/img/products/velo-hiring-banner.webp" width={1536} height={1024} sizes="(max-width: 700px) 100vw, 50vw" alt="3D illustration of a recruiter at her laptop reviewing candidate profiles." />
      </article>
      <article className="velo-campaign-card velo-campaign-onboarding">
        <div className="velo-campaign-copy">
          <p className="velo-campaign-label">Offers & onboarding</p>
          <h3>A good start.<br />Before day one.</h3>
          <p>Keep offers, documents and onboarding tasks together. Give every new joiner a warm welcome.</p>
          <Link className="button-secondary" href="/contact-us">Request a demo <span aria-hidden="true">↗</span></Link>
        </div>
        <Image className="velo-campaign-art" src="/img/products/velo-onboarding-banner.webp" width={1536} height={1024} sizes="(max-width: 700px) 100vw, 50vw" alt="3D illustration of an HR colleague welcoming a new employee with an onboarding folder and welcome kit." />
      </article>
    </div>
  </div>;
}
