import * as THREE from 'three';
import { createVizShell } from './_lib/player';
import { createThreeStage } from './_lib/three-stage';
import type { VizPalette } from './_lib/theme';
import type { VizContext, VizModule, VizStep } from './_lib/types';
import {
  createUnityAxesGizmo,
  setUnityEulerDeg,
  setUnityPos,
  threeWorldToUnity,
} from './_lib/unity-coords';

const STEPS: readonly VizStep[] = [
  {
    title: '時計の親子構造（Hierarchy）',
    body: 'Clock の子に、盤面・目盛り・針を回す中心の軸（Pivot）を置きます。この図では、X は右、Y は上、Z は奥へ増えます。この向きの組み合わせを左手系と呼びます。',
  },
  {
    title: 'Pivot を回して針を動かす',
    body: '時計の中心に置いた Pivot を Z 軸まわりに回すと、子の針も回ります。正面（-Z 側）から見ると、角度を増やす向きは反時計回りです。時計回りには負の角度を使い、秒針なら 1 秒につき -6° 回します。',
  },
  {
    title: '親を回すと子が付いて回る',
    body: '親の Clock を Y 軸まわりに回すと、盤面も 3 本の針も付いて回ります。親から見た子の位置をローカル座標と呼びます。その値を変えなくても、親を回せば子もシーン内での位置や向きが変わります。',
  },
  {
    title: 'ローカル座標とワールド座標の違い',
    body: '橙色の球は、SecondsPivot から見ると上に 1.35 離れた位置にあります。これがローカル座標 (0.00, 1.35, 0.00) です。シーン全体の原点から見た位置をワールド座標と呼びます。親や軸が回ると、球のワールド座標は変わります。',
  },
  {
    title: '3 つの角度（Euler 角）で回して確かめる',
    body: 'X・Y・Z の各軸まわりの角度で向きを指定する方法を Euler 角と呼びます。Quaternion.Euler(x, y, z) に、その 3 つの角度を渡します。たとえば (0, 0, -90) は Z 軸まわりに -90° 回す指定です。スライダーを動かし、球の位置の変化を確かめましょう。',
  },
];

function buildFallbackSvg(palette: VizPalette, seconds: number): string {
  const accent = palette.accent;
  const muted = palette.muted;
  const text = palette.text;
  const border = palette.border;
  const surface = palette.surface;
  const secAngle = Math.round(seconds) * 6;
  const rad = ((secAngle - 90) * Math.PI) / 180;
  const sx = 140 + Math.cos(rad) * 58;
  const sy = 118 + Math.sin(rad) * 58;

  return `<svg class="uviz-svg" viewBox="0 0 560 236" role="img" aria-label="時計の親子関係とローカル座標・ワールド座標の概念図">
    <rect x="0" y="0" width="560" height="236" fill="${palette.canvasBg}" />
    <circle cx="140" cy="118" r="78" fill="${surface}" stroke="${border}" stroke-width="3" />
    <line x1="140" y1="118" x2="140" y2="66" stroke="${text}" stroke-width="6" stroke-linecap="round" />
    <line x1="140" y1="118" x2="184" y2="96" stroke="${muted}" stroke-width="4" stroke-linecap="round" />
    <line x1="140" y1="118" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}" stroke="${palette.coral}" stroke-width="3" stroke-linecap="round" />
    <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="5" fill="${palette.coral}" />
    <circle cx="140" cy="118" r="5" fill="${accent}" />
    <text x="140" y="216" text-anchor="middle" font-size="13" font-weight="700" fill="${text}">Clock（親）と 3 本の Pivot（子）</text>
    <g font-size="13" fill="${text}">
      <rect x="258" y="24" width="276" height="44" rx="8" fill="${surface}" stroke="${accent}" stroke-width="2" />
      <text x="272" y="51" font-weight="700">Clock（親）: localRotation = Euler(x, y, 0)</text>
      <line x1="290" y1="68" x2="290" y2="188" stroke="${border}" stroke-width="2" />
      <line x1="290" y1="100" x2="314" y2="100" stroke="${border}" stroke-width="2" />
      <rect x="314" y="82" width="220" height="36" rx="8" fill="${surface}" stroke="${border}" />
      <text x="326" y="105">HoursPivot → HoursArm (-30°/時)</text>
      <line x1="290" y1="144" x2="314" y2="144" stroke="${border}" stroke-width="2" />
      <rect x="314" y="126" width="220" height="36" rx="8" fill="${surface}" stroke="${border}" />
      <text x="326" y="149">MinutesPivot → MinutesArm (-6°/分)</text>
      <line x1="290" y1="188" x2="314" y2="188" stroke="${border}" stroke-width="2" />
      <rect x="314" y="170" width="220" height="36" rx="8" fill="${surface}" stroke="${palette.coral}" stroke-width="2" />
      <text x="326" y="193">SecondsPivot → SecondsArm (-6°/秒)</text>
    </g>
  </svg>`;
}

