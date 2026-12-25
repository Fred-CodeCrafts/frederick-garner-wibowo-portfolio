import { gsap, reduceMotion, revealToggleActions } from "../scripts/shared/motion.js";
import { initialIntroElementSet } from "../scripts/shared/initial-content.js";

if (!reduceMotion) {
  document.querySelectorAll(".case-meta-item").forEach((item) => {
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

  const caseImage = document.querySelector("[data-case-image]");
  if (caseImage && !initialIntroElementSet.has(caseImage)) {
    gsap.from(caseImage, {
      scale: 1.08,
      autoAlpha: 0,
      duration: 1.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: caseImage,
        start: "top 85%",
        toggleActions: revealToggleActions,
      },
    });
  }
}
