const canvases = Array.from(document.querySelectorAll(".button-ball-canvas"));
if (canvases.length) {
  const initialize = () => {
    if (document.documentElement.classList.contains("is-preloading")) {
      window.addEventListener("site:preloader-complete", observeCanvases, { once: true });
    } else {
      observeCanvases();
    }
  };

  const initializeButtonBalls = (visibleCanvases) => {
    import("./button-balls.js")
      .then(({ initButtonBalls }) => initButtonBalls(visibleCanvases))
      .catch((error) => console.error("Unable to load the 3D button spheres.", error));
  };

  const observeCanvases = () => {
    if (!("IntersectionObserver" in window)) {
      initializeButtonBalls(canvases);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const visibleCanvases = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target);
      visibleCanvases.forEach((canvas) => observer.unobserve(canvas));
      if (visibleCanvases.length) initializeButtonBalls(visibleCanvases);
    }, { rootMargin: "600px 0px" });
    canvases.forEach((canvas) => observer.observe(canvas));
  };

  if (document.readyState === "complete") {
    initialize();
  } else {
    window.addEventListener("load", initialize, { once: true });
  }
}
