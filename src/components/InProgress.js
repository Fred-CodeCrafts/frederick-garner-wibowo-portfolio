import { gsap, reduceMotion } from "../scripts/shared/motion.js";

if (!reduceMotion) {
  const inProgressTrack = document.querySelector(".in-progress-track");
  if (inProgressTrack) {
    gsap.to(inProgressTrack, { xPercent: -12.5, duration: 24, repeat: -1, ease: "none" });
  }
}
