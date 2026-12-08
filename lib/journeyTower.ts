// Content + scene layout for the "Ccentrik Tower" journey (components/JourneyTower.tsx).
// Spot positions are fractions of the panorama image as you see it in an image viewer:
//   s = across (0 = left edge → 1 = right edge), t = down (0 = top → 1 = bottom).
// A year with `pano: null` has no 360 scene yet: it shows its act's hall, softened, until one is added
// (put the JPG in public/journey via scripts/prep-journey-assets.mjs and set the path here).

export type ActId = "ideas" | "action" | "outcome";
export type Spot = { s: number; t: number };
export type InfoSpot = Spot & { title: string; text: string };

export type Year = {
  year: number;
  act: ActId;
  title: string;
  text: string;
  pano: string | null;
  view: Spot; // where the camera looks on arrival
  info: InfoSpot[];
  milestone?: string;
  illustration?: boolean;
};

export type Act = {
  id: ActId;
  n: string;
  name: string;
  pano: string;
  view: Spot;
  doors: (Spot & { year: number })[];
  // the floor on the hero tower video, in % of the 16:9 frame (its last frame)
  zone: { top: number; height: number };
  side: "left" | "right";
};

export const TITLE = "Ccentrik's Journey: From Ideas to Outcomes";
export const SUBTITLE = "From a coffee-shop conversation in 2020 to intelligent SAP solutions. Step inside our story.";
export const CLOSING = "Every year, one goal: better outcomes for clients.";
export const CTA = { label: "Partner with Ccentrik", href: "/contact-us" };

export const TOWER = { video: "/journey/hero.mp4", poster: "/journey/hero-poster.jpg", left: 35, width: 30 };

export const ACTS: Act[] = [
  {
    id: "ideas", n: "I", name: "Ideas", pano: "/journey/hall-ideas.jpg", view: { s: 0.5, t: 0.5 },
    doors: [{ year: 2020, s: 0.133, t: 0.52 }, { year: 2021, s: 0.857, t: 0.52 }],
    zone: { top: 81, height: 12 }, side: "right",
  },
  {
    id: "action", n: "II", name: "Action", pano: "/journey/hall-action.jpg", view: { s: 0.5, t: 0.5 },
    doors: [{ year: 2022, s: 0.078, t: 0.51 }, { year: 2023, s: 0.404, t: 0.51 }, { year: 2024, s: 0.82, t: 0.51 }],
    zone: { top: 51, height: 25.5 }, side: "left",
  },
  {
    id: "outcome", n: "III", name: "Outcome", pano: "/journey/hall-outcome.jpg", view: { s: 0.68, t: 0.5 },
    doors: [{ year: 2025, s: 0.622, t: 0.43 }, { year: 2026, s: 0.74, t: 0.42 }, { year: 2027, s: 0.903, t: 0.45 }],
    zone: { top: 21, height: 25 }, side: "right",
  },
];

