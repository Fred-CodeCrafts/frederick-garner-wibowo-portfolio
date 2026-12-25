window.addEventListener("load", () => {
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
