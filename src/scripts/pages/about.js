import { gsap, reduceMotion, revealToggleActions } from "../shared/motion.js";
import { initialIntroElementSet } from "../shared/initial-content.js";

if (!reduceMotion) {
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
