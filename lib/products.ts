// NOTE: Product names are placeholders and not final. Change `name` / `short` here and
// every page (listing, detail, nav, footer) updates automatically. `slug` drives the URL.
export type Product = {
  slug: string;
  name: string;
  short: string;
  category: string;
  tagline: string;
  intro: string;
  img: string;
  gallery: { src: string; alt: string }[];
  features: { title: string; text: string }[];
  steps: { title: string; text: string }[];
  benefits: string[];
  audience: string[];
};

export const products: Product[] = [
  {
    slug: "sales-crm",
    name: "Sales CRM",
    short: "Sales CRM",
    category: "Sales & Customer Engagement",
    tagline: "Turn every lead into a lasting customer relationship",
    intro:
      "One simple place for your sales team to see every lead, deal and customer, so they can spend less time on paperwork and more time talking to people.",
    img: "/img/1.png",
    gallery: [
      { src: "/img/products/crm-analytics.jpg", alt: "Sales analytics dashboard" },
      { src: "/img/products/crm-deals.jpg", alt: "Closing a deal" },
      { src: "/img/products/crm-customers.jpg", alt: "Customer interaction" },
      { src: "/img/products/crm-team.jpg", alt: "Sales team celebrating" },
    ],
    features: [
      { title: "Lead & contact management", text: "Capture leads from every channel, de-duplicate them and keep a complete history of each conversation." },
      { title: "Visual sales pipeline", text: "Drag-and-drop deal stages, weighted forecasts and clear next steps for every opportunity." },
      { title: "Activity & task automation", text: "Automatic follow-up reminders, email logging and workflow rules that remove repetitive work." },
      { title: "Quotes & proposals", text: "Build, send and track quotations from within the deal – with approval flows where you need them." },
      { title: "Dashboards & forecasting", text: "Real-time reports on pipeline health, team performance and revenue forecast." },
      { title: "Integrations", text: "Connects with email, calendar, telephony and your ERP so customer data stays in sync." },
    ],
    steps: [
      { title: "Capture", text: "Leads flow in from web forms, email, events and campaigns." },
      { title: "Qualify", text: "Score and assign leads to the right owner automatically." },
      { title: "Convert", text: "Move deals through the pipeline with quotes and follow-ups." },
      { title: "Grow", text: "Track renewals and upsell opportunities after the sale." },
    ],
    benefits: ["Single source of truth for customer data", "Faster lead response and higher conversion", "Accurate, data-driven sales forecasts", "Less manual data entry for reps"],
    audience: ["Sales teams & managers", "Business development", "Account management", "Founders & leadership"],
  },
  {
    slug: "recruitment-hr",
    name: "Velo",
    short: "Velo",
    category: "Talent Acquisition & HR",
    tagline: "Automate hiring from job post to day one",
    intro:
      "Everything about hiring in one place. From posting the job to a new joiner's first day, we take care of the routine work so your team can focus on the right people.",
    img: "/img/2.png",
    gallery: [
      { src: "/img/products/hr-team.jpg", alt: "Team collaborating" },
      { src: "/img/products/hr-workshop.jpg", alt: "Hiring workshop" },
      { src: "/img/products/hr-candidate.jpg", alt: "Candidate experience" },
      { src: "/img/products/hr-onboarding.jpg", alt: "Onboarding session" },
    ],
    features: [
      { title: "Job posting & sourcing", text: "Publish openings to multiple job boards and your careers page, and build a searchable talent pool." },
      { title: "Resume parsing & screening", text: "Automatically parse CVs, rank candidates against requirements and shortlist faster." },
      { title: "Interview scheduling", text: "Calendar-synced scheduling, panel coordination and automated reminders for candidates." },
      { title: "Structured evaluation", text: "Scorecards and feedback collection so hiring decisions are consistent and fair." },
      { title: "Offers & onboarding", text: "Generate offer letters, collect documents and trigger onboarding tasks automatically." },
      { title: "Hiring analytics", text: "Track time-to-hire, source effectiveness and pipeline conversion in real time." },
    ],
    steps: [
      { title: "Requisition", text: "Raise and approve open positions with defined workflows." },
      { title: "Source & screen", text: "Attract, parse and shortlist the best-fit candidates." },
      { title: "Interview & select", text: "Schedule rounds, capture feedback and decide together." },
      { title: "Offer & onboard", text: "Roll out offers and welcome new hires seamlessly." },
    ],
    benefits: ["Shorter time-to-hire", "Better candidate experience", "Less manual coordination for recruiters", "Data-backed hiring decisions"],
    audience: ["Talent acquisition teams", "HR leaders", "Hiring managers", "Staffing & recruitment agencies"],
  },
  {
    slug: "itsm",
    name: "ITSM",
    short: "ITSM",
    category: "IT Service Management",
    tagline: "Resolve issues faster with a ticketing system your teams will love",
    intro:
      "A friendly help desk for your IT team. Log requests, track issues and get them resolved on time, with a self-service portal so people can help themselves.",
    img: "/img/3.png",
    gallery: [
      { src: "/img/products/itsm-tickets.jpg", alt: "Ticket queue on a laptop" },
      { src: "/img/products/itsm-agent.jpg", alt: "Support agent at work" },
      { src: "/img/products/itsm-portal.jpg", alt: "Self-service portal" },
      { src: "/img/products/itsm-ops.jpg", alt: "IT operations floor" },
    ],
    features: [
      { title: "Incident & request management", text: "Capture tickets from email, portal and chat, then route them to the right team automatically." },
      { title: "SLA & escalation rules", text: "Define response and resolution targets with automatic escalation before breaches happen." },
      { title: "Problem & change management", text: "Find root causes and manage changes with approvals, risk checks and audit trails." },
      { title: "Self-service portal & knowledge base", text: "Let users raise requests and find answers themselves, reducing ticket volume." },
      { title: "Workflow automation", text: "Build no-code workflows for approvals, assignments and notifications." },
      { title: "Boards, reports & dashboards", text: "Agile-style boards plus live reports on workload, SLA performance and trends." },
    ],
    steps: [
      { title: "Raise", text: "Users log issues via portal, email or chat." },
      { title: "Triage", text: "Tickets are categorised, prioritised and assigned." },
      { title: "Resolve", text: "Agents collaborate, track SLAs and fix faster." },
      { title: "Improve", text: "Analyse trends and fix root causes to prevent repeats." },
    ],
    benefits: ["Faster resolution and fewer breaches", "Full visibility of IT workload", "Lower ticket volume through self-service", "Audit-ready change and incident history"],
    audience: ["IT support & helpdesk", "Operations teams", "Engineering & DevOps", "Shared-services / internal service desks"],
  },
];

export const productNav = products.map((p) => ({ label: p.short, href: `/products/${p.slug}` }));
