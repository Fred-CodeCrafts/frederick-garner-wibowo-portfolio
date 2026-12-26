import "../scripts/3d/button-balls-loader.js";
import { gsap, reduceMotion, revealToggleActions } from "../scripts/shared/motion.js";
import { initialIntroElementSet } from "../scripts/shared/initial-content.js";

if (!reduceMotion) {
  const description = document.querySelector(".description");
  if (description) {
    const descriptionWords = gsap.utils.toArray(".description-word")
      .filter((word) => !initialIntroElementSet.has(word));
    if (descriptionWords.length) {
      gsap.from(descriptionWords, {
        yPercent: 100,
        duration: 0.5,
        stagger: 0.01,
        ease: "power3.out",
        scrollTrigger: {
          trigger: description,
          start: "top 74%",
          toggleActions: revealToggleActions,
        },
      });
    }
    const descriptionAside = description.querySelector(".description-aside");
    if (descriptionAside) {
      gsap.from(".description-aside p", {
        y: 28,
        autoAlpha: 0,
        duration: 0.7,
        scrollTrigger: {
          trigger: descriptionAside,
          start: "top 85%",
          toggleActions: revealToggleActions,
        },
      });
    }
    const aboutButton = description.querySelector(".description-action .magnetic-button");
    if (aboutButton) {
      gsap.from(aboutButton, {
        y: 32,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: aboutButton,
          start: "top 85%",
          toggleActions: revealToggleActions,
        },
      });
    }
  }
}
