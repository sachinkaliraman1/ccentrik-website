import { services } from "@/lib/content";

export type Detail = {
  id: string; title: string; img: string; heading: string; intro: string;
  features: [string, string][]; benefits: string[]; offerings: string[]; why: string[];
};
export type NavItem = { id: string; label: string; children?: { id: string; label: string }[] };

const img = {
  a: "/img/hm-accelerate-enterprise-adoption-generative-ai.jpg", b: "/img/hm-ai-business-value-radar-2025.webp",
  c: "/img/hm-sap-sapphire-2026.webp", d: "/img/hm-crafting-intelligent-experiences-topaz.webp",
  e: "/img/hm-crafting-intelligent-experiences-cobalt.avif", f: "/img/hm-energy-as-a-service.avif",
};

const commonWhy = ["Certified SAP consultants with cross-industry experience", "Industry-specific accelerators for faster ROI", "Flexible delivery models tailored to business size", "Proven track record aligning technology with enterprise strategy"];

const subs: Detail[] = [
  { id: "rise-with-sap", title: "Rise With SAP", img: img.a, heading: "Move to the Intelligent Enterprise with RISE with SAP",
    intro: "RISE with SAP bundles S/4HANA Cloud, business process intelligence, BTP and managed services into one subscription. Ccentrik guides you through public and private cloud adoption.",
    features: [["Business Transformation", "Redesign processes with SAP Signavio and best-practice content."], ["Technical Migration", "Move workloads to S/4HANA Cloud with minimal downtime."], ["Managed Cloud", "SAP-managed infrastructure, security and operations."], ["BTP Included", "Extend and integrate with SAP Business Technology Platform."], ["Clean Core", "Keep the core standard and extend on the side."], ["Single Contract", "One subscription, one accountable partner."]],
    benefits: ["Lower total cost of ownership", "Faster cloud adoption", "Predictable subscription pricing", "Built-in innovation and AI", "Reduced infrastructure burden", "Clear path to clean core"],
    offerings: ["RISE public and private cloud implementation", "Fit-to-standard workshops", "Data migration and cutover", "Integration with existing landscape", "Hypercare and AMS"], why: commonWhy },
  { id: "grow-with-sap", title: "Grow With SAP", img: img.b, heading: "Grow Faster with SAP Cloud ERP Public Edition",
    intro: "GROW with SAP gives growing businesses a fast, predefined path to SAP S/4HANA Cloud Public Edition with best practices, adoption tools and community support.",
    features: [["Pre-configured Processes", "Industry best practices ready from day one."], ["Rapid Deployment", "Go live in weeks rather than months."], ["Guided Adoption", "Learning journeys and enablement for your team."], ["Continuous Innovation", "Regular quarterly releases included."], ["Scalable Platform", "Add users, entities and countries as you grow."], ["Standardized Core", "Simple upgrades with no disruption."]],
    benefits: ["Fast time-to-value", "Lower implementation cost", "Always up to date", "Easy scaling across entities", "Standardized best practices", "Focus on business, not IT"],
    offerings: ["GROW with SAP implementation", "Fit-to-standard and scope definition", "Localization and compliance", "Side-by-side extensions on BTP", "Ongoing support and enhancements"], why: commonWhy },
  { id: "s4-hana-implementation", title: "S/4 HANA Implementation", img: img.c, heading: "Greenfield and Brownfield S/4HANA Implementations",
    intro: "Transform your core ERP with SAP S/4HANA. Whether you start fresh or convert an existing system, we deliver a predictable, low-risk journey.",
    features: [["Greenfield", "Fresh implementation designed around best practice."], ["Brownfield", "System conversion preserving your history and customizations."], ["Selective Data Transition", "Move only the data and processes you need."], ["Custom Code Remediation", "Simplify and adapt custom code for S/4HANA."], ["Testing & Cutover", "Structured testing and rehearsed go-live."], ["Fiori Experience", "Modern role-based user interface."]],
    benefits: ["Real-time analytics", "Simplified data model", "Faster period-end closing", "Lower run costs", "Future-ready platform", "Better user experience"],
    offerings: ["S/4HANA readiness assessment", "Greenfield implementation", "Brownfield conversion", "Data migration", "Post go-live optimization and AMS"], why: commonWhy },
  { id: "sap-customer-experience", title: "SAP Customer Experience", img: img.d, heading: "Deliver Connected Customer Experiences with SAP CX",
    intro: "Unify commerce, sales, service and marketing on SAP Customer Experience to engage customers consistently across every channel.",
    features: [["Commerce Cloud", "Online and offline sales on one platform."], ["Sales Cloud", "Pipeline visibility and guided selling."], ["Service Cloud", "Faster resolution and happier customers."], ["Marketing & Loyalty", "Personalized campaigns and retention."], ["Customer Data", "A single, consented view of every customer."], ["Fiori for Service", "Simple apps for service teams."]],
    benefits: ["Omnichannel consistency", "Higher customer retention", "Personalized marketing", "Faster service resolution", "Unified customer data", "Higher conversion rates"],
    offerings: ["SAP CX implementation", "Commerce Cloud storefronts", "Integration with S/4HANA", "Value harvesting", "Support and enhancements"], why: commonWhy },
  { id: "sap-success-factor", title: "SAP Success Factor", img: img.e, heading: "Empower Your Workforce with SAP SuccessFactors",
    intro: "Transform HR into a strategic powerhouse with SAP SuccessFactors — a cloud-based Human Experience Management (HXM) suite that aligns people, processes, and performance for the future of work.",
    features: [["Core HR & Payroll", "Centralized employee data and automated payroll processing."], ["Talent Management", "Recruitment, onboarding, and succession planning in one platform."], ["Performance & Goals", "Continuous feedback, aligned objectives, and employee growth tracking."], ["Learning & Development", "Personalized training journeys to upskill workforce."], ["Analytics & Workforce Planning", "Real-time insights to make data-driven HR decisions."], ["Employee Experience", "Self-service tools and mobile-first design to boost engagement."]],
    benefits: ["Simplified HR operations with cloud-first agility", "Improved employee satisfaction and retention", "Faster hiring cycles with AI-driven recruitment tools", "Stronger alignment between business goals and employee performance", "Scalable HR model for global and growing enterprises", "Actionable insights to support strategic workforce planning"],
    offerings: ["End-to-end SuccessFactors implementation", "Module-wise adoption (Recruiting, LMS, Payroll, etc.)", "Integration with SAP S/4HANA and third-party HR tools", "Change management & user training programs", "Ongoing AMS support and enhancements"],
    why: ["Deep expertise in SuccessFactors HXM suite", "Strong focus on delivering personalized employee experiences", "Industry-specific accelerators for faster ROI", "Flexible deployment models tailored to business size", "Proven track record in aligning HR transformation with enterprise strategy"] },
  { id: "sap-business-technology-platform", title: "SAP Business Technology Platform", img: img.f, heading: "Build, Integrate and Innovate on SAP BTP",
    intro: "SAP BTP brings together application development, integration, analytics and AI/ML so you can extend SAP and keep your core clean.",
    features: [["Application Development", "Build apps with ABAP on BTP, CAP and Fiori."], ["Integration Suite", "Connect SAP and non-SAP systems with APIs."], ["SAP Analytics Cloud", "Planning and analytics in one place."], ["AI & ML", "Embed intelligence into business processes."], ["Process Automation", "Workflows and RPA to remove manual work."], ["Security & Governance", "Enterprise-grade controls built in."]],
    benefits: ["Faster innovation cycles", "Clean core strategy", "Unified data and analytics", "Lower integration cost", "Scalable cloud runtime", "AI-ready landscape"],
    offerings: ["BTP architecture and onboarding", "Side-by-side extension development", "Integration Suite implementation", "SAP Analytics Cloud dashboards", "AI/ML use-case enablement"], why: commonWhy },
  { id: "sap-pi-po", title: "SAP PI/PO", img: img.a, heading: "Reliable Integration with SAP PI/PO",
    intro: "Keep mission-critical interfaces running on SAP PI/PO today, and plan a smooth path to SAP Integration Suite when you are ready.",
    features: [["Interface Development", "Design and build robust PI/PO interfaces."], ["B2B & EDI", "Partner connectivity with standard formats."], ["Monitoring", "Proactive alerting and error handling."], ["Migration to Integration Suite", "Assess and migrate interfaces to the cloud."], ["Performance Tuning", "Higher throughput and stability."], ["Support", "L1-L3 support for your integration layer."]],
    benefits: ["Stable, proven integrations", "Lower interface failure rate", "Clear migration roadmap", "Reduced manual intervention", "Better visibility", "Lower maintenance cost"],
    offerings: ["PI/PO interface development", "Interface migration to Integration Suite", "Monitoring and support", "Performance optimization", "Documentation and knowledge transfer"], why: commonWhy },
];

