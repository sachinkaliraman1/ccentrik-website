import Link from "next/link";
import Img from "./Img";

export default function ImageBanner({ image, alt, title, text, href, label }: { image: string; alt: string; title: string; text: string; href?: string; label?: string }) {
  return <section className="image-banner" aria-label={title}>
    <Img src={image} alt={alt} className="image-banner-photo" />
    <div className="image-banner-shade" aria-hidden="true" />
    <div className="site-container image-banner-content"><h2 className="hero-title">{title}</h2><p>{text}</p>{href && <Link href={href} className="image-banner-link">{label || "Explore more"}<span aria-hidden="true">↗</span></Link>}</div>
  </section>;
}
