const cloud = "https://res.cloudinary.com/dwar5imga";

export function imageUrl(publicId, width = 1200, height) {
  const dimensions = height
    ? `w_${width},h_${height},c_fill`
    : `w_${width},c_scale`;
  return `${cloud}/image/upload/f_auto,q_auto,${dimensions}/${publicId}`;
}

export const projects = [
  {
    slug: "fabric",
    href: "/work/fabric",
    title: "FABRIC™",
    image: "Dennis-Portfolio/images/hlz36eeb3ddfvqt9tex9",
    location: "United Kingdom",
    year: "2023",
    services: ["Design", "Development"],
    liveUrl: "https://fabric.codebydennis.com/",
    summary: "A considered digital storefront designed to bring a distinctive product range into focus.",
    approach: "The experience pairs confident typography with clear product storytelling and a flexible interface.",
  },
  {
    slug: "aanstekelijk",
    href: "/work/aanstekelijk",
    title: "Aanstekelijk",
    image: "Dennis-Portfolio/images/aigt2q3xiqb8ovujzscc",
    location: "The Netherlands",
    year: "2023",
    services: ["Design", "Development"],
    liveUrl: "https://aanstekelijk.nl/",
    summary: "A lively digital home for a creative team, shaped around its character and work.",
    approach: "A flexible visual system gives the studio room to tell its story while keeping the browsing experience direct.",
  },
  {
    slug: "base-create",
    href: "/work/base-create",
    title: "Base Create",
    image: "Dennis-Portfolio/images/ahuzarh793qmv9sdveyk",
    location: "Hong Kong",
    year: "2023",
    services: ["Design", "Development"],
    liveUrl: "https://basecreate.com/",
    summary: "A refined portfolio experience built to make a creative practice feel clear and memorable.",
    approach: "Editorial pacing and responsive layouts create a calm frame for the studio's visual work.",
  },
  {
    slug: "avvr",
    href: "/work/avvr",
    title: "AVVR",
    image: "Dennis-Portfolio/images/pzychyr1ans60gqlevhg",
    location: "The Netherlands",
    year: "2023",
    services: ["Design", "Development"],
    liveUrl: "https://avvr.nl/",
    summary: "A distinctive online presence for a contemporary fashion label.",
    approach: "The site balances bold imagery with a simple structure across desktop and mobile.",
  },
];

export function getPageName(pathname) {
  const [routeSegment, projectSlug] = pathname.split("/").filter(Boolean);
  const project = routeSegment === "work"
    ? projects.find(({ slug }) => slug === projectSlug)
    : undefined;

  if (project) return project.title;
  return routeSegment
    ? `${routeSegment[0].toUpperCase()}${routeSegment.slice(1)}`
    : "Home";
}

export const thumbnailOptions = projects;

export const socialMedias = [
  { href: "https://github.com/Fred-CodeCrafts", title: "GitHub" },
  { href: "https://www.linkedin.com/in/heyfrderickgw/", title: "LinkedIn" },
];

export const navigation = [
  { href: "/", title: "home" },
  { href: "/work", title: "work" },
  { href: "/about", title: "about" },
  { href: "/contact", title: "contact" },
];

export const preloaderWords = [
  "Hello", "Bonjour", "Ciao", "Olà", "سلام", "やあ", "Hallå", "Guten tag", "Hallo",
];
