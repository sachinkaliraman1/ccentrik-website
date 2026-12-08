// Data for the 3D "Our Journey" experience (components/JourneyWorld.tsx).
//
// Year summaries come from `timeline` in lib/content.ts (2020–2025) and the roadmap
// lines in components/JourneyRaceCar.tsx (2026–2027).
//
// TODO (before launch), check with the Ccentrik team:
//  - which cities / regions each 2022 and 2025 event really happened in (pins are placed
//    on the regions listed in GlobeReach: India, USA, Europe, MENA);
//  - the US office city (pin currently sits on the middle of the USA).
//
// Photos marked `placeholder: true` are abstract site images standing in until a real
// scene is generated. `prompt` is the ImagineArt prompt to generate it with
// (imagine-art-2.0, 16:9), then save it as WebP under /public/img/journey/.

export type JourneyKind = "Founded" | "Hiring" | "Client meeting" | "Team" | "Delivery" | "Office" | "Innovation" | "Vision";

export type JourneyEvent = {
  id: string;
  kind: JourneyKind;
  place: string;
  lat: number;
  lon: number;
  title: string;
  text: string;
  img: string;
  placeholder?: boolean;
  prompt?: string;
};

export type JourneyYear = {
  year: number;
  headline: string;
  summary: string;
  /** full-screen scene played when the visitor steps into this year; poster = events[0].img */
  video?: string;
  events: JourneyEvent[];
};

export const HQ = { name: "Noida, India", lat: 28.57, lon: 77.32 };

export const JOURNEY: JourneyYear[] = [
  {
    year: 2020,
    headline: "Born in a crisis",
    summary: "Ccentrik was born during the COVID-19 period.",
    events: [
      {
        id: "2020-founded", kind: "Founded", place: "Noida, India", lat: HQ.lat, lon: HQ.lon,
        title: "A company born during COVID-19",
        text: "While the world stayed home, a small founding team in Noida started Ccentrik, with one idea: SAP work should be measured by the outcomes it delivers.",
        img: "/img/journey/2020-founding.webp",
      },
    ],
  },
  {
    year: 2021,
    headline: "The team grows",
    summary: "Workforce expansion and stronger capabilities.",
    video: "/video/2021-office.mp4",
    events: [
      {
        id: "2021-hiring", kind: "Hiring", place: "Noida, India", lat: HQ.lat, lon: HQ.lon,
        title: "New people, new capabilities",
        text: "Workforce expansion and stronger capabilities: new consultants joined, and the practice grew from a founding team into a delivery team.",
        img: "/img/journey/2021-office.webp",
      },
    ],
  },
  {
    year: 2022,
    headline: "Crossing borders",
    summary: "Client base and regional reach grew.",
    events: [
      {
        id: "2022-europe", kind: "Client meeting", place: "Europe", lat: 50.11, lon: 8.68,
        title: "Around the table in Europe",
        text: "As the client base grew, our consultants met enterprises across Europe to plan SAP programmes face to face.",
        img: "/img/journey/2022-europe.webp",
      },
      {
        id: "2022-mena", kind: "Client meeting", place: "Middle East", lat: 25.2, lon: 55.27,
        title: "New partners in the Middle East",
        text: "Regional reach grew into the Middle East, with new client relationships built in person.",
        img: "/img/journey/2022-mena.webp",
      },
    ],
  },
  {
    year: 2023,
    headline: "Back together",
    summary: "Return-to-office culture with focus on team building and professional development.",
    events: [
      {
        id: "2023-office", kind: "Team", place: "Noida, India", lat: HQ.lat, lon: HQ.lon,
        title: "Back in the office, together",
        text: "A return-to-office culture with a focus on team building and professional development.",
        img: "/img/hm-crafting-intelligent-experiences-topaz.webp", placeholder: true,
        prompt: "Cinematic documentary photograph: Indian IT team back in a bright modern office after remote years, team-building workshop, colleagues laughing around a whiteboard covered in sticky notes, plants, natural daylight, genuine joy, photorealistic, shot on 35mm, no readable text, no logos",
      },
    ],
  },
  {
    year: 2024,
    headline: "Going deep",
    summary: "Specialization in niche SAP practices.",
    events: [
      {
        id: "2024-delivery", kind: "Delivery", place: "Noida, India", lat: HQ.lat, lon: HQ.lon,
        title: "Specialists, not generalists",
        text: "We specialised in niche SAP practices and delivered projects where depth mattered more than size.",
        img: "/img/hm-accelerate-enterprise-adoption-generative-ai.jpg", placeholder: true,
        prompt: "Cinematic photograph: SAP project go-live celebration at night, enterprise consultants in a war-room with large monitors showing green dashboards and charts, team cheering and high-fiving, blue monitor glow, photorealistic, shot on 35mm, no readable text, no logos",
      },
    ],
  },
  {
    year: 2025,
    headline: "Going global",
    summary: "First international workplace in the United States and expansion into international markets.",
    events: [
      {
        id: "2025-usa", kind: "Office", place: "United States", lat: 39, lon: -98,
        title: "Our first international workplace",
        text: "Ccentrik opened its first international workplace in the United States, and began its expansion into international markets.",
        img: "/img/hm-sap-sapphire-2026.webp", placeholder: true,
        prompt: "Cinematic photograph: opening day of a new modern office in the United States, sunny morning, glass building entrance in a US city, diverse team of Indian and American professionals entering with smiles, photorealistic, shot on 35mm, no readable text, no logos",
      },
    ],
  },
  {
    year: 2026,
    headline: "Building intelligent",
    summary: "Adopted Joule, BTP and CAP services to build cloud-native SAP solutions.",
    events: [
      {
        id: "2026-innovation", kind: "Innovation", place: "Noida, India", lat: HQ.lat, lon: HQ.lon,
        title: "Joule, BTP and CAP",
        text: "We adopted Joule BTP CAP services, building intelligent, cloud-native SAP solutions on SAP Business Technology Platform.",
        img: "/img/hm-crafting-intelligent-experiences-cobalt.avif", placeholder: true,
        prompt: "Cinematic photograph: Indian SAP developers in a modern innovation lab at night building AI solutions, holographic-style data visualisations on large screens, cool blue light, focused and futuristic, photorealistic, shot on 35mm, no readable text, no logos",
      },
    ],
  },
  {
    year: 2027,
    headline: "The Smarter Side",
    summary: "Our vision: smart, AI-powered solutions that help industries work smarter.",
    events: [
      {
        id: "2027-vision", kind: "Vision", place: "Worldwide", lat: HQ.lat, lon: HQ.lon,
        title: "The Smarter Side",
        text: "Our vision is the Smarter Side: delivering smart, AI-powered solutions that help industries work smarter, everywhere we work.",
        img: "/img/hm-ai-business-value-radar-2025.webp", placeholder: true,
        prompt: "Cinematic photograph: view of Earth at night from orbit at dawn, city lights connected by glowing lines of light across continents, sunrise on the horizon, awe-inspiring, photorealistic, no text, no logos",
      },
    ],
  },
];
