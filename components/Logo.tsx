import Link from "next/link";
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="Ccentrik home" className={`brand-logo inline-flex shrink-0 items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/ccentrik-logo-hires.png" alt="Ccentrik" width={1706} height={922} className="h-12 w-auto object-contain sm:h-14" />
    </Link>
  );
}
