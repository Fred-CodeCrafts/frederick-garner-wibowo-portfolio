const thumb = document.querySelector(".mobile-scrollbar-thumb");
if (thumb instanceof HTMLElement) {
  const mobileViewport = window.matchMedia("(max-width: 640px)");
  let frame = 0;
  let contentObserver;
  let active = false;

  const update = () => {
    frame = 0;
    const root = document.documentElement;
    const contentHeight = root.scrollHeight;
    const viewportHeight = window.innerHeight;
    const maxScroll = Math.max(0, contentHeight - viewportHeight);
    const trackWidth = root.clientWidth;
    const thumbWidth = maxScroll
      ? Math.min(trackWidth, Math.max(24, trackWidth * viewportHeight / contentHeight))
      : trackWidth;
    const progress = maxScroll
      ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
      : 0;

    thumb.style.width = `${thumbWidth}px`;
    thumb.style.transform = `translate3d(${(trackWidth - thumbWidth) * progress}px, 0, 0)`;
  };
  const scheduleUpdate = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(update);
  };
  const start = () => {
    if (active) return;
    active = true;
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("pageshow", scheduleUpdate);
    if ("ResizeObserver" in window) {
      contentObserver = new ResizeObserver(scheduleUpdate);
      contentObserver.observe(document.body);
    }
    scheduleUpdate();
  };
  const stop = () => {
    if (!active) return;
    active = false;
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", scheduleUpdate);
    window.removeEventListener("pageshow", scheduleUpdate);
    contentObserver?.disconnect();
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
  };

  if (mobileViewport.matches) start();
  mobileViewport.addEventListener("change", (event) => {
    if (event.matches) start();
    else stop();
  });
}
