import Link from "next/link";
import Img from "./Img";
import "@/app/company-overview.css";

const items = [
  {
    title: "Built around your business",
    text: "We bring SAP expertise and business understanding together, working alongside your team from the first conversation to everyday operations.",
    label: "Get to know Ccentrik",
    href: "/about-us",
    icon: <><circle cx="16" cy="16" r="12" /><path d="M4 16h24M16 4c4 4 6 8 6 12s-2 8-6 12c-4-4-6-8-6-12s2-8 6-12Z" /></>,
  },
  {
    title: "Expertise that connects",
    text: "Implement SAP, connect your applications and support the systems your people rely on. Find the right expertise for your next step.",
    label: "Explore our services",
    href: "/our-services",
    icon: <><rect x="3" y="11" width="8" height="10" rx="2" /><rect x="21" y="11" width="8" height="10" rx="2" /><path d="M11 16h10M7 11V7h18v4M7 21v4h18v-4" /></>,
  },
  {
    title: "People behind the progress",
    text: "Consultants, developers and problem-solvers with different strengths and a shared commitment to making technology useful.",
    label: "Meet our team",
    href: "/our-team",
    icon: <><circle cx="16" cy="10" r="4" /><path d="M8 28v-3a8 8 0 0 1 16 0v3M5 7a4 4 0 0 0 0 8M27 7a4 4 0 0 1 0 8M3 25v-3a6 6 0 0 1 4-5M29 25v-3a6 6 0 0 0-4-5" /></>,
  },
  {
    title: "Room for your next move",
    text: "Build your expertise through real business challenges, learn from colleagues and see the difference your work makes.",
    label: "Find your place here",
    href: "/careers",
    icon: <><path d="M8 27V12h16v15M5 27h22M12 12V7h8v5M16 3v4M12 18h8M12 22h8" /></>,
  },
];

export default function CompanyOverview() {
  return <section className="company-overview" aria-labelledby="company-overview-title">
    <div className="site-container">
      <h2 className="hero-title" id="company-overview-title">Technology expertise.<br className="company-overview-break" /> A shared commitment.</h2>
      <div className="company-overview-grid">
        {items.map((item, i) => <article className="company-overview-item" key={item.href}>
          <Img className="company-overview-photo" src={[
            "/img/pages/architecture.webp", "/img/premium/cloud-infrastructure.webp", "/img/premium/people-collaboration.webp", "/img/premium/ai-human.webp"
          ][i]} alt={["Contemporary enterprise architecture", "Connected enterprise infrastructure", "Illustrative collaboration between consultants", "Technology consultant exploring new ideas"][i]} />
          <h3>{item.title}</h3>
          <p>{item.text}</p>
          <Link href={item.href}>{item.label}</Link>
        </article>)}
      </div>
    </div>
  </section>;
}
