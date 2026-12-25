import Lenis from "lenis";
import { ScrollTrigger, reduceMotion } from "./motion.js";

export const lenis = reduceMotion ? null : new Lenis();

if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time) => {
    lenis.raf(time);
    window.requestAnimationFrame(raf);
  };
  window.requestAnimationFrame(raf);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");
    const target = href ? document.querySelector(href) : null;
    if (!target) return;
    event.preventDefault();
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: "auto" });
  });
});
