import { gsap, reduceMotion, revealToggleActions } from "../scripts/shared/motion.js";
import { initialIntroElementSet } from "../scripts/shared/initial-content.js";

document.querySelectorAll("[data-project-carousel]").forEach((carousel) => {
  const track = carousel.querySelector("[data-carousel-track]");
  const previousButton = carousel.querySelector("[data-carousel-previous]");
  const nextButton = carousel.querySelector("[data-carousel-next]");
  const counter = carousel.querySelector("[data-carousel-count]");

  if (
    !(track instanceof HTMLElement)
    || !(previousButton instanceof HTMLButtonElement)
    || !(nextButton instanceof HTMLButtonElement)
    || !(counter instanceof HTMLElement)
  ) return;

  const slides = Array.from(track.children);
  const pageButtons = Array.from(carousel.querySelectorAll("[data-carousel-page]"));
  if (slides.length < 2) return;

  let activeIndex = 0;
  const showSlide = (index) => {
    activeIndex = Math.min(Math.max(index, 0), slides.length - 1);
    track.style.transform = `translateX(-${activeIndex * 100}%)`;
    slides.forEach((slide, slideIndex) => {
      slide.setAttribute("aria-hidden", String(slideIndex !== activeIndex));
    });
    pageButtons.forEach((button, pageIndex) => {
      button.setAttribute("aria-current", pageIndex === activeIndex ? "page" : "false");
    });
    previousButton.disabled = activeIndex === 0;
    nextButton.disabled = activeIndex === slides.length - 1;
    counter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    counter.setAttribute("aria-label", `${counter.dataset.imageLabel} ${activeIndex + 1} of ${slides.length}`);
  };

  previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
  nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
  pageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.getAttribute("data-carousel-page"));
      if (Number.isInteger(index)) showSlide(index);
    });
  });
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
