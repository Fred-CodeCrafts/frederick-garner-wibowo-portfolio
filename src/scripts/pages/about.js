import { gsap, reduceMotion, revealToggleActions } from "../shared/motion.js";
import { initialIntroElementSet } from "../shared/initial-content.js";

const aboutIntro = document.querySelector(".about-intro");
const portraitImage = document.querySelector(".about-portrait img");
const introCopy = document.querySelector(".about-intro-copy");
const approachHighlight = document.querySelector(".about-note > p:last-child span");

if (!reduceMotion) {
  if (aboutIntro && portraitImage) {
    gsap.fromTo(portraitImage, {
      yPercent: -5,
      scale: 1.08,
    }, {
      yPercent: 5,
      scale: 1.08,
      ease: "none",
      scrollTrigger: {
        trigger: aboutIntro,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.7,
      },
    });
  }

  if (aboutIntro && introCopy) {
    gsap.fromTo(introCopy, {
      y: 30,
    }, {
      y: -24,
      ease: "none",
      scrollTrigger: {
        trigger: aboutIntro,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.7,
      },
    });
  }

  if (approachHighlight) {
    const paper = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();
    const red = getComputedStyle(document.documentElement).getPropertyValue("--red").trim();
    gsap.fromTo(approachHighlight, {
      color: paper,
    }, {
      color: red,
      ease: "none",
      scrollTrigger: {
        trigger: approachHighlight,
        start: "top 82%",
        end: "top 48%",
        scrub: true,
      },
    });
  }

  document.querySelectorAll("[data-service-item]").forEach((item) => {
    if (initialIntroElementSet.has(item)) return;
    gsap.from(item, {
      y: 28,
      autoAlpha: 0,
      duration: 0.65,
      ease: "power3.out",
      scrollTrigger: {
        trigger: item,
        start: "top 88%",
        toggleActions: revealToggleActions,
      },
    });
  });
}
