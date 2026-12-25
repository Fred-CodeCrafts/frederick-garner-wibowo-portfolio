import { gsap, ScrollTrigger, reduceMotion } from "../shared/motion.js";

const workFilters = document.querySelectorAll("[data-work-filter]");
const workItems = gsap.utils.toArray("[data-work-item]");
const workCount = document.querySelector("[data-work-count]");
let activeFilter = "all";

workFilters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.getAttribute("data-work-filter");
    if (!filter || filter === activeFilter) return;
    activeFilter = filter;

    workFilters.forEach((filterButton) => {
      filterButton.setAttribute("aria-pressed", String(filterButton === button));
    });

    let visibleCount = 0;
    const visibleItems = [];
    workItems.forEach((item) => {
      const categories = item.getAttribute("data-work-category")?.split(" ") ?? [];
      const visible = filter === "all" || categories.includes(filter);
      gsap.killTweensOf(item);
      item.hidden = !visible;
      gsap.set(item, { clearProps: "opacity,visibility,transform" });
      if (visible) {
        visibleCount += 1;
        visibleItems.push(item);
      }
    });
    if (workCount) workCount.textContent = String(visibleCount);

    if (!reduceMotion && visibleItems.length) {
      gsap.fromTo(visibleItems, {
        opacity: 0,
        y: 18,
      }, {
        opacity: 1,
        y: 0,
        duration: 0.4,
        stagger: 0.045,
        ease: "power3.out",
        clearProps: "opacity,visibility,transform",
      });
    }

    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
});

const hoverEnabled = window.matchMedia("(pointer: fine)");
const workList = document.querySelector(".work-list");
const workListCursor = document.querySelector(".work-list-cursor");
workList?.addEventListener("focusin", (event) => {
  const target = event.target instanceof Element
    ? event.target.closest(".work-list-item")
    : null;
  if (!(target instanceof HTMLElement) || target.hidden) return;
  gsap.killTweensOf(target);
  gsap.set(target, { clearProps: "opacity,visibility,transform" });
});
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
