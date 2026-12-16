/**
 * The single content source for the website and the CV (/cv).
 * Facts only: anything not confirmed is left out and marked TODO.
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
  title: "Senior Software Engineer",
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
  description: `${person.name}, senior software engineer in Vilnius. ${years} years of C#, .NET and React, most of them on enterprise client platforms.`,
};

export const hero = {
  label: "Start",
  headline: "I build and look after .NET and React platforms for enterprise clients.",
  intro: `Senior software engineer in Vilnius, ${yearsWord} years in. Most of that time has gone into long-running client systems, so I care as much about keeping code easy to change as about shipping the next feature.`,
  cta: "View CV",
};

const cap = (w: string) => w[0].toUpperCase() + w.slice(1);

export const about = {
  title: "A bit more about me.",
  paragraphs: [
    "I started in 2020 at Lobasoft, working on internal ERP and HRM systems in .NET. Since late 2021 I've been at SolutionLab Production, building and maintaining platforms for enterprise clients such as Cocomore, Inchcape and PPG.",
    "Day to day that means C# and .NET services, GraphQL APIs and React front ends, plus a fair amount of older code that has to keep running while it changes. I talk to clients directly, so a good part of the work is turning loose requirements into something that can be built and supported.",
    "Alongside that, from late 2024 to late 2025, I built apps and tooling for the Qubic network, tested its packages and smart contracts, and wrote technical posts for its developers.",
  ],
  /** Short form for the facts list next to the About text. */
  offHours: "Cycling, side projects and keeping an eye on the markets.",
};

/** Used as the CV's profile paragraph. */
export const summary = `Senior software engineer with ${yearsWord} years in C#, .NET and React. Most of that time at SolutionLab Production, building and maintaining enterprise client platforms. Works directly with clients and is comfortable taking over existing systems and making them easier to change.`;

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
      "Build and maintain platforms for enterprise clients including Cocomore, Inchcape and PPG, on both monolithic and microservice .NET systems.",
      "Take features from data model to UI: EF Core, GraphQL, React, TypeScript and Next.js, shipped in Docker on Azure.",
      "Work with clients directly to pin down requirements and technical limits before the build starts.",
      "Improve the performance and maintainability of existing client codebases.",
    ],
  },
  {
    company: "Qubic",
    title: "Developer",
    start: "2024-10",
    end: "2025-11",
    location: "Remote",
    stack: [], // TODO: list the languages and tools you used on Qubic.
    highlights: [
      "Built applications and tooling for the Qubic network.",
      "Tested npm packages, smart contracts and transaction workflows, and wrote reproducible bug reports for the core team.",
      "Wrote technical and educational posts for developers building on Qubic.",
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
      "Turned requirements from business and operations teams into working features.",
      "Refactored legacy code so it was easier to read and safer to change.",
    ],
  },
];

export const skills = [
  { group: "Back end", items: ["C#", ".NET", "EF Core", "GraphQL", "Microservices"] },
  { group: "Front end", items: ["React", "TypeScript", "Next.js", "Angular"] },
  { group: "Mobile", items: ["Flutter"] },
  { group: "Cloud & DevOps", items: ["Azure", "Docker"] },
  { group: "CMS & Design", items: ["Umbraco", "Figma"] },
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

export const interests = [
  "Cycling, from short rides to long days out",
  "Side projects",
  "Investing and following the markets",
];

/** Navigation, in page order. `grid` is the section's square on the page map. */
export const sections = [
  { id: "experience", label: "Experience", grid: "B1" },
  { id: "skills", label: "Skills", grid: "C1" },
  { id: "process", label: "Process", grid: "C2" },
  { id: "about", label: "About", grid: "D1" },
  { id: "contact", label: "Contact", grid: "D2" },
] as const;

export const headings = {
  experience: {
    title: `${cap(yearsWord)} years, three roles.`,
    lede: "The line adds up time worked, so it gets steeper where two roles ran at once.",
  },
  skills: {
    title: "What I work with, top to bottom.",
    lede: "From what users click down to where it runs. Pick a layer to see where I've used it.",
  },
  process: { title: "How a change gets from idea to production." },
  contact: {
    title: "Hiring, or have a system that needs work? Get in touch.",
    body: "Email is the quickest way to reach me.",
  },
};

/**
 * Skills drawn as rock strata, surface to bedrock. Same groups as the CV.
 * Layer thickness follows the number of tools in the group, nothing more.
 */
export const strata = [
  { id: "frontend", group: "Front end", role: "What people click", usedAt: "Client platforms at SolutionLab Production." },
  { id: "mobile", group: "Mobile", role: "What people carry", usedAt: "Cross-platform apps." /* TODO: name a Flutter project or employer. */ },
  { id: "cms", group: "CMS & Design", role: "What editors and designers touch", usedAt: "Umbraco sites at SolutionLab Production." },
  { id: "backend", group: "Back end", role: "Where the rules live", usedAt: "Enterprise systems at SolutionLab Production; ERP and HRM at Lobasoft." },
  { id: "cloud", group: "Cloud & DevOps", role: "What everything stands on", usedAt: "Containers and hosting for SolutionLab Production clients." },
].map((layer) => ({ ...layer, items: skills.find((s) => s.group === layer.group)!.items }));

// TODO: check these describe how you actually work; edit freely.
export const process = [
  { title: "Understand what's there", body: "Read the code, the data and the open tickets, and talk to the people who use the system before changing it." },
  { title: "Write the plan down", body: "A short note on interfaces, data changes, risks and how to back out if it goes wrong." },
  { title: "Ship in small steps", body: "Small pull requests, tests where the risk actually is, and a check before and after each release." },
  { title: "Leave it easier to change", body: "Clear names, short notes and honest bug reports, so whoever touches it next moves faster." },
];

/** "10/2021" style dates, as on the CV. */
export function formatMonth(iso: string | null) {
  if (!iso) return "Present";
  const [y, m] = iso.split("-");
  return `${m}/${y}`;
}
