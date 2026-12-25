import { gsap, reduceMotion } from "./motion.js";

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