const childIds: Record<string, string[]> = {
  implementation: ["rise-with-sap", "grow-with-sap", "s4-hana-implementation", "sap-customer-experience", "sap-success-factor", "sap-business-technology-platform"],
  "system-integrations": ["sap-pi-po"],
};

const byId = Object.fromEntries(subs.map((s) => [s.id, s]));

export const nav: NavItem[] = services.map((s) => ({
  id: s.slug, label: s.title,
  children: childIds[s.slug]?.map((id) => ({ id, label: byId[id].title })),
}));

export function getDetail(id: string): Detail {
  if (byId[id]) return byId[id];
  const s = services.find((x) => x.slug === id) ?? services[0];
  const f = s as typeof s & { features?: [string, string][]; benefits?: string[]; offerings?: string[]; why?: string[] };
  return {
    id: s.slug, title: s.title, img: s.img, heading: s.tagline, intro: s.intro,
    features: f.features ?? s.points.map((p, i) => [p, ["Assess the current setup and agree the approach around your business priorities.", "Plan the work with clear ownership, dependencies and acceptance criteria.", "Deliver with testing, documentation and regular reviews with your team.", "Support adoption and agree the improvements to make next."][i]] as [string, string]),
    benefits: f.benefits ?? s.points,
    offerings: f.offerings ?? s.points,
    why: f.why ?? commonWhy,
  };
}
