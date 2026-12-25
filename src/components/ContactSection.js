import "../scripts/3d/button-balls-loader.js";
import { gsap, reduceMotion } from "../scripts/shared/motion.js";

const jakartaTime = document.querySelector("[data-jakarta-time]");
if (jakartaTime instanceof HTMLTimeElement) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const updateJakartaTime = () => {
    const now = new Date();
    jakartaTime.dateTime = now.toISOString();
    jakartaTime.textContent = `${formatter.format(now)} GMT+7`;
  };
  updateJakartaTime();
  window.setInterval(updateJakartaTime, 60_000);
}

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
    gsap.fromTo(".contact-cta-parallax", {
      x: -50,
    }, {
      x: 50,
      ease: "none",
      scrollTrigger: { trigger: contactSection, start: "top bottom", end: "bottom top", scrub: true },
    });
  }
}