const title = '親子関係と座標系（時計の Transform）';
const summary =
  '時計を回して、親の Clock と子の針が一緒に動く様子を見ます。親から見た位置（ローカル座標）と、シーン全体での位置（ワールド座標）を比べます。';

function mount(
  el: HTMLElement,
  ctx: VizContext,
  props?: Record<string, unknown>,
): () => void {
  let stepIndex = 0;
  let parentRotX = 0;
  let parentRotY = 0;
  let secondsValue = 12;
  let manualOverride = false;
  let animTime = 0;

  let stage: ReturnType<typeof createThreeStage> | null = null;
  let readoutParentEl: HTMLElement;
  let readoutLocalEl: HTMLElement;
  let readoutWorldEl: HTMLElement;

  let parentYRange: HTMLInputElement;
  let parentYVal: HTMLElement;
  let parentXRange: HTMLInputElement;
  let parentXVal: HTMLElement;
  let secRange: HTMLInputElement;
  let secVal: HTMLElement;

  let clockRoot: THREE.Group | null = null;
  let hoursPivot: THREE.Group | null = null;
  let minutesPivot: THREE.Group | null = null;
  let secondsPivot: THREE.Group | null = null;
  let tipMarker: THREE.Mesh | null = null;
  let eulerRingsGroup: THREE.Group | null = null;
  let worldAxes: ReturnType<typeof createUnityAxesGizmo> | null = null;
  let localAxes: ReturnType<typeof createUnityAxesGizmo> | null = null;

  let faceMat: THREE.MeshStandardMaterial | null = null;
  let rimMat: THREE.MeshStandardMaterial | null = null;
  let tickMat: THREE.MeshStandardMaterial | null = null;
  let tick12Mat: THREE.MeshStandardMaterial | null = null;
  let hourMat: THREE.MeshStandardMaterial | null = null;
  let minMat: THREE.MeshStandardMaterial | null = null;
  let secMat: THREE.MeshStandardMaterial | null = null;
  let tipMat: THREE.MeshStandardMaterial | null = null;
  let ringXMat: THREE.MeshBasicMaterial | null = null;
  let ringYMat: THREE.MeshBasicMaterial | null = null;
  let ringZMat: THREE.MeshBasicMaterial | null = null;

  const worldVec = new THREE.Vector3();

  function formatNum(n: number): string {
    const cleaned = Math.abs(n) < 0.005 ? 0 : n;
    return cleaned.toFixed(2);
  }

  function syncSliders(): void {
    parentYRange.value = String(Math.round(parentRotY));
    parentYVal.textContent = `${Math.round(parentRotY)}°`;
    parentXRange.value = String(Math.round(parentRotX));
    parentXVal.textContent = `${Math.round(parentRotX)}°`;
    secRange.value = String(Math.round(secondsValue));
    const displayedSeconds = Math.round(secondsValue);
    secVal.textContent = `${displayedSeconds}秒 (${-6 * displayedSeconds}°)`;
  }

  function applyTransforms(): void {
    const seconds = Math.round(secondsValue);
    const hours = 10 + seconds / 3600;
    const minutes = 10 + seconds / 60;

    if (clockRoot && hoursPivot && minutesPivot && secondsPivot) {
      setUnityEulerDeg(clockRoot, parentRotX, parentRotY, 0);
      setUnityEulerDeg(hoursPivot, 0, 0, -30 * hours);
      setUnityEulerDeg(minutesPivot, 0, 0, -6 * minutes);
      setUnityEulerDeg(secondsPivot, 0, 0, -6 * seconds);

      if (eulerRingsGroup) {
        eulerRingsGroup.visible = stepIndex === 4;
      }
      if (localAxes) {
        localAxes.group.visible = stepIndex >= 2;
      }
      if (tipMarker) {
        const highlight = stepIndex >= 3;
        tipMarker.scale.setScalar(highlight ? 1.35 : 0.85);
      }

      clockRoot.updateMatrixWorld(true);
      if (tipMarker) {
        tipMarker.getWorldPosition(worldVec);
        const [wx, wy, wz] = threeWorldToUnity(worldVec);
        readoutWorldEl.textContent = `秒針先端 World: (${formatNum(wx)}, ${formatNum(wy)}, ${formatNum(wz)})`;
      }
    } else {
      // Fallback approximate world readout
      const rzRad = (-6 * seconds * Math.PI) / 180;
      const ly = 1.35;
      const lx = -Math.sin(rzRad) * ly;
      const lyy = Math.cos(rzRad) * ly;
      const ryRad = (parentRotY * Math.PI) / 180;
      const wx = lx * Math.cos(ryRad);
      const wz = -lx * Math.sin(ryRad);
      readoutWorldEl.textContent = `秒針先端 World: (${formatNum(wx)}, ${formatNum(lyy)}, ${formatNum(wz)})`;
    }

    readoutParentEl.textContent = `親 Clock Euler: (${Math.round(parentRotX)}°, ${Math.round(parentRotY)}°, 0°)`;
    readoutLocalEl.textContent = '秒針先端 Local: (0.00, 1.35, 0.00)';
  }

  function applyStepPreset(idx: number): void {
    stepIndex = idx;
    manualOverride = false;
    animTime = 0;

    if (idx === 0) {
      parentRotX = 0;
      parentRotY = 0;
      secondsValue = 0;
      stage?.setCamera([0.8, 0.7, 5.9], [0, 0, 0]);
    } else if (idx === 1) {
      parentRotX = 0;
      parentRotY = 0;
      secondsValue = 15;
      stage?.setCamera([0.5, 0.5, 5.8], [0, 0, 0]);
    } else if (idx === 2) {
      parentRotX = 0;
      parentRotY = 38;
      secondsValue = 18;
      stage?.setCamera([2.6, 1.35, 5.5], [0, 0, 0]);
    } else if (idx === 3) {
      parentRotX = -15;
      parentRotY = 42;
      secondsValue = 22;
      stage?.setCamera([2.8, 1.45, 5.5], [0, 0, 0]);
    } else {
      parentRotX = -18;
      parentRotY = 30;
      secondsValue = 10;
      stage?.setCamera([2.9, 1.75, 5.6], [0, 0, 0]);
    }

    syncSliders();
    applyTransforms();
    stage?.requestRender();
    stage?.updateFallback();
  }

  const shell = createVizShell(el, ctx, {
    title,
    summary,
    steps: STEPS,
    onStepChange: applyStepPreset,
    onThemeChange(palette) {
      stage?.setTheme(palette);
      worldAxes?.updateTheme(palette);
      localAxes?.updateTheme(palette);
      if (faceMat && rimMat && tickMat && tick12Mat && hourMat && minMat && secMat && tipMat) {
        faceMat.color.setHex(palette.theme === 'dark' ? 0x1e2636 : 0xffffff);
        rimMat.color.setHex(palette.theme === 'dark' ? 0x475569 : 0x94a3b8);
        tickMat.color.setHex(palette.theme === 'dark' ? 0x94a3b8 : 0x475569);
        tick12Mat.color.setHex(palette.accentHex);
        hourMat.color.setHex(palette.theme === 'dark' ? 0xe2e8f0 : 0x1e293b);
        minMat.color.setHex(palette.theme === 'dark' ? 0x93c5fd : 0x2563eb);
        secMat.color.setHex(palette.coralHex);
        tipMat.color.setHex(palette.amberHex);
      }
      if (ringXMat && ringYMat && ringZMat) {
        ringXMat.color.setHex(palette.axisXHex);
        ringYMat.color.setHex(palette.axisYHex);
        ringZMat.color.setHex(palette.axisZHex);
      }
      stage?.requestRender();
    },
  });

  // Interactive sliders in toolbar
  function createSliderControl(
    labelText: string,
    min: number,
    max: number,
    value: number,
    onInput: (val: number) => void,
  ): { input: HTMLInputElement; valEl: HTMLElement } {
    const group = document.createElement('label');
    group.className = 'uviz-label';

    const nameSpan = document.createElement('span');
    nameSpan.textContent = labelText;

    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'uviz-range';
    input.min = String(min);
    input.max = String(max);
    input.value = String(value);

    const valEl = document.createElement('span');
    valEl.className = 'uviz-chip-code';

    input.addEventListener('input', () => {
      manualOverride = true;
      onInput(Number(input.value));
      syncSliders();
      applyTransforms();
      stage?.requestRender();
      stage?.updateFallback();
    });

    group.append(nameSpan, input, valEl);
    shell.toolbar.appendChild(group);
    return { input, valEl };
  }

  const yCtrl = createSliderControl('親 Y 回転:', -60, 60, 0, (v) => {
    parentRotY = v;
  });
  parentYRange = yCtrl.input;
  parentYVal = yCtrl.valEl;

  const xCtrl = createSliderControl('親 X 回転:', -45, 45, 0, (v) => {
    parentRotX = v;
  });
  parentXRange = xCtrl.input;
  parentXVal = xCtrl.valEl;

  const sCtrl = createSliderControl('秒針:', 0, 60, 12, (v) => {
    secondsValue = v;
  });
  secRange = sCtrl.input;
  secVal = sCtrl.valEl;

  // Readout chips
  readoutParentEl = document.createElement('span');
  readoutParentEl.className = 'uviz-chip uviz-chip-code';
  readoutLocalEl = document.createElement('span');
  readoutLocalEl.className = 'uviz-chip uviz-chip-code';
  readoutWorldEl = document.createElement('span');
  readoutWorldEl.className = 'uviz-chip uviz-chip-code';
  shell.readout.append(readoutParentEl, readoutLocalEl, readoutWorldEl);

  const initPalette = shell.getPalette();

  stage = createThreeStage(shell.stage, ctx, {
    headerActions: shell.headerActions,
    palette: initPalette,
    cameraPosition: [0.8, 0.7, 5.2],
    cameraTarget: [0, 0, 0],
    continuous: !ctx.reducedMotion,
    forceFallback: props?.forceFallback === true,
    fallbackSvg: (palette) => buildFallbackSvg(palette, secondsValue),
    onFrame(dt) {
      if (dt <= 0 || manualOverride) return;
      animTime += dt;
      if (stepIndex === 1) {
        secondsValue = (secondsValue + dt * 4) % 60;
        syncSliders();
        applyTransforms();
      } else if (stepIndex === 2) {
        parentRotY = Math.sin(animTime * 0.9) * 45;
        secondsValue = (secondsValue + dt * 3) % 60;
        syncSliders();
        applyTransforms();
      } else if (stepIndex === 3) {
        parentRotY = Math.sin(animTime * 0.7) * 42;
        secondsValue = (secondsValue + dt * 5) % 60;
        syncSliders();
        applyTransforms();
      } else if (stepIndex === 4) {
        secondsValue = (secondsValue + dt * 2.5) % 60;
        syncSliders();
        applyTransforms();
      }
    },
  });

  if (stage.scene) {
    const scene = stage.scene;

    // World axes (slightly offset to bottom-left so they stay easy to read)
    worldAxes = createUnityAxesGizmo(1.3, initPalette, 'W');
    setUnityPos(worldAxes.group, -2.15, -1.25, 0);
    scene.add(worldAxes.group);

    // Clock parent GameObject
    clockRoot = new THREE.Group();
    scene.add(clockRoot);

    faceMat = new THREE.MeshStandardMaterial({
      color: initPalette.theme === 'dark' ? 0x1e2636 : 0xffffff,
      roughness: 0.55,
      metalness: 0.05,
    });
    rimMat = new THREE.MeshStandardMaterial({
      color: initPalette.theme === 'dark' ? 0x475569 : 0x94a3b8,
      roughness: 0.4,
      metalness: 0.3,
    });
    tickMat = new THREE.MeshStandardMaterial({
      color: initPalette.theme === 'dark' ? 0x94a3b8 : 0x475569,
      roughness: 0.4,
    });
    tick12Mat = new THREE.MeshStandardMaterial({
      color: initPalette.accentHex,
      roughness: 0.35,
    });
    hourMat = new THREE.MeshStandardMaterial({
      color: initPalette.theme === 'dark' ? 0xe2e8f0 : 0x1e293b,
      roughness: 0.35,
    });
    minMat = new THREE.MeshStandardMaterial({
      color: initPalette.theme === 'dark' ? 0x93c5fd : 0x2563eb,
      roughness: 0.35,
    });
    secMat = new THREE.MeshStandardMaterial({
      color: initPalette.coralHex,
      roughness: 0.3,
    });
    tipMat = new THREE.MeshStandardMaterial({
      color: initPalette.amberHex,
      roughness: 0.25,
      emissive: 0x331c00,
    });

    // Face cylinder aligned along Z (front faces -Z_unity = +Z_three)
    const faceGeo = new THREE.CylinderGeometry(1.65, 1.65, 0.14, 48);
    faceGeo.rotateX(Math.PI / 2);
    const faceMesh = new THREE.Mesh(faceGeo, faceMat);
    clockRoot.add(faceMesh);

    const rimGeo = new THREE.TorusGeometry(1.66, 0.07, 16, 48);
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    clockRoot.add(rimMesh);

    // 12 hour markers
    const tickGeo = new THREE.BoxGeometry(0.08, 0.24, 0.06);
    const tick12Geo = new THREE.BoxGeometry(0.14, 0.3, 0.08);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(i === 0 ? tick12Geo : tickGeo, i === 0 ? tick12Mat : tickMat);
      const r = 1.38;
      // Front face of clock is at Unity z = -0.10 (toward camera)
      setUnityPos(tick, Math.sin(angle) * r, Math.cos(angle) * r, -0.1);
      setUnityEulerDeg(tick, 0, 0, -i * 30);
      clockRoot.add(tick);
    }

    // Center pin
    const pinMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), rimMat);
    setUnityPos(pinMesh, 0, 0, -0.2);
    clockRoot.add(pinMesh);

    // HoursPivot -> HoursArm
    hoursPivot = new THREE.Group();
    setUnityPos(hoursPivot, 0, 0, -0.14);
    const hoursArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.06), hourMat);
    setUnityPos(hoursArm, 0, 0.38, 0);
    hoursPivot.add(hoursArm);
    clockRoot.add(hoursPivot);

    // MinutesPivot -> MinutesArm
    minutesPivot = new THREE.Group();
    setUnityPos(minutesPivot, 0, 0, -0.2);
    const minutesArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.05), minMat);
    setUnityPos(minutesArm, 0, 0.54, 0);
    minutesPivot.add(minutesArm);
    clockRoot.add(minutesPivot);

    // SecondsPivot -> SecondsArm + tipMarker
    secondsPivot = new THREE.Group();
    setUnityPos(secondsPivot, 0, 0, -0.26);
    const secondsArm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.48, 0.04), secMat);
    setUnityPos(secondsArm, 0, 0.62, 0);
    tipMarker = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), tipMat);
    setUnityPos(tipMarker, 0, 1.35, 0);
    secondsPivot.add(secondsArm, tipMarker);
    clockRoot.add(secondsPivot);

    // Local axes attached to Clock parent
    localAxes = createUnityAxesGizmo(1.9, initPalette, 'L');
    clockRoot.add(localAxes.group);

    // Euler axis rings (X=Red, Y=Green, Z=Blue) shown in Step 5
    eulerRingsGroup = new THREE.Group();
    ringXMat = new THREE.MeshBasicMaterial({ color: initPalette.axisXHex, transparent: true, opacity: 0.75 });
    ringYMat = new THREE.MeshBasicMaterial({ color: initPalette.axisYHex, transparent: true, opacity: 0.75 });
    ringZMat = new THREE.MeshBasicMaterial({ color: initPalette.axisZHex, transparent: true, opacity: 0.75 });

    const ringX = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.02, 10, 48), ringXMat);
    ringX.rotation.y = Math.PI / 2;
    const ringY = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.02, 10, 48), ringYMat);
    ringY.rotation.x = Math.PI / 2;
    const ringZ = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.02, 10, 48), ringZMat);

    eulerRingsGroup.add(ringX, ringY, ringZ);
    clockRoot.add(eulerRingsGroup);
  }

  applyStepPreset(0);

  return () => {
    stage?.dispose();
    shell.destroy();
  };
}

export default { title, summary, mount } satisfies VizModule;
