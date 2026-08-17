export const BRAND = {
  name: "MEMBLIX",
  tagline: "Chaos, Engineered.",
  email: "hello@memblix.studio",
  phone: "+1 (415) 000-0199",
  location: "Brooklyn · Lisbon · Tokyo",
} as const;

export const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Studio", href: "#studio" },
  { label: "Process", href: "#process" },
  { label: "Contact", href: "#contact" },
] as const;

export const TICKER_WORDS = [
  "Brand Warfare",
  "Motion Design",
  "Growth Systems",
  "Art Direction",
  "Campaign Strategy",
  "Web Experience",
  "Content Engines",
  "Paid Acquisition",
] as const;

export type Service = {
  id: string;
  index: string;
  title: string;
  kicker: string;
  body: string;
  deliverables: string[];
  gradient: string;
};

export const SERVICES: Service[] = [
  {
    id: "brand",
    index: "01",
    title: "Brand Warfare",
    kicker: "Identity that refuses to blend in",
    body: "We don't design logos. We build belief systems with teeth — visual languages so specific your competitors can't borrow a single pixel without looking like a knockoff.",
    deliverables: [
      "Positioning & narrative",
      "Identity system",
      "Verbal tone architecture",
      "Brand guidelines OS",
    ],
    gradient: "from-blood via-crimson to-scab",
  },
  {
    id: "motion",
    index: "02",
    title: "Kinetic Motion",
    kicker: "Frames that hijack attention",
    body: "Motion is the difference between being seen and being remembered. We choreograph every millisecond — from a 6-second pre-roll to a 60-frame micro-interaction.",
    deliverables: [
      "Film & broadcast",
      "3D & simulation",
      "Motion identity",
      "Social-native edits",
    ],
    gradient: "from-flare via-blood to-rust",
  },
  {
    id: "digital",
    index: "03",
    title: "Digital Experience",
    kicker: "Websites that feel expensive",
    body: "Sites engineered like flagship stores. Scroll-linked scenes, physics-based interaction, and performance budgets we actually respect. Fast, weird, and unforgettable.",
    deliverables: [
      "Experience design",
      "Front-end engineering",
      "Headless CMS build",
      "Performance & SEO",
    ],
    gradient: "from-ember via-rust to-carbon",
  },
  {
    id: "growth",
    index: "04",
    title: "Growth Engine",
    kicker: "Creative that compounds",
    body: "We plug the brand into a machine — paid, organic, lifecycle, and a testing cadence that turns hunches into a repeatable revenue curve.",
    deliverables: [
      "Paid media & creative testing",
      "Lifecycle automation",
      "Content operations",
      "Attribution & analytics",
    ],
    gradient: "from-crimson via-scab to-void",
  },
  {
    id: "content",
    index: "05",
    title: "Content Machine",
    kicker: "Volume without the drop-off",
    body: "One production sprint, ninety days of output. We build content systems that stay on-brand at scale, so the feed never goes quiet and never goes generic.",
    deliverables: [
      "Editorial strategy",
      "Studio & on-location production",
      "Creator partnerships",
      "Asset libraries",
    ],
    gradient: "from-blood via-flare to-crimson",
  },
];

export type Project = {
  id: string;
  client: string;
  title: string;
  category: string;
  year: string;
  metric: string;
  metricLabel: string;
  hue: string;
};

export const PROJECTS: Project[] = [
  {
    id: "p1",
    client: "Nocturne",
    title: "Midnight Protocol",
    category: "Brand · Campaign",
    year: "2026",
    metric: "412%",
    metricLabel: "Revenue lift",
    hue: "0",
  },
  {
    id: "p2",
    client: "Vantablack",
    title: "Absolute Zero",
    category: "Identity · Motion",
    year: "2025",
    metric: "1.2B",
    metricLabel: "Impressions",
    hue: "12",
  },
  {
    id: "p3",
    client: "Hexform",
    title: "Structural Rebel",
    category: "Digital · Product",
    year: "2025",
    metric: "68%",
    metricLabel: "Conversion gain",
    hue: "22",
  },
  {
    id: "p4",
    client: "Ember Labs",
    title: "Burn Rate",
    category: "Growth · Film",
    year: "2025",
    metric: "9.4x",
    metricLabel: "Return on ad spend",
    hue: "8",
  },
  {
    id: "p5",
    client: "Silt & Iron",
    title: "Heavy Rotation",
    category: "Brand · Retail",
    year: "2024",
    metric: "37",
    metricLabel: "Markets launched",
    hue: "348",
  },
];

