import siteContent from "../../content/site.json";
import { gsap, ScrollTrigger, reduceMotion } from "./motion.js";
import { lenis } from "./lenis.js";
import { animateInitialContent } from "./initial-content.js";

const { preloaderWords } = siteContent;
const preloader = document.querySelector(".preloader");

function animatePreloader() {
  const word = preloader?.querySelector(".preloader-word");
  if (!(preloader instanceof HTMLElement) || !(word instanceof HTMLElement)) return;
  if (reduceMotion) {
    preloader.remove();
    return;
  }

  document.documentElement.classList.add("is-preloading");
  lenis?.stop();
  window.scrollTo({ top: 0, behavior: "instant" });
  if (lenis) lenis.scrollTo("top", { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: "instant" });

  const timeline = gsap.timeline({
    onComplete: () => {
      if (lenis) lenis.scrollTo("top", { immediate: true, force: true });
      else window.scrollTo({ top: 0, behavior: "instant" });
      document.documentElement.classList.remove("is-preloading");
      document.documentElement.classList.remove("is-transitioning-out");
      ScrollTrigger.refresh();
      lenis?.start();
      window.dispatchEvent(new Event("site:preloader-complete"));
    },
  });

  const pageName = word.dataset.pageName ?? "Home";
  const words = pageName === "Home" ? preloaderWords : [pageName];
  words.forEach((text, index) => {
    const position = index === 0 ? 0 : 0.42 + (index - 1) * 0.18;
    timeline.call(() => { word.textContent = text; }, [], position);
  });

  timeline.to(preloader, {
    yPercent: -100,
    duration: 0.65,
    ease: "power3.inOut",
    onStart: animateInitialContent,
  }, "+=0.08");
}

animatePreloader();

let isNavigating = false;

document.addEventListener("click", (event) => {
  if (
    reduceMotion ||
    isNavigating ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    !(event.target instanceof Element)
  ) return;

  const link = event.target.closest("a[href]");
  if (
    !(link instanceof HTMLAnchorElement) ||
    link.hasAttribute("download") ||
    (link.target && link.target !== "_self")
  ) return;

  const destination = new URL(link.href, window.location.href);
  if (
    destination.origin !== window.location.origin ||
    (destination.pathname === window.location.pathname &&
      destination.search === window.location.search)
  ) return;

  if (!(preloader instanceof HTMLElement)) return;

  const destinationPageName = link.dataset.pageName;
  const word = preloader.querySelector(".preloader-word");
  if (word instanceof HTMLElement) {
    word.textContent = destinationPageName === "Home"
      ? preloaderWords[0]
      : destinationPageName ?? word.dataset.pageName ?? "Home";
  }

  event.preventDefault();
  isNavigating = true;
  document.documentElement.classList.add("is-preloading", "is-transitioning-out");
  lenis?.stop();
  gsap.fromTo(
    preloader,
    { yPercent: 100 },
    {
      yPercent: 0,
      duration: 0.65,
      ease: "power3.inOut",
      onComplete: () => window.location.assign(destination.href),
    },
  );
});

window.addEventListener("load", () => {
  if (!document.documentElement.classList.contains("is-preloading")) {
    ScrollTrigger.refresh();
  }
}, { once: true });
