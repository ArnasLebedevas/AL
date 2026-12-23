/**
 * The single content source for the website and the CV (/cv).
 * Facts only. Statements about how Arnas works that they haven't confirmed yet
 * are marked "TODO confirm"; items with `confirmed: false` are never rendered.
 */

const FIRST_ROLE_START = "2020-09";

/** Whole years since the first role, computed at build time. */
function yearsSince(iso: string) {
  const [y, m] = iso.split("-").map(Number);
  const now = new Date();
  return Math.floor((now.getFullYear() * 12 + now.getMonth() - (y * 12 + m - 1)) / 12);
}

const years = yearsSince(FIRST_ROLE_START);
const yearsWord =
  ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][years] ?? String(years);

export const person = {
  name: "Arnas Lebedevas",
  initials: "AL",
  // TODO: "AI engineer" needs one shipped example to point at in an interview.
  title: "Senior Software & AI Engineer",
  location: "Vilnius, Lithuania",
  timeZone: "Europe/Vilnius",
  email: "arnaslebedevas@gmail.com",
  // TODO: add a phone number here only if you want it public on the site and CV.
  url: "https://arnaslebedevas.vercel.app",
  /** The CV page (view and print), and the exported PDF it offers for download. */
  cvPage: "/cv",
  cv: "/Arnas-Lebedevas-CV.pdf",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/arnaslebedevas/", display: "linkedin.com/in/arnaslebedevas" },
    { label: "GitHub", href: "https://github.com/ArnasLebedevas", display: "github.com/ArnasLebedevas" },
  ],
  /** Where "base" is on the map: Vilnius city centre, shown as a coordinate label. */
  coordinates: { lat: "54.687° N", lon: "25.280° E" },
  // TODO: set when you're looking, e.g. "Open to senior roles from March 2027". Hidden while null.
  availability: null as string | null,
} as const;

export const site = {
  title: `AL — ${person.name}, ${person.title}`,
  description: `${person.name}, senior software and AI engineer in Vilnius. C#, .NET and React for enterprise clients, with AI tools used under careful review.`,
};

const cap = (w: string) => w[0].toUpperCase() + w.slice(1);

export const hero = {
  label: "Start",
  headline: "I build web platforms with .NET and React.",
  intro: `I'm based in Vilnius. For ${yearsWord} years I've worked as a software engineer on client and internal solutions, from the database to the interface.`,
  cta: "View CV",
};

export const about = {
  title: "A bit more about me.",
  paragraphs: [
    "I started in 2020 at Lobasoft, on internal ERP and HRM systems in .NET. Since October 2021 I've been at SolutionLab Production, working on platforms for clients such as Cocomore, Inchcape and PPG.",
    "I build new features and maintain existing systems. I also spent about a year at Qubic, building tools, testing smart contracts and writing code documentation for the core developers.",
  ],
};

/** Used as the CV's profile paragraph. */
export const summary = `Senior software engineer with ${yearsWord} years in software, mostly C#, .NET and React on enterprise client platforms. Works directly with clients, builds new features and maintains existing systems. Careful about architecture, security and reuse. Uses AI tools for drafts and reviews what they produce like any other code.`;

export interface Role {
  company: string;
  title: string;
  /** ISO year-month; `end: null` means current. */
  start: string;
  end: string | null;
  location: string;
  stack: string[];
  highlights: string[];
}

export const experience: Role[] = [
  {
    company: "SolutionLab Production",
    title: "Full Stack Developer",
    start: "2021-10",
    end: null,
    location: "Remote",
    stack: ["C#", ".NET", "EF Core", "React", "TypeScript", "Next.js", "Umbraco", "GraphQL", "Docker", "Azure"],
    highlights: [
      // TODO: add a measured result to any bullet you can (users, speed, cost, releases).
      "Build and maintain platforms for enterprise clients including Cocomore, Inchcape and PPG, across monolithic and microservice .NET systems.",
      "Take features from data model to UI with EF Core, GraphQL, React, TypeScript and Next.js, shipped in Docker on Azure.",
      "Agree requirements and technical limits with clients directly, before the build starts.",
      "Improve the performance and maintainability of existing client codebases.",
    ],
  },
  {
    company: "Qubic",
    title: "Developer",
    start: "2024-10",
    end: "2025-11",
    location: "Remote",
    stack: ["React", "TypeScript", "Node.js"],
    highlights: [
      "Built applications and tooling for the Qubic network.",
      "Tested npm packages, smart contracts and transaction workflows, and sent the core team reproducible bug reports.",
      "Wrote code documentation for Qubic's core developers.",
    ],
  },
  {
    company: "Lobasoft",
    title: "Junior .NET Developer",
    start: "2020-09",
    end: "2021-08",
    location: "Vilnius",
    stack: ["C#", ".NET"],
    highlights: [
      "Built and maintained internal ERP and HRM systems in .NET.",
      "Turned requests from business and operations teams into working features.",
      "Refactored legacy code so it was easier to read and safer to change.",
    ],
  },
];

export const skills = [
  { group: "Back end", items: ["C#", ".NET", "Node.js", "EF Core", "GraphQL", "Microservices"] },
  { group: "Front end", items: ["React", "TypeScript", "Next.js", "Angular"] },
  { group: "Mobile", items: ["React Native", "Flutter"] },
  { group: "Cloud & DevOps", items: ["Azure", "Docker"] },
  { group: "CMS & Design", items: ["Umbraco", "Figma"] },
  { group: "AI tools", items: ["GitHub Copilot", "Claude", "ChatGPT", "Gemini"] },
];

