import siteContent from "../../content/site.json";
import { gsap, ScrollTrigger, reduceMotion } from "./motion.js";
import { lenis } from "./lenis.js";

const { menu } = siteContent;
const offcanvas = document.querySelector(".offcanvas");
const offcanvasPanel = document.querySelector(".offcanvas-panel");
const backdrop = document.querySelector(".offcanvas-backdrop");
const offcanvasCurve = offcanvas?.querySelector(".offcanvas-curve");
const toggle = document.querySelector(".offcanvas-toggle button");
const offcanvasLinks = document.querySelectorAll(".offcanvas-navigation a");
const offcanvasTimeline = gsap.timeline({
  paused: true,
  onStart: () => {
    offcanvas?.removeAttribute("inert");
    offcanvas?.setAttribute("aria-hidden", "false");
  },
  onReverseComplete: () => {
    offcanvas?.setAttribute("inert", "");
    offcanvas?.setAttribute("aria-hidden", "true");
    if (offcanvas instanceof HTMLElement) offcanvas.style.visibility = "hidden";
    unlockPageScroll();
    toggle?.focus();
  },
});

function unlockPageScroll() {
  document.documentElement.classList.remove("is-menu-open");
  if (!document.documentElement.classList.contains("is-preloading")) lenis?.start();
}

if (offcanvas && offcanvasPanel && backdrop && offcanvasCurve instanceof HTMLElement) {
  offcanvasTimeline
    .set(offcanvas, { autoAlpha: 1, visibility: "visible" })
    .fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, 0)
    .fromTo(offcanvasPanel, { xPercent: 110 }, { xPercent: 0, duration: 0.8, ease: "power4.out" }, 0)
    .fromTo(offcanvasCurve, { width: 100, borderRadius: "50% 0 0 50%" }, {
      width: 0,
      borderRadius: "0",
      duration: 0.8,
      ease: "power2.inOut",
    }, 0)
    .fromTo(".offcanvas-navigation li", { x: 50, autoAlpha: 0 }, {
      x: 0,
      autoAlpha: 1,
      duration: 0.5,
      stagger: 0.06,
      ease: "power3.out",
    }, 0.25)
    .fromTo(".offcanvas-socials li", { y: 15, autoAlpha: 0 }, {
      y: 0,
      autoAlpha: 1,
      duration: 0.35,
      stagger: 0.04,
    }, 0.45);
}

function setOffcanvas(open) {
  if (!toggle) return;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? menu.closeLabel : menu.openLabel);
  if (open) {
    document.documentElement.classList.add("is-menu-open");
    lenis?.stop();
  }
  if (reduceMotion) {
    offcanvas?.setAttribute("aria-hidden", String(!open));
    offcanvas?.toggleAttribute("inert", !open);
    if (offcanvas instanceof HTMLElement) offcanvas.style.visibility = open ? "visible" : "hidden";
    if (!open) unlockPageScroll();
    if (offcanvasPanel instanceof HTMLElement) offcanvasPanel.style.transform = `translateX(${open ? 0 : 110}%)`;
    if (offcanvasCurve instanceof HTMLElement) {
      offcanvasCurve.style.width = "0px";
      offcanvasCurve.style.borderRadius = "0";
    }
    if (backdrop instanceof HTMLElement) backdrop.style.opacity = String(Number(open));
    offcanvas?.querySelectorAll(".offcanvas-navigation li, .offcanvas-socials li").forEach((item) => {
      if (!(item instanceof HTMLElement)) return;
      item.style.opacity = String(Number(open));
      item.style.transform = "none";
      item.style.visibility = open ? "visible" : "hidden";
    });
    window.requestAnimationFrame(() => {
      if (open) offcanvasLinks[0]?.focus();
      else toggle.focus();
    });
    return;
  }
  if (open) {
    offcanvasTimeline.play(0);
    window.setTimeout(() => offcanvasLinks[0]?.focus(), 450);
  } else {
    offcanvasTimeline.reverse();
  }
}

toggle?.addEventListener("click", () => {
  setOffcanvas(toggle.getAttribute("aria-expanded") !== "true");
});
backdrop?.addEventListener("click", () => setOffcanvas(false));
offcanvasLinks.forEach((link) => link.addEventListener("click", () => setOffcanvas(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toggle?.getAttribute("aria-expanded") === "true") setOffcanvas(false);
});

if (!window.matchMedia("(max-width: 1023px)").matches) {
  const toggleReveal = ScrollTrigger.create({
    start: "500px top",
    end: 999999,
    onEnter: () => gsap.to(".offcanvas-toggle", { scale: 1, duration: reduceMotion ? 0 : 0.5, ease: "power3.out" }),
    onLeaveBack: () => {
      gsap.to(".offcanvas-toggle", { scale: 0, duration: reduceMotion ? 0 : 0.35, ease: "power3.in" });
      setOffcanvas(false);
    },
  });
  void toggleReveal;
}
