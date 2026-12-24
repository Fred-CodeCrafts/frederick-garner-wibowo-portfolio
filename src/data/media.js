const cloud = "https://res.cloudinary.com/dwar5imga";

export function imageUrl(publicId, width = 1200, height) {
  const dimensions = height
    ? `w_${width},h_${height},c_fill`
    : `w_${width},c_scale`;
  return `${cloud}/image/upload/f_auto,q_auto,${dimensions}/${publicId}`;
}

export const thumbnailOptions = [
  {
    href: "/fabric",
    title: "FABRIC™",
    image: "Dennis-Portfolio/images/hlz36eeb3ddfvqt9tex9",
  },
  {
    href: "/aanstekelijk",
    title: "Aanstekelijk",
    image: "Dennis-Portfolio/images/aigt2q3xiqb8ovujzscc",
  },
  {
    href: "/base-create",
    title: "Base Create",
    image: "Dennis-Portfolio/images/ahuzarh793qmv9sdveyk",
  },
  {
    href: "/avvr",
    title: "AVVR",
    image: "Dennis-Portfolio/images/pzychyr1ans60gqlevhg",
  },
];

export const socialMedias = [
  { href: "https://www.awwwards.com/dennissnellenberg/", title: "Awwwards" },
  { href: "https://www.instagram.com/codebydennis/", title: "Instagram" },
  { href: "https://dribbble.com/dennissnellenberg", title: "Dribbble" },
  { href: "https://www.linkedin.com/in/dennissnellenberg/", title: "LinkedIn" },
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
