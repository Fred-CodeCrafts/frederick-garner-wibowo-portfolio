import { gsap, reduceMotion, revealToggleActions } from "../shared/motion.js";
import { initialIntroElementSet } from "../shared/initial-content.js";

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

if (!reduceMotion) {
  workItems.forEach((item) => {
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
}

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
