import * as THREE from "three";
import { gsap } from "gsap";

export function initButtonBalls(canvases = document.querySelectorAll(".button-ball-canvas")) {
  canvases.forEach((canvas) => {
    const button = canvas.closest(".magnetic-button");
    if (!(canvas instanceof HTMLCanvasElement) || !(button instanceof HTMLElement)) return;

    initButtonBall(canvas, button);
  });
}

function initButtonBall(canvas, button) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch (error) {
    console.error("Unable to initialize a 3D button sphere.", error);
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 10);
  camera.position.z = 3.05;

  const inkProgress = { value: 0 };
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xe63926,
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uInkProgress = inkProgress;
    shader.uniforms.uInkColor = { value: new THREE.Color(0x1d4ed8) };

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vContactSpherePosition;",
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvContactSpherePosition = position;",
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vContactSpherePosition;
        uniform float uInkProgress;
        uniform vec3 uInkColor;
        float contactInkFlow(vec3 p) {
          float broad = sin(p.x * 17.0 + p.y * 13.0) * cos(p.z * 15.0 - p.y * 9.0);
          float fine = sin(p.z * 24.0 + p.x * 8.0) * 0.45;
          return broad + fine;
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec3 sphereDirection = normalize(vContactSpherePosition);
        vec3 inkSource = normalize(vec3(-0.42, 0.28, 1.0));
        float spreadDistance = acos(clamp(dot(sphereDirection, inkSource), -1.0, 1.0)) / 3.14159265;
        float turbulence = contactInkFlow(vContactSpherePosition) * 0.06 * smoothstep(0.0, 0.55, uInkProgress);
        float inkFront = uInkProgress * 1.15 - 0.045 - spreadDistance + turbulence;
        float inkAmount = smoothstep(-0.025, 0.025, inkFront);
        float inkEdge = 1.0 - smoothstep(0.0, 0.08, abs(inkFront));
        diffuseColor.rgb = mix(diffuseColor.rgb, uInkColor, inkAmount);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.52, 0.69, 1.0), inkEdge * 0.32);`,
      );
  };
  material.customProgramCacheKey = () => "contact-ball-ink";

  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.02, 64, 64), material);
  sphere.rotation.x = -0.08;
  scene.add(sphere);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x401512, 1.4));
  scene.add(new THREE.AmbientLight(0xffffff, 1));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
  keyLight.position.set(-2.5, 3.5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9bb7ff, 1.2);
  rimLight.position.set(2.5, -1.5, -3);
  scene.add(rimLight);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  let visible = false;
  let animationActive = false;
  let previousTime = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const renderIfVisible = () => {
    if (visible && !document.hidden) renderer.render(scene, camera);
  };
  const animate = (time) => {
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    if (!reducedMotion.matches) {
      sphere.rotation.y += delta * 0.18;
      sphere.rotation.x = -0.08 + Math.sin(time * 0.00035) * 0.025;
    }
    renderer.render(scene, camera);
  };
  const updateAnimationLoop = () => {
    const shouldAnimate = visible && !document.hidden && !reducedMotion.matches;
    if (shouldAnimate !== animationActive) {
      animationActive = shouldAnimate;
      previousTime = 0;
      renderer.setAnimationLoop(animationActive ? animate : null);
    }
    renderIfVisible();
  };
  const resize = () => {
    const { width, height } = button.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderIfVisible();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(button);
  resize();

  let pointerOver = false;
  let focused = false;
  const updateInk = () => {
    gsap.to(inkProgress, {
      value: pointerOver || focused ? 1 : 0,
      duration: reducedMotion.matches ? 0 : 2,
      ease: "sine.inOut",
      overwrite: true,
      onUpdate: () => {
        if (reducedMotion.matches) renderIfVisible();
      },
      onComplete: renderIfVisible,
    });
  };

  button.addEventListener("pointerenter", () => {
    pointerOver = true;
    updateInk();
  });
  button.addEventListener("pointerleave", () => {
    pointerOver = false;
    updateInk();
  });
  button.addEventListener("focus", () => {
    focused = true;
    updateInk();
  });
  button.addEventListener("blur", () => {
    focused = false;
    updateInk();
  });

  const updateVisibility = (isVisible) => {
    visible = isVisible;
    updateAnimationLoop();
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      updateVisibility(entry.isIntersecting);
    });
    observer.observe(button);
  } else {
    updateVisibility(true);
  }
  document.addEventListener("visibilitychange", updateAnimationLoop);
  reducedMotion.addEventListener("change", updateAnimationLoop);
}
