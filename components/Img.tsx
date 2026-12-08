/* eslint-disable @next/next/no-img-element */
export default function Img({ src, alt = "", className = "", eager = false }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} className={`zoom h-full w-full object-cover ${className}`} />;
}
