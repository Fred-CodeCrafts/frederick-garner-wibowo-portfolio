export function initHeroModel() {
  const hero = document.querySelector(".hero");
  const canvas = hero?.querySelector(".hero-model-canvas");

  if (!(hero instanceof HTMLElement) || !(canvas instanceof HTMLCanvasElement)) return;

  const load = () => {
    const initialize = () => {
      void renderHeroModel(hero, canvas).catch((error) => {
        console.error("Unable to initialize the 3D hero model.", error);
      });
    };

    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(initialize, { timeout: 2000 });
    } else {
      window.setTimeout(initialize, 500);
    }
  };

  if (document.documentElement.classList.contains("is-preloading")) {
    window.addEventListener("site:preloader-complete", load, { once: true });
  } else {
    load();
  }
}

async function renderHeroModel(hero, canvas) {
  const [{ THREE }, { GLTFLoader }] = await Promise.all([
    import("./hero-model-three.js"),
    import("three/addons/loaders/GLTFLoader.js"),
  ]);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100);
  camera.position.set(0, 0, 5.5);

  const { scene: head } = await new GLTFLoader().loadAsync("/models/frederick-bust.glb");
  const bounds = new THREE.Box3().setFromObject(head);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const initialIntroScatter = reduceMotion ? 0 : 2.5;

  const pointMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uPixelScale: { value: 1 },
      uPointSize: { value: 0.0065 },
      uAspect: { value: 1 },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(3, 3) },
      uScatter: { value: 0 },
      uIntroScatter: { value: initialIntroScatter },
    },
    vertexShader: `
      attribute vec3 color;
      attribute float aSeed;
      varying vec3 vColor;
      varying float vFacing;
      uniform float uPixelScale;
      uniform float uPointSize;
      uniform float uAspect;
      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uScatter;
      uniform float uIntroScatter;

      void main() {
        vec3 displacedPosition = position + normal * sin(uTime * 0.8 + position.y * 2.5 + aSeed * 6.2831853) * 0.0025;
        vec3 transformedNormal = normalize(normalMatrix * normal);
        vec3 variation = vec3(sin(aSeed * 91.0), cos(aSeed * 57.0), sin(aSeed * 23.0));
        displacedPosition += normalize(variation) * uIntroScatter;
        vec4 viewPosition = modelViewMatrix * vec4(displacedPosition, 1.0);
        vec4 clipPosition = projectionMatrix * viewPosition;
        vec2 screenPosition = clipPosition.xy / clipPosition.w;
        float pointerDistance = length((screenPosition - uPointer) * vec2(uAspect, 1.0));
        float interaction = 1.0 - smoothstep(0.03, 0.22, pointerDistance);
        vec3 direction = normalize(normal + variation * 0.65);
        displacedPosition += direction * uScatter * interaction * (0.35 + 0.65 * aSeed);
        displacedPosition.z += uScatter * interaction * 0.5;

        vec3 lightDirection = normalize(vec3(-0.65, 0.25, 0.72));
        float diffuse = max(dot(transformedNormal, lightDirection), 0.0);
        float specular = pow(max(dot(reflect(-lightDirection, transformedNormal), vec3(0.0, 0.0, 1.0)), 0.0), 20.0);
        float lighting = 0.18 + 1.05 * diffuse + 0.22 * specular;
        vColor = color * lighting;
        vFacing = dot(transformedNormal, vec3(0.0, 0.0, 1.0));
        viewPosition = modelViewMatrix * vec4(displacedPosition, 1.0);
        gl_Position = projectionMatrix * viewPosition;
        gl_PointSize = uPointSize * uPixelScale / max(-viewPosition.z, 0.01);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vFacing;

      void main() {
        if (vFacing < 0.05) discard;
        float radius = length(gl_PointCoord - vec2(0.5));
        if (radius > 0.5) discard;
        float alpha = 1.0 - smoothstep(0.42, 0.5, radius);
        gl_FragColor = vec4(vColor * 0.82, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: true,
  });
  const meshes = [];
  const detailMaterials = [];
  head.traverse((object) => {
    if (object.isMesh) meshes.push(object);
  });
  meshes.forEach((mesh) => {
    const sourceGeometry = mesh.geometry;
    const sourcePositions = sourceGeometry.getAttribute("position");
    const sourceColors = sourceGeometry.getAttribute("color");
    if (!sourceColors) throw new Error("The 3D dot model is missing per-vertex colors.");

    sourceGeometry.computeVertexNormals();
    const sourceNormals = sourceGeometry.getAttribute("normal");
    const indices = sourceGeometry.getIndex();
    const triangleCount = (indices?.count ?? sourcePositions.count) / 3;
    const samplesPerTriangle = 1;
    const pointCount = triangleCount * samplesPerTriangle;
    const sampledPositions = new Float32Array(pointCount * 3);
    const sampledColors = new Float32Array(pointCount * 3);
    const sampledNormals = new Float32Array(pointCount * 3);
    const sampledSeeds = new Float32Array(pointCount);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const normalA = new THREE.Vector3();
    const normalB = new THREE.Vector3();
    const normalC = new THREE.Vector3();
    const point = new THREE.Vector3();
    const normal = new THREE.Vector3();
    let seed = 0x5eed1234;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let triangle = 0; triangle < triangleCount; triangle += 1) {
      const triangleOffset = triangle * 3;
      const indexA = indices ? indices.getX(triangleOffset) : triangleOffset;
      const indexB = indices ? indices.getX(triangleOffset + 1) : triangleOffset + 1;
      const indexC = indices ? indices.getX(triangleOffset + 2) : triangleOffset + 2;
      a.fromBufferAttribute(sourcePositions, indexA);
      b.fromBufferAttribute(sourcePositions, indexB);
      c.fromBufferAttribute(sourcePositions, indexC);
      normalA.fromBufferAttribute(sourceNormals, indexA);
      normalB.fromBufferAttribute(sourceNormals, indexB);
      normalC.fromBufferAttribute(sourceNormals, indexC);

      for (let sample = 0; sample < samplesPerTriangle; sample += 1) {
        const rootRandom = Math.sqrt(random());
        const weightA = 1 - rootRandom;
        const weightB = rootRandom * (1 - random());
        const weightC = 1 - weightA - weightB;
        point.copy(a).multiplyScalar(weightA)
          .addScaledVector(b, weightB).addScaledVector(c, weightC);
        normal.copy(normalA).multiplyScalar(weightA)
          .addScaledVector(normalB, weightB).addScaledVector(normalC, weightC).normalize();
        const pointIndex = triangle * samplesPerTriangle + sample;
        const offset = pointIndex * 3;
        point.toArray(sampledPositions, offset);
        sampledColors[offset] = sourceColors.getX(indexA) * weightA
          + sourceColors.getX(indexB) * weightB + sourceColors.getX(indexC) * weightC;
        sampledColors[offset + 1] = sourceColors.getY(indexA) * weightA
          + sourceColors.getY(indexB) * weightB + sourceColors.getY(indexC) * weightC;
        sampledColors[offset + 2] = sourceColors.getZ(indexA) * weightA
          + sourceColors.getZ(indexB) * weightB + sourceColors.getZ(indexC) * weightC;
        normal.toArray(sampledNormals, offset);
        sampledSeeds[pointIndex] = random();
      }
    }

    const pointGeometry = new THREE.BufferGeometry();
    pointGeometry.setAttribute("position", new THREE.BufferAttribute(sampledPositions, 3));
    pointGeometry.setAttribute("color", new THREE.BufferAttribute(sampledColors, 3));
    pointGeometry.setAttribute("normal", new THREE.BufferAttribute(sampledNormals, 3));
    pointGeometry.setAttribute("aSeed", new THREE.BufferAttribute(sampledSeeds, 1));
    pointGeometry.computeBoundingSphere();

    const points = new THREE.Points(pointGeometry, pointMaterial);
    points.position.copy(mesh.position);
    points.quaternion.copy(mesh.quaternion);
    points.scale.copy(mesh.scale);
    points.matrix.copy(mesh.matrix);
    points.matrixAutoUpdate = mesh.matrixAutoUpdate;
    points.renderOrder = 1;
    mesh.parent.add(points);
    mesh.material = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: initialIntroScatter ? 0 : 0.18,
      depthWrite: false,
    });
    detailMaterials.push(mesh.material);
  });
  head.position.sub(center);

  const model = new THREE.Group();
  model.add(head);
  const baseYaw = Math.PI - THREE.MathUtils.degToRad(15);
  model.rotation.y = baseYaw;
  scene.add(model);

  const resize = () => {
    const { width, height } = hero.getBoundingClientRect();
    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);

    const cameraHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const cameraWidth = cameraHeight * camera.aspect;
    const scale = Math.min(3.0 / size.y, (cameraWidth * 0.95) / size.x);
    model.scale.setScalar(scale);
    pointMaterial.uniforms.uPixelScale.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y
      / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    pointMaterial.uniforms.uAspect.value = camera.aspect;
    requestRender();
  };

  let renderFrame = 0;
  const requestRender = () => {
    if (renderFrame) return;
    renderFrame = window.requestAnimationFrame(() => {
      renderFrame = 0;
      renderer.render(scene, camera);
    });
  };

  resize();
  window.addEventListener("resize", resize, { passive: true });

  if (reduceMotion) return;

  let animationFrame = 0;
  let lastFrame = 0;
  let scatterTarget = 0;
  let targetYaw = baseYaw;
  let targetPitch = 0;
  const pointerTarget = new THREE.Vector2(3, 3);
  const animate = (timestamp) => {
    if (timestamp - lastFrame >= 1000 / 30) {
      const delta = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.1) : 1 / 30;
      lastFrame = timestamp;
      const pointerEase = 1 - Math.exp(-delta / 0.3);
      const rotationEase = 1 - Math.exp(-delta / 0.55);
      const scatterEase = 1 - Math.exp(-delta / (scatterTarget === 0 ? 1 : 0.3));
      pointMaterial.uniforms.uTime.value += delta;
      pointMaterial.uniforms.uPointer.value.lerp(pointerTarget, pointerEase);
      pointMaterial.uniforms.uScatter.value += (scatterTarget - pointMaterial.uniforms.uScatter.value) * scatterEase;
      model.rotation.y += (targetYaw - model.rotation.y) * rotationEase;
      model.rotation.x += (targetPitch - model.rotation.x) * rotationEase;

      const introScatter = pointMaterial.uniforms.uIntroScatter;
      const introProgress = 1 - introScatter.value / initialIntroScatter;
      const introTailProgress = THREE.MathUtils.clamp((introProgress - 0.75) / 0.25, 0, 1);
      const introSettleDuration = 0.85 - introTailProgress * 0.25;
      introScatter.value *= Math.exp(-delta / introSettleDuration);
      if (introScatter.value < 0.005) introScatter.value = 0;
      const detailProgress = 1 - introScatter.value / initialIntroScatter;
      detailMaterials.forEach((material) => {
        material.opacity = 0.18 * detailProgress;
      });
      renderer.render(scene, camera);
    }
    animationFrame = window.requestAnimationFrame(animate);
  };
  animationFrame = window.requestAnimationFrame(animate);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    } else if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(animate);
    }
  });

  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const horizontalPosition = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const verticalPosition = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
    targetYaw = baseYaw + (0.5 - horizontalPosition) * 0.7;
    targetPitch = (verticalPosition - 0.5) * 0.3;
    pointerTarget.set(horizontalPosition * 2 - 1, 1 - verticalPosition * 2);
    scatterTarget = 0.18;
    requestRender();
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    targetYaw = baseYaw;
    targetPitch = 0;
    scatterTarget = 0;
    requestRender();
  }, { passive: true });
}