export type HoloCard = {
  id: string;
  tier: string;
  title: string;
  spec: string;
  stat: string;
  aura: string;
};

export const HOLO_CARDS: HoloCard[] = [
  {
    id: "h1",
    tier: "TIER · ALPHA",
    title: "Strategy",
    spec: "Positioning / Research / Architecture",
    stat: "98",
    aura: "linear-gradient(150deg,#ff0033,#4a000d)",
  },
  {
    id: "h2",
    tier: "TIER · PRIME",
    title: "Craft",
    spec: "Design / Motion / Direction",
    stat: "99",
    aura: "linear-gradient(150deg,#ff5e2b,#8f0019)",
  },
  {
    id: "h3",
    tier: "TIER · OMEGA",
    title: "Velocity",
    spec: "Build / Ship / Iterate",
    stat: "97",
    aura: "linear-gradient(150deg,#ff3555,#101014)",
  },
];

export const STATS = [
  { value: 214, suffix: "+", label: "Brands rewired" },
  { value: 41, suffix: "", label: "Awards & honours" },
  { value: 3.8, suffix: "B", label: "Impressions driven", decimals: 1 },
  { value: 12, suffix: "yrs", label: "In the trenches" },
] as const;

export const PROCESS = [
  {
    step: "01",
    title: "Interrogate",
    body: "Two weeks of uncomfortable questions. We audit the category, the competitors, and the internal story nobody has said out loud yet.",
  },
  {
    step: "02",
    title: "Provoke",
    body: "Three divergent territories, each pushed past the point of comfort. You'll hate one, argue about one, and fall in love with one.",
  },
  {
    step: "03",
    title: "Forge",
    body: "The chosen direction becomes a system — type, colour, motion, voice, and the code that carries it. Documented, not improvised.",
  },
  {
    step: "04",
    title: "Detonate",
    body: "Launch as a coordinated event, not a soft upload. Paid, organic, PR, and product all firing in the same 72 hours.",
  },
  {
    step: "05",
    title: "Compound",
    body: "We stay on. Monthly creative sprints, testing cadence, and a dashboard that tells the truth about what's working.",
  },
] as const;

export const TESTIMONIALS = [
  {
    quote:
      "We asked for a refresh. Memblix handed us a completely different company and somehow it was still us — just the version we'd been too scared to build.",
    author: "Dana Reyes",
    role: "CMO, Nocturne",
  },
  {
    quote:
      "Three agencies pitched. Two showed decks. Memblix showed a working prototype that made our board go quiet for a full minute.",
    author: "Marcus Idowu",
    role: "Founder, Hexform",
  },
  {
    quote:
      "The motion work alone paid for the engagement in six weeks. Everything after that has been profit and a much better-looking brand.",
    author: "Sofia Lindqvist",
    role: "VP Growth, Ember Labs",
  },
  {
    quote:
      "They are genuinely difficult in the best way. Every assumption we walked in with got dismantled, and the work is stronger for it.",
    author: "Theo Nakamura",
    role: "Creative Director, Vantablack",
  },
] as const;

export const CLIENTS = [
  "NOCTURNE",
  "VANTABLACK",
  "HEXFORM",
  "EMBER LABS",
  "SILT & IRON",
  "MERIDIAN",
  "ATLAS NINE",
  "KOVA",
  "NULLPOINT",
  "DRYFT",
] as const;

export const BENTO = [
  {
    id: "b1",
    label: "Award-winning",
    value: "41",
    caption: "Cannes, D&AD, Awwwards, Webby — hardware on the shelf.",
    span: "md:col-span-2 md:row-span-2",
    accent: true,
  },
  {
    id: "b2",
    label: "Avg. engagement",
    value: "18mo",
    caption: "We build relationships, not deliverables.",
    span: "md:col-span-2",
    accent: false,
  },
  {
    id: "b3",
    label: "Senior-only team",
    value: "100%",
    caption: "No juniors learning on your budget.",
    span: "md:col-span-1",
    accent: false,
  },
  {
    id: "b4",
    label: "First concepts in",
    value: "14d",
    caption: "Speed is a creative constraint, not a compromise.",
    span: "md:col-span-1",
    accent: false,
  },
  {
    id: "b5",
    label: "Client retention",
    value: "94%",
    caption: "The work keeps working, so they keep coming back.",
    span: "md:col-span-2",
    accent: true,
  },
] as const;

export const INTERACTIVE_WORDS = [
  "BOLD",
  "LOUD",
  "SHARP",
  "RAW",
  "FAST",
  "WEIRD",
  "EXACT",
  "ALIVE",
] as const;
