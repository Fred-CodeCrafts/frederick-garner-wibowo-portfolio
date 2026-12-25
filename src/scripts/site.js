import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getPageName, siteContent } from "../content/index.js";

const { preloaderWords } = siteContent;

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealToggleActions = "play none play reverse";
const lenis = reduceMotion ? null : new Lenis();
const preloader = document.querySelector(".preloader");
const scrollProgress = document.querySelector(".scroll-progress-fill");
let scrollProgressFrame = 0;

function updateScrollProgress() {
  if (!(scrollProgress instanceof HTMLElement) || scrollProgressFrame) return;
  scrollProgressFrame = window.requestAnimationFrame(() => {
    scrollProgressFrame = 0;
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0
      ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
      : 0;
    scrollProgress.style.transform = `scaleY(${progress})`;
  });
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
window.addEventListener("load", updateScrollProgress, { once: true });
updateScrollProgress();

if (lenis) {
  lenis.on("scroll", () => {
    ScrollTrigger.update();
    updateScrollProgress();
  });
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

function isInInitialViewport(element) {
  const bounds = element.getBoundingClientRect();
  return bounds.top < window.innerHeight && bounds.bottom > 0;
}

const initialIntroTextElements = gsap.utils.toArray([
  ".hero-title-track",
  ".description-word",
].join(", ")).filter(isInInitialViewport);
const initialIntroSelectors = [
  ".hero-caption",
  ".interior-page header .page-kicker",
  ".case-topline .text-link",
  ".interior-page header [data-page-title]",
  ".interior-page header .work-page-lead",
  ".interior-page header .contact-page-lead",
  ".case-summary",
  ".case-meta-item",
  ".case-live-link",
  ".description-action .magnetic-button",
  ".about-intro-bottom",
  ".work-filter-row",
  ".work-list-item",
  "[data-service-item]",
  "[data-contact-field]",
  "[data-case-image]",
].join(", ");
const initialIntroElements = gsap.utils.toArray(initialIntroSelectors).filter(isInInitialViewport);
const initialIntroElementSet = new Set([...initialIntroElements, ...initialIntroTextElements]);

function animateInitialContent() {
  if (initialIntroElements.length) {
    gsap.from(initialIntroElements, {
      y: 32,
      duration: 0.75,
      stagger: 0.05,
      ease: "power3.out",
    });
  }
  if (initialIntroTextElements.length) {
    gsap.from(initialIntroTextElements, {
      yPercent: 100,
      duration: 0.55,
      stagger: 0.025,
      ease: "power3.out",
    });
  }
}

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

  const destinationPageName = getPageName(destination.pathname);
  const word = preloader.querySelector(".preloader-word");
  if (word instanceof HTMLElement) {
    word.textContent = destinationPageName === "Home" ? preloaderWords[0] : destinationPageName;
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
    toggle?.focus();
  },
});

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
  toggle.setAttribute("aria-label", open ? siteContent.menu.closeLabel : siteContent.menu.openLabel);
  if (reduceMotion) {
    offcanvas?.setAttribute("aria-hidden", String(!open));
    offcanvas?.toggleAttribute("inert", !open);
    if (offcanvas instanceof HTMLElement) offcanvas.style.visibility = open ? "visible" : "hidden";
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

const toggleReveal = ScrollTrigger.create({
  start: "500px top",
  end: 999999,
  onEnter: () => gsap.to(".offcanvas-toggle", { scale: 1, duration: reduceMotion ? 0 : 0.5, ease: "power3.out" }),
  onLeaveBack: () => {
    if (!window.matchMedia("(max-width: 1023px)").matches) {
      gsap.to(".offcanvas-toggle", { scale: 0, duration: reduceMotion ? 0 : 0.35, ease: "power3.in" });
    }
    setOffcanvas(false);
  },
});
void toggleReveal;

document.querySelectorAll(".magnetic").forEach((element) => {
  if (!(element instanceof HTMLElement)) return;
  const label = element.matches(".magnetic-button")
    ? element.querySelector(":scope > span:not(.sr-only)")
    : null;
  const magneticOffset = { x: 0, y: 0 };
  const updateOffset = () => {
    element.style.translate = `${magneticOffset.x}px ${magneticOffset.y}px`;
  };
  const moveX = gsap.quickTo(magneticOffset, "x", { duration: 0.5, ease: "power3.out", onUpdate: updateOffset });
  const moveY = gsap.quickTo(magneticOffset, "y", { duration: 0.5, ease: "power3.out", onUpdate: updateOffset });
  let labelX;
  let labelY;
  if (label instanceof HTMLElement) {
    const labelOffset = { x: 0, y: 0 };
    const updateLabelOffset = () => {
      label.style.translate = `${labelOffset.x}px ${labelOffset.y}px`;
    };
    labelX = gsap.quickTo(labelOffset, "x", { duration: 0.3, ease: "power3.out", onUpdate: updateLabelOffset });
    labelY = gsap.quickTo(labelOffset, "y", { duration: 0.3, ease: "power3.out", onUpdate: updateLabelOffset });
  }
  element.addEventListener("pointermove", (event) => {
    if (reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    const bounds = element.getBoundingClientRect();
    const offsetX = event.clientX - (bounds.left + bounds.width / 2);
    const offsetY = event.clientY - (bounds.top + bounds.height / 2);
    moveX(offsetX * 0.35);
    moveY(offsetY * 0.35);
    labelX?.(offsetX * 0.18);
    labelY?.(offsetY * 0.18);
  });
  element.addEventListener("pointerleave", () => {
    moveX(0);
    moveY(0);
    labelX?.(0);
    labelY?.(0);
  });
});

if (!reduceMotion) {
  const heroTrack = document.querySelector(".hero-title-track");
  if (heroTrack) {
    const heroMotion = {
      x: -20,
      direction: 1,
      velocity: 0,
      smoothVelocity: 0,
      lastScrollY: window.scrollY,
      lastScrollTime: performance.now(),
      lastScrollEvent: 0,
    };
    const updateHeroScrollVelocity = () => {
      const now = performance.now();
      const elapsed = Math.max((now - heroMotion.lastScrollTime) / 1000, 1 / 60);
      heroMotion.velocity = (window.scrollY - heroMotion.lastScrollY) / elapsed;
      heroMotion.lastScrollY = window.scrollY;
      heroMotion.lastScrollTime = now;
      heroMotion.lastScrollEvent = now;
    };
    window.addEventListener("scroll", updateHeroScrollVelocity, { passive: true });
    gsap.ticker.add((_, deltaMs) => {
      const delta = Math.min(deltaMs / 1000, 0.05);
      const targetVelocity = performance.now() - heroMotion.lastScrollEvent < 80
        ? heroMotion.velocity
        : 0;
      heroMotion.smoothVelocity += (targetVelocity - heroMotion.smoothVelocity)
        * (1 - Math.exp(-delta / 0.18));
      if (Math.abs(heroMotion.smoothVelocity) > 8) {
        heroMotion.direction = Math.sign(heroMotion.smoothVelocity);
      }
      const velocityFactor = Math.min(Math.abs(heroMotion.smoothVelocity) / 200, 5);
      heroMotion.x = gsap.utils.wrap(
        -45,
        -20,
        heroMotion.x - heroMotion.direction * 2 * delta * (1 + velocityFactor),
      );
      gsap.set(heroTrack, { xPercent: heroMotion.x });
    });
  }

  const inProgressTrack = document.querySelector(".in-progress-track");
  if (inProgressTrack) gsap.to(inProgressTrack, { xPercent: -12.5, duration: 24, repeat: -1, ease: "none" });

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

  const thumbnailList = document.querySelector(".thumbnail-list");
  const thumbnailItems = gsap.utils.toArray(".thumbnail-item");
  if (thumbnailList && thumbnailItems.length) {
    gsap.fromTo(thumbnailItems, {
      autoAlpha: 0,
    }, {
      autoAlpha: 1,
      stagger: 0.08,
      duration: 0.65,
      scrollTrigger: {
        trigger: thumbnailList,
        start: "top 82%",
        toggleActions: revealToggleActions,
      },
    });
  }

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
        toggleActions: revealToggleActions,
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
      y: 70,
    }, {
      x: 50,
      y: -10,
      ease: "none",
      scrollTrigger: { trigger: contactSection, start: "top bottom", end: "bottom top", scrub: true },
    });
  }

  document.querySelectorAll("[data-service-item], [data-contact-field], [data-work-item], .case-meta-item").forEach((item) => {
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

const workFilters = document.querySelectorAll("[data-work-filter]");
const workItems = document.querySelectorAll("[data-work-item]");
const workCount = document.querySelector("[data-work-count]");
workFilters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.getAttribute("data-work-filter");
    if (!filter) return;
    workFilters.forEach((filterButton) => {
      filterButton.setAttribute("aria-pressed", String(filterButton === button));
    });
    let visibleCount = 0;
    workItems.forEach((item) => {
      const categories = item.getAttribute("data-work-category")?.split(" ") ?? [];
      const visible = filter === "all" || categories.includes(filter);
      item.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    if (workCount) workCount.textContent = String(visibleCount);
  });
});