// Intermediate-year scene placement is editorial; confirm dates before publication.
export const YEARS: Year[] = [
  {
    "year": 2020,
    "act": "ideas",
    "title": "It started over coffee",
    "text": "In 2020, a conversation in a coffee shop became the starting point for Ccentrik. Vineet Baweja and Anushree Pethiya discussed building a company together. That year, the idea became a registered business.",
    "milestone": "An idea becomes a company",
    "illustration": true,
    "pano": "/journey/story/2020.webp",
    "view": {
      "s": 0.55,
      "t": 0.5
    },
    "info": [
      {
        "title": "The first conversation",
        "text": "Two founders, a coffee-shop table, and a discussion about starting Ccentrik.",
        "s": 0.59,
        "t": 0.49
      },
      {
        "title": "From discussion to decision",
        "text": "The conversation led to a commitment: build Ccentrik together.",
        "s": 0.54,
        "t": 0.63
      },
      {
        "title": "Registered in 2020",
        "text": "Ccentrik was registered in 2020, turning the idea into a business.",
        "s": 0.48,
        "t": 0.59
      }
    ]
  },
  {
    "year": 2021,
    "act": "ideas",
    "title": "The first team",
    "text": "A small team came together around a shared commitment to client work. New colleagues brought skills, energy and the willingness to build something together.",
    "milestone": "From founders to a delivery team",
    "illustration": true,
    "pano": "/journey/story/2021.webp",
    "view": {
      "s": 0.51,
      "t": 0.5
    },
    "info": [
      {
        "title": "Learning together",
        "text": "The first team shared knowledge and worked closely on client needs.",
        "s": 0.39,
        "t": 0.52
      },
      {
        "title": "More hands, more capability",
        "text": "Each new colleague added skills and strengthened the team.",
        "s": 0.69,
        "t": 0.56
      }
    ]
  },
  {
    "year": 2022,
    "act": "action",
    "title": "There when it mattered",
    "text": "As client relationships grew, the team showed up where the work needed them. Sometimes that meant working late at a client site, taking responsibility and staying with a problem until it was resolved.",
    "milestone": "Client trust earned through commitment",
    "illustration": true,
    "pano": "/journey/story/2022.webp",
    "view": {
      "s": 0.54,
      "t": 0.5
    },
    "info": [
      {
        "title": "At the client site",
        "text": "Working alongside clients helped the team understand the details that mattered.",
        "s": 0.56,
        "t": 0.58
      },
      {
        "title": "Beyond office hours",
        "text": "Late-night effort was part of the early journey: being there when clients needed support.",
        "s": 0.71,
        "t": 0.64
      }
    ]
  },
  {
    "year": 2023,
    "act": "action",
    "title": "More room to grow",
    "text": "The team grew, the workspace expanded, and there was more to learn and deliver together. Mentoring and knowledge sharing helped new colleagues become part of a stronger SAP team.",
    "milestone": "A larger team and a larger workspace",
    "illustration": true,
    "pano": "/journey/story/2023.webp",
    "view": {
      "s": 0.69,
      "t": 0.5
    },
    "info": [
      {
        "title": "Space for more people",
        "text": "A growing workspace made room for a growing team.",
        "s": 0.34,
        "t": 0.53
      },
      {
        "title": "Knowledge that travels",
        "text": "Experienced colleagues shared practical skills with new team members.",
        "s": 0.69,
        "t": 0.45
      }
    ]
  },
  {
    "year": 2024,
    "act": "action",
    "title": "Ownership through delivery",
    "text": "More clients brought greater responsibility. Dedicated SAP expertise, careful coordination and a focus on delivery helped the team honour commitments and deliver on time.",
    "milestone": "More clients. Greater responsibility.",
    "illustration": true,
    "pano": "/journey/story/2024.webp",
    "view": {
      "s": 0.6,
      "t": 0.5
    },
    "info": [
      {
        "title": "A commitment kept",
        "text": "Taking ownership meant following the work through to delivery.",
        "s": 0.65,
        "t": 0.57
      },
      {
        "title": "Ready for go-live",
        "text": "Planning, checks and teamwork supported timely project delivery.",
        "s": 0.62,
        "t": 0.39
      },
      {
        "title": "Deeper SAP expertise",
        "text": "Specialist practices gave clients focused expertise for more demanding work.",
        "s": 0.82,
        "t": 0.57
      }
    ]
  },
  {
    "year": 2025,
    "act": "outcome",
    "title": "Working across borders",
    "text": "Ccentrik expanded its international presence into the United States. New relationships and collaboration across locations brought the team closer to clients in a wider market.",
    "milestone": "India and the United States, working together",
    "illustration": true,
    "pano": "/journey/story/2025.webp",
    "view": {
      "s": 0.56,
      "t": 0.5
    },
    "info": [
      {
        "title": "Closer to clients",
        "text": "A presence in the United States opened a new chapter in the journey.",
        "s": 0.73,
        "t": 0.51
      },
      {
        "title": "One connected team",
        "text": "Colleagues across locations worked together around shared client goals.",
        "s": 0.51,
        "t": 0.43
      }
    ]
  },
  {
    "year": 2026,
    "act": "outcome",
    "title": "Building smarter solutions",
    "text": "In 2026, Ccentrik began building with SAP BTP and CAP, bringing AI integrations into business applications. The focus: smart solutions that make everyday work simpler and more useful.",
    "milestone": "SAP expertise meets cloud applications and AI",
    "illustration": true,
    "pano": "/journey/story/2026.webp",
    "view": {
      "s": 0.65,
      "t": 0.5
    },
    "info": [
      {
        "title": "SAP BTP + CAP",
        "text": "Building business applications on SAP BTP with CAP, connecting services and workflows.",
        "s": 0.73,
        "t": 0.43
      },
      {
        "title": "AI integrations",
        "text": "Bringing AI into applications to support useful business tasks and decisions.",
        "s": 0.81,
        "t": 0.49
      },
      {
        "title": "Joule",
        "text": "Exploring conversational assistance alongside a growing SAP AI practice.",
        "s": 0.84,
        "t": 0.38
      }
    ]
  },
  {
    "year": 2027,
    "act": "outcome",
    "title": "What comes next",
    "text": "Our vision: build on SAP, AI and global collaboration to help clients work smarter. The next chapter is still being written.",
    "milestone": "Our vision for the future",
    "pano": "/journey/story/2027-natural.webp",
    "illustration": true,
    "view": {
      "s": 0.68,
      "t": 0.5
    },
    "info": []
  }
];

export const actOf = (id: ActId) => ACTS.find((a) => a.id === id)!;
export const yearOf = (y: number) => YEARS.find((x) => x.year === y)!;
