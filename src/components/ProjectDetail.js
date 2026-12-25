import { gsap, reduceMotion, revealToggleActions } from "../scripts/shared/motion.js";
import { initialIntroElementSet } from "../scripts/shared/initial-content.js";

document.querySelectorAll("[data-project-carousel]").forEach((carousel) => {
  const track = carousel.querySelector("[data-carousel-track]");
  const viewport = carousel.querySelector(".case-carousel-viewport");
  const previousButton = carousel.querySelector("[data-carousel-previous]");
  const nextButton = carousel.querySelector("[data-carousel-next]");
  const counter = carousel.querySelector("[data-carousel-count]");

  if (
    !(track instanceof HTMLElement)
    || !(viewport instanceof HTMLElement)
    || !(previousButton instanceof HTMLButtonElement)
    || !(nextButton instanceof HTMLButtonElement)
    || !(counter instanceof HTMLElement)
  ) return;

  const slides = Array.from(track.children);
  const pageButtons = Array.from(carousel.querySelectorAll("[data-carousel-page]"));
  if (slides.length < 2) return;

  let activeIndex = 0;
  let pointerInside = false;
  let focusWithin = false;
  let touchStart;
  let autoplayTimer;
  let wheelTimer;
  const clearAutoplay = () => window.clearTimeout(autoplayTimer);
  const scheduleAutoplay = () => {
    clearAutoplay();
    if (reduceMotion || pointerInside || focusWithin || document.hidden) return;
    autoplayTimer = window.setTimeout(() => showSlide(activeIndex + 1), 5000);
  };
  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${activeIndex * 100}%)`;
    slides.forEach((slide, slideIndex) => {
      slide.setAttribute("aria-hidden", String(slideIndex !== activeIndex));
    });
    pageButtons.forEach((button, pageIndex) => {
      button.setAttribute("aria-current", pageIndex === activeIndex ? "page" : "false");
    });
    previousButton.disabled = false;
    nextButton.disabled = false;
    counter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    counter.setAttribute("aria-label", `${counter.dataset.imageLabel} ${activeIndex + 1} of ${slides.length}`);
    scheduleAutoplay();
  };

  previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
  nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
  carousel.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showSlide(activeIndex + (event.key === "ArrowRight" ? 1 : -1));
  });
  pageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.getAttribute("data-carousel-page"));
      if (Number.isInteger(index)) showSlide(index);
    });
  });
  carousel.addEventListener("pointerenter", () => {
    pointerInside = true;
    clearAutoplay();
  });
  carousel.addEventListener("pointerleave", () => {
    pointerInside = false;
    scheduleAutoplay();
  });
  carousel.addEventListener("focusin", () => {
    focusWithin = true;
    clearAutoplay();
  });
  carousel.addEventListener("focusout", (event) => {
    if (event.relatedTarget instanceof Node && carousel.contains(event.relatedTarget)) return;
    focusWithin = false;
    scheduleAutoplay();
  });
  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    touchStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  });
  viewport.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerId !== touchStart.pointerId) return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    showSlide(activeIndex + (deltaX < 0 ? 1 : -1));
  });
  viewport.addEventListener("pointercancel", (event) => {
    if (touchStart?.pointerId === event.pointerId) touchStart = undefined;
  });
  viewport.addEventListener("wheel", (event) => {
    const delta = event.shiftKey ? event.deltaY || event.deltaX : event.deltaX;
    const otherDelta = event.shiftKey ? 0 : event.deltaY;
    if (Math.abs(delta) < 20 || Math.abs(delta) < Math.abs(otherDelta)) return;
    event.preventDefault();
    if (wheelTimer !== undefined) return;
    showSlide(activeIndex + (delta > 0 ? 1 : -1));
    wheelTimer = window.setTimeout(() => {
      wheelTimer = undefined;
    }, 450);
  }, { passive: false });
  document.addEventListener("visibilitychange", scheduleAutoplay);
  showSlide(activeIndex);
});

if (!reduceMotion) {
  document.querySelectorAll(".case-meta-item").forEach((item) => {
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

  document.querySelectorAll("[data-case-image]").forEach((caseImage) => {
    if (initialIntroElementSet.has(caseImage)) return;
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
  });
}
