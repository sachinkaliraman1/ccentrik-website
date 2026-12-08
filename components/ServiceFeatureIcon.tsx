const paths = {
  delivery: "M4 5h9M10 2l3 3-3 3M20 19h-9m3-3-3 3 3 3M4 9v9a1 1 0 0 0 1 1h2M20 15V6a1 1 0 0 0-1-1h-2",
  industry: "M3 21V10l6 3V7l6 3V3h4l2 18H3Zm4-4h1m4 0h1m4 0h1",
  phases: "M4 4h6v6H4zM14 14h6v6h-6zM14 7h3a3 3 0 0 1 3 3v1M17 4l-3 3 3 3M10 17H7a3 3 0 0 1-3-3v-1",
  integration: "M8 3H3v5h5V3Zm13 0h-5v5h5V3ZM8 16H3v5h5v-5Zm13 0h-5v5h5v-5ZM8 5.5h8M5.5 8v8M18.5 8v8M8 18.5h8",
  people: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  support: "M3 14v-3a9 9 0 0 1 18 0v6a4 4 0 0 1-4 4h-3M3 11h3v7H3v-7Zm15 0h3v7h-3v-7ZM10 19h4v3h-4v-3Z",
  cloud: "M7 18H6a4 4 0 0 1-.7-7.94A7 7 0 0 1 19 9a4.5 4.5 0 0 1-1 8.89M12 21V12m-4 4 4-4 4 4",
  shield: "M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7l-9-4Zm-4 9 3 3 5-6",
  layers: "m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5",
  document: "M14 2H5v20h14V7l-5-5Zm0 0v5h5M8 12h8M8 16h6",
  settings: "M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M10 15v6",
  rocket: "M14 5c3-3 7-2 7-2s1 4-2 7l-7 7-5-5 7-7Zm-7 7H3l4-6h6M12 17v4l6-4v-6M4 16l-1 5 5-1M17 7h.01",
  learning: "m2 8 10-5 10 5-10 5L2 8Zm4 2v7c4 3 8 3 12 0v-7M22 8v8",
  refresh: "M20 7a9 9 0 0 0-15-2L2 8m0-6v6h6M4 17a9 9 0 0 0 15 2l3-3m0 6v-6h-6",
  growth: "M4 20h16M6 16v-4M12 16V8M18 16V4",
  database: "M20 6c0 2.2-16 2.2-16 0s16-2.2 16 0ZM4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  code: "m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18",
  check: "M9 3H5v18h14V3h-4M9 2h6v4H9V2Zm-1 12 3 3 5-6",
  app: "M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z",
  cart: "M2 3h3l3 12h11l3-9H6M10 20h.01M18 20h.01M10 19a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  target: "M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-5 0h5v5",
  marketing: "m3 10 16-6v16L3 14v-4Zm0 0H1v4h2m3 1 2 6h4l-2-5M22 9v6",
  payroll: "M3 5h18v14H3V5Zm0 4h18M7 14h3m7-1v3m-2-1h4",
  ai: "M9 3H6v3H3v12h3v3h12v-3h3V6h-3V3H9Zm-1 5h8v8H8V8ZM9 1v2m6-2v2M9 21v2m6-2v2M1 9h2m-2 6h2m18-6h2m-2 6h2",
  monitor: "M3 3h18v14H3V3Zm5 18h8m-4-4v4M6 11h3l2-4 3 7 2-3h2",
};

type IconName = keyof typeof paths;

// Follow each service's feature order, including the points used by getDetail.
const serviceIcons: Record<string, IconName[]> = {
  implementation: ["delivery", "industry", "phases", "integration", "people", "support"],
  "rise-with-sap": ["phases", "cloud", "shield", "layers", "settings", "document"],
  "grow-with-sap": ["settings", "rocket", "learning", "refresh", "growth", "layers"],
  "s4-hana-implementation": ["rocket", "refresh", "database", "code", "check", "app"],
  "sap-customer-experience": ["cart", "growth", "support", "marketing", "database", "app"],
  "sap-success-factor": ["payroll", "people", "target", "learning", "growth", "app"],
  "sap-business-technology-platform": ["code", "integration", "growth", "ai", "phases", "shield"],
  "sap-pi-po": ["code", "integration", "monitor", "cloud", "settings", "support"],
  "upgrades-and-migration": ["refresh", "layers", "code", "cloud"],
  ams: ["people", "support", "monitor", "check"],
  "tm-staff-augmentation": ["people", "code", "document", "payroll"],
  "system-integrations": ["layers", "code", "integration", "app"],
  "business-digital-transformation": ["growth", "ai", "phases", "target"],
};

export default function ServiceFeatureIcon({ service, index }: { service: string; index: number }) {
  const name = serviceIcons[service]?.[index] ?? "check";

  return (
    <span aria-hidden="true" className="mx-auto grid h-10 w-10 place-items-center rounded-md bg-brand-soft text-brand">
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
        <path d={paths[name]} />
      </svg>
    </span>
  );
}
