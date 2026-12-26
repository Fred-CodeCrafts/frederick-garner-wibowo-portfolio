import { gsap, reduceMotion } from "../scripts/shared/motion.js";

if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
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
    let tickerActive = false;
    let trackVisible = false;
    const updateTicker = (_, deltaMs) => {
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
    };
    const syncTicker = () => {
      const shouldRun = trackVisible && !document.hidden;
      if (shouldRun === tickerActive) return;
      tickerActive = shouldRun;
      if (tickerActive) {
        gsap.ticker.add(updateTicker);
      } else {
        gsap.ticker.remove(updateTicker);
      }
    };
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        trackVisible = entry.isIntersecting;
        syncTicker();
      });
      observer.observe(heroTrack);
    } else {
      trackVisible = true;
    }
    document.addEventListener("visibilitychange", syncTicker);
    syncTicker();
  }
}
