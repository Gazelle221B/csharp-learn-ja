import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { VizPalette } from './theme';
import type { VizContext } from './types';

export interface ThreeStageOptions {
  headerActions: HTMLElement;
  palette: VizPalette;
  cameraPosition: [number, number, number];
  cameraTarget?: [number, number, number];
  fov?: number;
  continuous?: boolean;
  autoOrbitSpeed?: number;
  forceFallback?: boolean;
  fallbackSvg: (palette: VizPalette) => string;
  onFrame?: (dt: number, elapsed: number) => void;
}

export interface ThreeStage {
  isFallback: boolean;
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  controls: OrbitControls | null;
  setTheme(palette: VizPalette): void;
  setCamera(pos: [number, number, number], target?: [number, number, number]): void;
  requestRender(): void;
  setContinuous(active: boolean): void;
  updateFallback(): void;
  dispose(): void;
}

function disposeObject3D(obj: THREE.Object3D): void {
  const anyObj = obj as unknown as {
    geometry?: THREE.BufferGeometry;
    material?: THREE.Material | THREE.Material[];
  };
  if (anyObj.geometry) {
    anyObj.geometry.dispose();
  }
  const mats = anyObj.material
    ? Array.isArray(anyObj.material)
      ? anyObj.material
      : [anyObj.material]
    : [];
  for (const mat of mats) {
    for (const val of Object.values(mat)) {
      if (val instanceof THREE.Texture) {
        val.dispose();
      }
    }
    mat.dispose();
  }
}

