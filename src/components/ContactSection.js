import "../scripts/3d/button-balls-loader.js";
import { gsap, reduceMotion } from "../scripts/shared/motion.js";

if (!reduceMotion) {
  const contactSection = document.querySelector(".contact");
  if (contactSection) {
    const contactCurveEnd = document.querySelector(".about-page") ? "top 50%" : "top top";
    gsap.from(".contact-title-group", {
      y: 60,
      autoAlpha: 0,
      stagger: 0.08,
      duration: 0.8,
      scrollTrigger: {
        trigger: contactSection,
        start: "top 80%",
        toggleActions: "play none play reverse",
      },
    });
    gsap.fromTo(".contact-curve", {
      height: 250,
    }, {
      height: 0,
      ease: "none",
      scrollTrigger: { trigger: ".contact-edge-trigger", start: "top bottom", end: contactCurveEnd, scrub: true },
    });
    gsap.fromTo(contactSection, {
      y: -50,
    }, {
      y: 50,
      ease: "none",
      scrollTrigger: { trigger: contactSection, start: "top bottom", end: "bottom top", scrub: true },
    });
    gsap.fromTo(".contact-cta-parallax", {
      x: -50,
    }, {
      x: 50,
      ease: "none",
      scrollTrigger: { trigger: contactSection, start: "top bottom", end: "bottom top", scrub: true },
    });
  }
}
