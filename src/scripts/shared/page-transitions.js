import siteContent from "../../content/site.json";
import { gsap, ScrollTrigger, reduceMotion } from "./motion.js";
import { lenis } from "./lenis.js";
import { animateInitialContent } from "./initial-content.js";

const { preloaderWords } = siteContent;
const preloader = document.querySelector(".preloader");
const compactViewport = window.matchMedia("(pointer: coarse), (max-width: 640px)").matches;
const MOBILE_PRELOADER_DURATION = 0.35;
const DESKTOP_PRELOADER_DURATION = 1.05;
const preloaderDuration = compactViewport
  ? MOBILE_PRELOADER_DURATION
  : DESKTOP_PRELOADER_DURATION;
const usePageTransitions = !reduceMotion;

function animatePreloaderWords(timeline, word, pageName) {
  const words = pageName === "Home"
    ? compactViewport ? [preloaderWords[0]] : preloaderWords
    : [pageName];
  words.forEach((text, index) => {
    const position = index === 0 ? 0 : 0.42 + (index - 1) * 0.18;
    timeline.call(() => { word.textContent = text; }, [], position);
  });
}

function animatePreloader() {
  const word = preloader?.querySelector(".preloader-word");
  if (!(preloader instanceof HTMLElement) || !(word instanceof HTMLElement)) return;
  if (!usePageTransitions) {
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
      lenis?.start();
      window.dispatchEvent(new Event("site:preloader-complete"));
    },
  });
  animatePreloaderWords(timeline, word, word.dataset.pageName ?? "Home");

  timeline.to(preloader, {
    yPercent: -100,
    duration: preloaderDuration,
    ease: "power3.inOut",
    onStart: animateInitialContent,
  }, "+=0.08");
}

animatePreloader();

let isNavigating = false;

window.addEventListener("pageshow", (event) => {
  if (!event.persisted || !(preloader instanceof HTMLElement) || !preloader.isConnected) return;

  const word = preloader.querySelector(".preloader-word");
  const targetPageName = word instanceof HTMLElement
    ? word.dataset.pageName ?? "Home"
    : "Home";

  isNavigating = true;
  document.documentElement.classList.add("is-preloading");
  document.documentElement.classList.remove("is-transitioning-out");
  lenis?.stop();
  gsap.killTweensOf(preloader);
  gsap.set(preloader, { yPercent: 0 });

  const timeline = gsap.timeline({
    onComplete: () => {
      document.documentElement.classList.remove("is-preloading");
      isNavigating = false;
      ScrollTrigger.refresh();
      lenis?.start();
      window.dispatchEvent(new Event("site:preloader-complete"));
    },
  });
  if (word instanceof HTMLElement) {
    animatePreloaderWords(timeline, word, targetPageName);
  }

  timeline.to(preloader, {
    yPercent: -100,
    duration: preloaderDuration,
    ease: "power3.inOut",
  }, "+=0.08");
});

document.addEventListener("click", (event) => {
  if (
    !usePageTransitions ||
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
      duration: preloaderDuration,
      ease: "power3.inOut",
      onComplete: () => window.location.assign(destination.href),
    },
  );
});
