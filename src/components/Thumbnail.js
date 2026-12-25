import { gsap, reduceMotion, revealToggleActions } from "../scripts/shared/motion.js";

const thumbnailList = document.querySelector(".thumbnail-list");
const thumbnailItems = gsap.utils.toArray(".thumbnail-item");
let thumbnailReveal;
if (!reduceMotion && thumbnailList && thumbnailItems.length) {
  thumbnailReveal = gsap.fromTo(thumbnailItems, {
    opacity: 0,
  }, {
    opacity: 1,
    stagger: 0.08,
    duration: 0.65,
    scrollTrigger: {
      trigger: thumbnailList,
      start: "top 82%",
      toggleActions: revealToggleActions,
    },
  });
}
if (thumbnailList) {
  thumbnailList.addEventListener("focusin", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest(".thumbnail-item")) return;
    thumbnailReveal?.scrollTrigger?.kill();
    thumbnailReveal?.kill();
    gsap.killTweensOf(thumbnailItems);
    gsap.set(thumbnailItems, { clearProps: "opacity,visibility,transform" });
  });
}

const hoverEnabled = window.matchMedia("(pointer: fine)");
const thumbnail = document.querySelector(".thumbnail");
const modal = document.querySelector(".thumbnail-modal");
const previewViewport = document.querySelector(".thumbnail-stack");
const previewTrack = document.querySelector(".thumbnail-track");
const cursor = document.querySelector(".thumbnail-cursor");
const cursorLabel = document.querySelector(".thumbnail-cursor-label");
const moreWorkButton = thumbnail?.querySelector(".thumbnail-more");

if (thumbnail && modal && previewViewport && previewTrack && cursor && cursorLabel && hoverEnabled.matches && !reduceMotion) {
  const modalX = gsap.quickTo(modal, "left", { duration: 0.8, ease: "power3.out" });
  const modalY = gsap.quickTo(modal, "top", { duration: 0.8, ease: "power3.out" });
  const cursorX = gsap.quickTo(cursor, "left", { duration: 0.5, ease: "power3.out" });
  const cursorY = gsap.quickTo(cursor, "top", { duration: 0.5, ease: "power3.out" });
  const labelX = gsap.quickTo(cursorLabel, "left", { duration: 0.45, ease: "power3.out" });
  const labelY = gsap.quickTo(cursorLabel, "top", { duration: 0.45, ease: "power3.out" });
  const clampPreviewCenter = (position, size, viewportSize) => {
    const min = size / 2 + 16;
    const max = viewportSize - size / 2 - 16;
    return min > max ? viewportSize / 2 : Math.min(Math.max(position, min), max);
  };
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

    const previewX = clampPreviewCenter(x, modal.clientWidth, window.innerWidth);
    const previewY = clampPreviewCenter(y, modal.clientHeight, window.innerHeight);
    modalX(previewX);
    modalY(previewY);
    cursorX(x);
    cursorY(y);
    labelX(x);
    labelY(y);

    const index = Number(item.getAttribute("data-thumbnail-index"));
    if (index !== previewIndex) {
      previewIndex = index;
      modal.dataset.previewProject = item.dataset.projectSlug;
      const image = previewTrack.children[index]?.querySelector("img");
      if (image instanceof HTMLImageElement) image.loading = "eager";
      gsap.to(previewTrack, { y: -index * previewViewport.clientHeight, duration: 0.65, ease: "power3.out" });
    }

    if (moreWorkButton instanceof HTMLElement) {
      const bounds = moreWorkButton.getBoundingClientRect();
      const halfWidth = modal.clientWidth / 2;
      const halfHeight = modal.clientHeight / 2;
      const overlapsButton = previewX + halfWidth > bounds.left
        && previewX - halfWidth < bounds.right
        && previewY + halfHeight > bounds.top
        && previewY - halfHeight < bounds.bottom;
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
