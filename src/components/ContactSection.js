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

const initializeContactAnimations = () => {
  const contactSection = document.querySelector(".contact");
  const contactCurve = document.querySelector(".contact-curve");
  if (!contactSection || !contactCurve) return;

  const contactCurveEnd = document.querySelector(".about-page") ? "top 50%" : "top top";
  const contactCurveHeight = getComputedStyle(contactCurve).height;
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
  gsap.fromTo(contactCurve, {
    height: contactCurveHeight,
  }, {
    height: 0,
    ease: "none",
    scrollTrigger: {
      trigger: ".contact-edge-trigger",
      start: () => window.matchMedia("(max-width: 640px)").matches ? "top 85%" : "top bottom",
      end: contactCurveEnd,
      scrub: true,
    },
  });
  gsap.fromTo(".contact-cta-parallax", {
    x: -50,
  }, {
    x: 50,
    ease: "none",
    scrollTrigger: { trigger: contactSection, start: "top bottom", end: "bottom top", scrub: true },
  });
};

if (!reduceMotion) {
  const contactSection = document.querySelector(".contact");
  if (contactSection && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      initializeContactAnimations();
    }, { rootMargin: "800px 0px" });
    observer.observe(contactSection);
  } else {
    initializeContactAnimations();
  }
}