export function createThreeStage(
  stageEl: HTMLElement,
  ctx: VizContext,
  options: ThreeStageOptions,
): ThreeStage {
  let currentPalette = options.palette;
  let disposed = false;

  const renderFallback = (): void => {
    stageEl.replaceChildren();
    stageEl.classList.add('uviz-stage-auto');
    const wrap = document.createElement('div');
    wrap.innerHTML = options.fallbackSvg(currentPalette);
    const note = document.createElement('div');
    note.className = 'uviz-fallback-note';
    note.textContent = 'WebGL が利用できない環境のため、静止図(SVG)で表示しています。下の段階操作で解説を進められます。';
    stageEl.append(wrap, note);
  };

  let renderer: THREE.WebGLRenderer | null = null;
  if (!options.forceFallback) {
    try {
      const testRenderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'default',
      });
      if (testRenderer.getContext()) {
        renderer = testRenderer;
      } else {
        testRenderer.dispose();
      }
    } catch {
      renderer = null;
    }
  }

  if (!renderer) {
    renderFallback();
    return {
      isFallback: true,
      scene: null,
      camera: null,
      controls: null,
      setTheme(palette: VizPalette) {
        currentPalette = palette;
        if (!disposed) renderFallback();
      },
      setCamera() {
        // no-op in fallback
      },
      requestRender() {
        // no-op in fallback
      },
      setContinuous() {
        // no-op in fallback
      },
      updateFallback() {
        if (!disposed) renderFallback();
      },
      dispose() {
        disposed = true;
        stageEl.replaceChildren();
      },
    };
  }

  stageEl.replaceChildren();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const canvas = renderer.domElement;
  canvas.style.pointerEvents = 'none';
  canvas.style.touchAction = 'pan-y';
  stageEl.appendChild(canvas);

  const badge = document.createElement('div');
  badge.className = 'uviz-stage-badge';
  badge.textContent = 'Unity 座標系（左手系・Y上・Z奥）';
  stageEl.appendChild(badge);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(currentPalette.canvasBgHex);

  const initWidth = Math.max(stageEl.clientWidth || 320, 1);
  const initHeight = Math.max(stageEl.clientHeight || 280, 1);
  renderer.setSize(initWidth, initHeight, false);

  const camera = new THREE.PerspectiveCamera(
    options.fov ?? 42,
    initWidth / initHeight,
    0.1,
    100,
  );
  const defaultCamPos = new THREE.Vector3(...options.cameraPosition);
  const defaultCamTarget = new THREE.Vector3(...(options.cameraTarget ?? [0, 0, 0]));
  camera.position.copy(defaultCamPos);
  camera.lookAt(defaultCamTarget);

  const ambientLight = new THREE.AmbientLight(0xffffff, currentPalette.theme === 'dark' ? 0.65 : 0.78);
  const dirLight = new THREE.DirectionalLight(0xffffff, currentPalette.theme === 'dark' ? 1.15 : 1.05);
  dirLight.position.set(5, 8, 6);
  const rimLight = new THREE.DirectionalLight(0x93c5fd, currentPalette.theme === 'dark' ? 0.45 : 0.3);
  rimLight.position.set(-5, -3, -6);
  scene.add(ambientLight, dirLight, rimLight);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(defaultCamTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 1.5;
  controls.maxDistance = 24;
  controls.enabled = false;
  controls.update();

  // Camera controls buttons in headerActions (tap target >= 44px)
  let orbitEnabled = false;
  const orbitBtn = document.createElement('button');
  orbitBtn.type = 'button';
  orbitBtn.className = 'uviz-btn';
  orbitBtn.textContent = '視点を動かす';
  orbitBtn.setAttribute('aria-pressed', 'false');
  orbitBtn.setAttribute('aria-label', '3D 視点のドラッグ操作を切り替える');

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'uviz-btn';
  resetBtn.textContent = '視点リセット';
  resetBtn.setAttribute('aria-label', 'カメラ視点を初期位置に戻す');
  resetBtn.style.display = 'none';

  options.headerActions.append(orbitBtn, resetBtn);

  let isIntersecting = true;
  let isTabVisible = document.visibilityState !== 'hidden';
  let continuous = options.continuous ?? !ctx.reducedMotion;
  let needsRender = true;
  let rafId: number | null = null;
  let lastTime = performance.now();
  let elapsed = 0;

  function shouldRunLoop(): boolean {
    if (disposed) return false;
    if (!isIntersecting || !isTabVisible) return false;
    return continuous || orbitEnabled || needsRender;
  }

  function startLoopIfNeeded(): void {
    if (rafId !== null || !shouldRunLoop()) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop(): void {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function tick(now: number): void {
    rafId = null;
    if (disposed || !renderer) return;
    if (!isIntersecting || !isTabVisible) return;

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (continuous && !ctx.reducedMotion) {
      elapsed += dt;
      if (options.autoOrbitSpeed && !orbitEnabled) {
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), options.autoOrbitSpeed * dt);
        camera.position.copy(controls.target).add(offset);
        camera.lookAt(controls.target);
      }
    }

    options.onFrame?.(ctx.reducedMotion ? 0 : dt, elapsed);

    if (orbitEnabled) {
      controls.update();
    }

    renderer.render(scene, camera);
    needsRender = false;

    if (continuous && !ctx.reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    } else if (orbitEnabled) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function requestRender(): void {
    if (disposed) return;
    needsRender = true;
    startLoopIfNeeded();
  }

  function setOrbitEnabled(enabled: boolean): void {
    orbitEnabled = enabled;
    controls.enabled = enabled;
    canvas.style.pointerEvents = enabled ? 'auto' : 'none';
    canvas.style.touchAction = enabled ? 'none' : 'pan-y';
    canvas.style.cursor = enabled ? 'grab' : 'default';
    orbitBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    orbitBtn.textContent = enabled ? '視点操作を終了' : '視点を動かす';
    resetBtn.style.display = enabled ? 'inline-flex' : 'none';
    badge.textContent = enabled
      ? '視点操作中（ドラッグで回転・拡大縮小可）'
      : 'Unity 座標系（左手系・Y上・Z奥）';
    if (enabled) {
      startLoopIfNeeded();
    } else {
      requestRender();
    }
  }

  orbitBtn.addEventListener('click', () => {
    setOrbitEnabled(!orbitEnabled);
  });

  resetBtn.addEventListener('click', () => {
    camera.position.copy(defaultCamPos);
    controls.target.copy(defaultCamTarget);
    camera.lookAt(defaultCamTarget);
    controls.update();
    requestRender();
  });

  const onControlsChange = (): void => {
    if (orbitEnabled && !disposed) {
      requestRender();
    }
  };
  controls.addEventListener('change', onControlsChange);

  const onVisibilityChange = (): void => {
    isTabVisible = document.visibilityState !== 'hidden';
    if (!isTabVisible) {
      stopLoop();
    } else {
      needsRender = true;
      startLoopIfNeeded();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  let intersectionObserver: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        isIntersecting = entry.isIntersecting;
        if (!isIntersecting) {
          stopLoop();
        } else {
          needsRender = true;
          startLoopIfNeeded();
        }
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(stageEl);
  }

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      if (disposed || !renderer) return;
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const w = Math.max(Math.floor(rect.width), 1);
      const h = Math.max(Math.floor(rect.height), 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(stageEl);
  }

  // Initial synchronous render so first paint is never blank
  options.onFrame?.(0, 0);
  renderer.render(scene, camera);
  startLoopIfNeeded();

  return {
    isFallback: false,
    scene,
    camera,
    controls,
    setTheme(palette: VizPalette) {
      currentPalette = palette;
      scene.background = new THREE.Color(palette.canvasBgHex);
      ambientLight.intensity = palette.theme === 'dark' ? 0.65 : 0.78;
      dirLight.intensity = palette.theme === 'dark' ? 1.15 : 1.05;
      rimLight.intensity = palette.theme === 'dark' ? 0.45 : 0.3;
      requestRender();
    },
    setCamera(pos: [number, number, number], target?: [number, number, number]) {
      defaultCamPos.set(...pos);
      if (target) {
        defaultCamTarget.set(...target);
      }
      if (!orbitEnabled) {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultCamTarget);
        camera.lookAt(defaultCamTarget);
        controls.update();
      }
      requestRender();
    },
    requestRender,
    setContinuous(active: boolean) {
      continuous = active;
      if (active) {
        startLoopIfNeeded();
      }
    },
    updateFallback() {
      // no-op when WebGL active
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stopLoop();
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      orbitBtn.remove();
      resetBtn.remove();

      scene.traverse((obj) => {
        disposeObject3D(obj);
      });
      scene.clear();

      if (renderer) {
        let loseContextExt: WEBGL_lose_context | null = null;
        try {
          const gl = renderer.getContext();
          if (gl && !gl.isContextLost()) {
            loseContextExt = gl.getExtension('WEBGL_lose_context');
          }
        } catch {
          loseContextExt = null;
        }
        renderer.dispose();
        try {
          loseContextExt?.loseContext();
        } catch {
          // ignore
        }
        renderer.domElement.remove();
        renderer = null;
      }
      stageEl.replaceChildren();
    },
  };
}