const hoverEnabled = window.matchMedia("(pointer: fine)");
const workList = document.querySelector(".work-list");
const workListCursor = document.querySelector(".work-list-cursor");
if (workList && workListCursor instanceof HTMLElement && hoverEnabled.matches && !reduceMotion) {
  const cursorX = gsap.quickTo(workListCursor, "left", { duration: 0.45, ease: "power3.out" });
  const cursorY = gsap.quickTo(workListCursor, "top", { duration: 0.45, ease: "power3.out" });
  let cursorVisible = false;

  gsap.set(workListCursor, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
  const setWorkCursorVisible = (visible) => {
    if (cursorVisible === visible) return;
    cursorVisible = visible;
    gsap.to(workListCursor, {
      autoAlpha: visible ? 1 : 0,
      scale: visible ? 1 : 0,
      duration: visible ? 0.35 : 0.25,
      ease: visible ? "power3.out" : "power3.in",
    });
  };

  workList.addEventListener("pointermove", (event) => {
    const target = event.target;
    const item = target instanceof Element ? target.closest(".work-list-item") : null;
    if (!(item instanceof HTMLElement) || item.hidden) {
      setWorkCursorVisible(false);
      return;
    }

    cursorX(event.clientX);
    cursorY(event.clientY);
    setWorkCursorVisible(true);
  });
  workList.addEventListener("pointerleave", () => setWorkCursorVisible(false));
}

const enquiryForm = document.querySelector(".project-enquiry-form");
if (enquiryForm instanceof HTMLFormElement) {
  enquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = new FormData(enquiryForm);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const company = String(fields.get("company") ?? "").trim();
    const message = String(fields.get("message") ?? "").trim();
    const body = [
      `${siteContent.contact.enquiryBodyLabels.name} ${name}`,
      `${siteContent.contact.enquiryBodyLabels.email} ${email}`,
      company ? `${siteContent.contact.enquiryBodyLabels.company} ${company}` : "",
      "",
      message,
    ].filter((line, index) => line || index === 3).join("\n");
    const status = enquiryForm.querySelector(".form-status");
    if (status) status.textContent = siteContent.contact.enquiryStatus;
    const subject = `${siteContent.contact.enquirySubjectPrefix} ${name}`;
    window.location.href = `mailto:${siteContent.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

const thumbnail = document.querySelector(".thumbnail");
const modal = document.querySelector(".thumbnail-modal");
const stack = document.querySelector(".thumbnail-stack");
const cursor = document.querySelector(".thumbnail-cursor");
const cursorLabel = document.querySelector(".thumbnail-cursor-label");
const moreWorkButton = thumbnail?.querySelector(".thumbnail-more");

if (thumbnail && modal && stack && cursor && cursorLabel && hoverEnabled.matches && !reduceMotion) {
  const modalX = gsap.quickTo(modal, "left", { duration: 0.8, ease: "power3.out" });
  const modalY = gsap.quickTo(modal, "top", { duration: 0.8, ease: "power3.out" });
  const cursorX = gsap.quickTo(cursor, "left", { duration: 0.5, ease: "power3.out" });
  const cursorY = gsap.quickTo(cursor, "top", { duration: 0.5, ease: "power3.out" });
  const labelX = gsap.quickTo(cursorLabel, "left", { duration: 0.45, ease: "power3.out" });
  const labelY = gsap.quickTo(cursorLabel, "top", { duration: 0.45, ease: "power3.out" });
  let pointerPosition = null;
  let previewVisible = false;
  let previewIndex = -1;

  gsap.set([modal, cursor], { xPercent: -50, yPercent: -50, scale: 0 });
  const setPreviewVisible = (visible) => {
    if (previewVisible === visible) return;
    previewVisible = visible;
    if (!visible) moreWorkButton?.classList.remove("preview-under");
    gsap.to([modal, cursor, cursorLabel], {
      autoAlpha: visible ? 1 : 0,
      scale: visible ? 1 : 0,
      duration: visible ? 0.4 : 0.35,
      ease: visible ? "power3.out" : "power3.in",
    });
  };
  const updatePreviewAtPointer = (x, y) => {
    pointerPosition = { x, y };
    const target = document.elementFromPoint(x, y);
    const item = target instanceof Element ? target.closest(".thumbnail-item") : null;
    const insideThumbnailItem = item instanceof HTMLElement && thumbnail.contains(item);
    setPreviewVisible(insideThumbnailItem);
    if (!insideThumbnailItem) {
      moreWorkButton?.classList.remove("preview-under");
      return;
    }

    modalX(x);
    modalY(y);
    cursorX(x);
    cursorY(y);
    labelX(x);
    labelY(y);

    const index = Number(item.getAttribute("data-thumbnail-index"));
    if (index !== previewIndex) {
      previewIndex = index;
      gsap.to(stack, { y: -index * modal.clientHeight, duration: 0.24, ease: "power3.out" });
    }

    if (moreWorkButton instanceof HTMLElement) {
      const bounds = moreWorkButton.getBoundingClientRect();
      const halfWidth = modal.clientWidth / 2;
      const halfHeight = modal.clientHeight / 2;
      const overlapsButton = x + halfWidth > bounds.left
        && x - halfWidth < bounds.right
        && y + halfHeight > bounds.top
        && y - halfHeight < bounds.bottom;
      moreWorkButton.classList.toggle("preview-under", overlapsButton);
    }
  };
  window.addEventListener("pointermove", (event) => {
    pointerPosition = { x: event.clientX, y: event.clientY };
  }, { passive: true });
  thumbnail.addEventListener("pointermove", (event) => updatePreviewAtPointer(event.clientX, event.clientY));
  thumbnail.addEventListener("pointerenter", (event) => updatePreviewAtPointer(event.clientX, event.clientY));
  thumbnail.addEventListener("pointerleave", () => {
    setPreviewVisible(false);
  });
  window.addEventListener("scroll", () => {
    if (pointerPosition) updatePreviewAtPointer(pointerPosition.x, pointerPosition.y);
  }, { passive: true });
}

window.addEventListener("load", () => {
  if (!document.documentElement.classList.contains("is-preloading")) {
    ScrollTrigger.refresh();
  }

  if (!document.querySelector(".button-ball-canvas")) return;

  const initializeButtonBalls = () => {
    const loadButtonBalls = () => {
      import("./button-balls.js")
        .then(({ initButtonBalls }) => initButtonBalls())
        .catch((error) => console.error("Unable to load the 3D button spheres.", error));
    };

    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(loadButtonBalls, { timeout: 2000 });
    } else {
      window.setTimeout(loadButtonBalls, 500);
    }
  };

  if (document.documentElement.classList.contains("is-preloading")) {
    window.addEventListener("site:preloader-complete", initializeButtonBalls, { once: true });
  } else {
    initializeButtonBalls();
  }
}, { once: true });