export const education = [
  {
    title: "Professional Bachelor's degree",
    school: "Vilniaus kolegija, University of Applied Sciences",
    period: "2019 – 2023",
  },
];

export const certificates = [
  // TODO: add the credential URL from Microsoft Learn as `href`.
  { title: "Microsoft Certified: Azure Fundamentals", href: null as string | null },
];

// Projects are hidden for now. To bring them back, add a `projects` list here
// (title, one-line problem and outcome, stack, links, optional 16:10 screenshot)
// and a section in src/features/.

/** Navigation, in page order. */
export const sections = [
  { id: "experience", label: "Experience" },
  { id: "engineering", label: "How I work" },
  { id: "ai", label: "AI" },
  { id: "skills", label: "Skills" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;

export const headings = {
  experience: {
    title: `${cap(yearsWord)} years of building software.`,
    lede: "The line adds up time worked, so it gets steeper where two roles ran at once.",
  },
  engineering: {
    title: "AI wrote the first draft. This is my review.",
    lede: "Four things I check before anything ships, whoever or whatever wrote it.",
  },
  skills: {
    title: "What I work with, top to bottom.",
    lede: "From the tools I write with, through what users click, down to where it runs. Pick a layer to see where I've used it.",
  },
  contact: {
    title: "Have a system that needs work, or a role to fill?",
    body: "Email is the quickest way to reach me. I'm in Vilnius and used to working remotely.",
  },
};

/**
 * Skills drawn as rock strata, surface to bedrock. Same groups as the CV.
 * Layer thickness follows the number of tools in the group, nothing more.
 */
export const strata = [
  { id: "ai", group: "AI tools", role: "What helps me write the rest", usedAt: "Personal projects, all the time. I test where AI reaches its limits, optimise how I work with it, and give it the right context for each project." },
  { id: "frontend", group: "Front end", role: "What people click", usedAt: "Client platforms at SolutionLab Production." },
  { id: "mobile", group: "Mobile", role: "What people carry", usedAt: "Cross-platform apps." /* TODO: name a React Native or Flutter project, or the employer. */ },
  { id: "cms", group: "CMS & Design", role: "What editors and designers touch", usedAt: "Umbraco sites at SolutionLab Production." },
  { id: "backend", group: "Back end", role: "Where the rules live", usedAt: "Enterprise systems at SolutionLab Production; ERP and HRM at Lobasoft." },
  { id: "cloud", group: "Cloud & DevOps", role: "What everything stands on", usedAt: "Containers and hosting for SolutionLab Production clients." },
].map((layer) => ({ ...layer, items: skills.find((s) => s.group === layer.group)!.items }));

/** Employers where a technology was part of the job, latest first. */
export const usedAtWork = (tech: string) => experience.filter((role) => role.stack.includes(tech)).map((role) => role.company);

/** A role's technologies sorted into the same layers, surface to bedrock, with the layer's name cut to one word or two. */
export const stackLayers = (stack: string[]) =>
  strata
    .map(({ id, group, items }) => ({ id, name: group.split(" & ")[0], items: stack.filter((tech) => items.includes(tech)) }))
    .filter((layer) => layer.items.length > 0);

/** How AI tools fit into the work. TODO confirm every rule before publishing. */
export const ai = {
  title: "Where AI fits in my work.",
  body: "I use GitHub Copilot, Claude, ChatGPT and Gemini. They're good at first drafts and at explaining code I haven't seen before. They're also wrong with complete confidence, often enough that nothing skips review.",
  tools: ["GitHub Copilot", "Claude", "ChatGPT", "Gemini"],
  gate: "My review",
  result: "Merged",
  rules: [
    {
      title: "What I hand over",
      body: "Boilerplate, test scaffolding, repetitive refactors and a first read of unfamiliar code. Jobs where a mistake is easy to spot.",
    },
    {
      title: "What I keep",
      body: "Architecture, data model changes, permission logic and anything that touches production data. A model can suggest options. The decision is mine.",
    },
    {
      title: "How I check it",
      body: "I read the diff, run it, and look up any package or API it introduces, because models invent both. If I can't explain a line, it doesn't go in.",
    },
    {
      // Hidden until confirmed: this is a promise about clients' data.
      confirmed: false,
      title: "What stays out of prompts",
      body: "Secrets, credentials and personal data. Client code goes only into tools the client has agreed to.",
    },
  ] as { title: string; body: string; confirmed?: boolean }[],
};

/** CV section "How I work". TODO confirm. */
export const practice = [
  {
    title: "Architecture and security",
    body: "start with a well-divided monolith, split out a service only when release cycle, load or ownership calls for it, and keep permission checks next to the data.",
  },
  {
    title: "Clean code and reuse",
    body: "refactoring stays apart from behaviour changes, and shared code is extracted once the pattern has proved itself.",
  },
  {
    title: "AI in development",
    body: "GitHub Copilot, Claude, ChatGPT and Gemini for first drafts, test scaffolding, refactoring and unfamiliar code. The output gets the same review as any other code.",
  },
];

/** "10/2021" style dates, as on the CV. */
export function formatMonth(iso: string | null) {
  if (!iso) return "Present";
  const [y, m] = iso.split("-");
  return `${m}/${y}`;
}
