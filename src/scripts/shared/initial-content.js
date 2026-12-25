import { gsap } from "./motion.js";

function isInInitialViewport(element) {
  const bounds = element.getBoundingClientRect();
  return bounds.top < window.innerHeight && bounds.bottom > 0;
}

const initialIntroTextElements = gsap.utils.toArray([
  ".hero-title-track",
  ".description-word",
].join(", ")).filter(isInInitialViewport);
const initialIntroSelectors = [
  ".hero-caption",
  ".interior-page header .page-kicker",
  ".case-topline .text-link",
  ".interior-page header [data-page-title]",
  ".interior-page header .work-page-lead",
  ".interior-page header .contact-page-lead",
  ".case-summary",
  ".case-meta-item",
  ".case-live-link",
  ".description-action .magnetic-button",
  ".about-intro-bottom",
  ".work-filter-row",
  ".work-list-item",
  "[data-service-item]",
  "[data-contact-field]",
  "[data-case-image]",
].join(", ");
const initialIntroElements = gsap.utils.toArray(initialIntroSelectors).filter(isInInitialViewport);

export const initialIntroElementSet = new Set([...initialIntroElements, ...initialIntroTextElements]);

export function animateInitialContent() {
  if (initialIntroElements.length) {
    gsap.from(initialIntroElements, {
      y: 32,
      duration: 0.75,
      stagger: 0.05,
      ease: "power3.out",
    });
  }
  if (initialIntroTextElements.length) {
    gsap.from(initialIntroTextElements, {
      yPercent: 100,
      duration: 0.55,
      stagger: 0.025,
      ease: "power3.out",
    });
  }
}
