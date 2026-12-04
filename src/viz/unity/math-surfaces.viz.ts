import * as THREE from 'three';
import { createVizShell } from './_lib/player';
import { createThreeStage } from './_lib/three-stage';
import type { VizPalette } from './_lib/theme';
import type { VizContext, VizModule, VizStep } from './_lib/types';
import { createUnityAxesGizmo } from './_lib/unity-coords';

type SurfaceId = 'Wave' | 'MultiWave' | 'Ripple' | 'Sphere' | 'Torus';

interface SurfaceDef {
  id: SurfaceId;
  label: string;
  formula: string;
  eval(u: number, v: number, t: number, out: [number, number, number]): void;
}

const PI = Math.PI;

const SURFACES: readonly SurfaceDef[] = [
  {
    id: 'Wave',
    label: 'Wave',
    formula: 'x = u,  y = sin(π(u + v + t)),  z = v',
    eval(u, v, t, out) {
      out[0] = u;
      out[1] = Math.sin(PI * (u + v + t));
      out[2] = v;
    },
  },
  {
    id: 'MultiWave',
    label: 'MultiWave',
    formula: 'y = [sin(π(u+0.5t)) + 0.5sin(2π(v+t)) + sin(π(u+v+0.25t))] / 2.5',
    eval(u, v, t, out) {
      let y = Math.sin(PI * (u + 0.5 * t));
      y += 0.5 * Math.sin(2 * PI * (v + t));
      y += Math.sin(PI * (u + v + 0.25 * t));
      out[0] = u;
      out[1] = y / 2.5;
      out[2] = v;
    },
  },
  {
    id: 'Ripple',
    label: 'Ripple',
    formula: 'd = √(u² + v²),  y = sin(π(4d - t)) / (1 + 10d)',
    eval(u, v, t, out) {
      const d = Math.sqrt(u * u + v * v);
      out[0] = u;
      out[1] = Math.sin(PI * (4 * d - t)) / (1 + 10 * d);
      out[2] = v;
    },
  },
  {
    id: 'Sphere',
    label: 'Sphere',
    formula: 'r = 0.9 + 0.1sin(π(6u+4v+t)), s = r·cos(0.5πv), p = (s·sin(πu), r·sin(0.5πv), s·cos(πu))',
    eval(u, v, t, out) {
      const r = 0.9 + 0.1 * Math.sin(PI * (6 * u + 4 * v + t));
      const s = r * Math.cos(0.5 * PI * v);
      out[0] = s * Math.sin(PI * u);
      out[1] = r * Math.sin(0.5 * PI * v);
      out[2] = s * Math.cos(PI * u);
    },
  },
  {
    id: 'Torus',
    label: 'Torus',
    formula: 'r1 = 0.75 + 0.1sin(π(6u+0.5t)), r2 = 0.25 + 0.1sin(π(4v+t)), s = r1 + r2·cos(πv)',
    eval(u, v, t, out) {
      const r1 = 0.75 + 0.1 * Math.sin(PI * (6 * u + 0.5 * t));
      const r2 = 0.25 + 0.1 * Math.sin(PI * (4 * v + t));
      const s = r1 + r2 * Math.cos(PI * v);
      out[0] = s * Math.sin(PI * u);
      out[1] = r2 * Math.sin(PI * v);
      out[2] = s * Math.cos(PI * u);
    },
  },
];

const STEPS: readonly VizStep[] = [
  {
    title: 'Wave（u, v の 2 変数で作る曲面）',
    body: '横 u と奥行き v の方向に、点を碁盤の目のように並べます。各点の高さを y = sin(π(u + v + t)) にすると、波の形になります。t は経過した秒数で、増えるにつれて波が進みます。',
  },
  {
    title: 'MultiWave（複数の波を重ね合わせる）',
    body: '周期と速さの違う 3 本の sin 波を足し、2.5 で割って高さを -1〜+1 に収めます。単純な波を重ねるだけで、自然な起伏のある曲面を作れます。',
  },
  {
    title: 'Ripple（中心からの距離で波紋を描く）',
    body: '中心からの距離 d = √(u² + v²) を使い、円状に広がる波紋を作ります。高さは sin(π(4d - t)) / (1 + 10d) です。中心から遠いほど大きな数で割るので、波の揺れ幅（振幅）が小さくなります。こうして揺れが弱くなることを減衰と呼びます。',
  },
  {
    title: 'Sphere（u, v を角度にして球面を作る）',
    body: 'x = u, z = v の平面を離れ、u を経度・v を緯度として 3D 座標を求めます。半径 r を sin で揺らすことで、表面に波紋が走る球になります。',
  },
  {
    title: 'Torus（ドーナツ形のパラメトリック曲面）',
    body: '大半径 r1 の円周に沿って小半径 r2 の円を回すと、トーラス（ドーナツ形）になります。r1 と r2 を時間で変化させると、うねりながら回転します。',
  },
  {
    title: 'モーフ（SmoothStep で曲面を切り替える）',
    body: '各点を元の位置から次の位置へ少しずつ移すことを補間（Lerp）と呼びます。SmoothStep で移動の割合を変えると、動き始めと終わりがゆっくりになります。こうして形を滑らかに変えるのがモーフです。上のボタンで曲面を切り替えてみましょう。',
  },
];

const RESOLUTION = 28;
const POINT_COUNT = RESOLUTION * RESOLUTION;
const MORPH_DURATION = 1.0;

function smoothStep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

function getSurface(id: SurfaceId): SurfaceDef {
  return SURFACES.find((s) => s.id === id) ?? SURFACES[0]!;
}

function buildFallbackSvg(palette: VizPalette, currentId: SurfaceId): string {
  const def = getSurface(currentId);
  const w = 540;
  const h = 230;
  const dots: string[] = [];
  const tmp: [number, number, number] = [0, 0, 0];
  const n = 14;
  const step = 2 / n;
  const cosA = Math.cos(0.55);
  const sinA = Math.sin(0.55);

  for (let iz = 0; iz < n; iz++) {
    const v = (iz + 0.5) * step - 1;
    for (let ix = 0; ix < n; ix++) {
      const u = (ix + 0.5) * step - 1;
      def.eval(u, v, 0.3, tmp);
      const rx = tmp[0] * cosA - tmp[2] * sinA;
      const rz = tmp[0] * sinA + tmp[2] * cosA;
      const sx = w / 2 + rx * 86;
      const sy = 112 - tmp[1] * 62 + rz * 26;
      const hue = Math.round(((tmp[0] + 1) * 0.5) * 160 + 190);
      dots.push(
        `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3.4" fill="hsl(${hue} 76% ${palette.theme === 'dark' ? '62%' : '46%'})" />`,
      );
    }
  }

  return `<svg class="uviz-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${def.label} 3D 曲面の静止図">
    <rect x="0" y="0" width="${w}" height="${h}" fill="${palette.canvasBg}" />
    ${dots.join('')}
    <text x="${w / 2}" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="${palette.text}">${def.label}</text>
    <text x="${w / 2}" y="${h - 12}" text-anchor="middle" font-size="12" fill="${palette.muted}">${def.formula}</text>
  </svg>`;
}

const title = '数式で描く 3D 曲面とモーフ';
const summary =
  'たくさんの点を数式で動かして、波・球・トーラス（ドーナツ形）を描きます。点を少しずつ移して形を切り替えるモーフも試せます。';

function mount(
  el: HTMLElement,
  ctx: VizContext,
  props?: Record<string, unknown>,
): () => void {
  let fromId: SurfaceId = 'Wave';
  let toId: SurfaceId = 'Wave';
  let morphProgress = 1;
  let elapsedTime = 0;

  let stage: ReturnType<typeof createThreeStage> | null = null;
  let instanced: THREE.InstancedMesh | null = null;
  let axes: ReturnType<typeof createUnityAxesGizmo> | null = null;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const pFrom: [number, number, number] = [0, 0, 0];
  const pTo: [number, number, number] = [0, 0, 0];

  const surfaceButtons = new Map<SurfaceId, HTMLButtonElement>();
  let statusChip: HTMLElement;
  let formulaChip: HTMLElement;

  function updateButtonsAndReadout(): void {
    const active = getSurface(toId);
    for (const [id, btn] of surfaceButtons) {
      const pressed = id === toId;
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    }
    if (morphProgress < 1 && fromId !== toId) {
      const pct = Math.round(smoothStep(morphProgress) * 100);
      statusChip.textContent = `モーフ中: ${fromId} → ${toId} (${pct}%)`;
    } else {
      statusChip.textContent = `関数: ${active.label} (${RESOLUTION}×${RESOLUTION} = ${POINT_COUNT} 点)`;
    }
    formulaChip.textContent = active.formula;
  }

  function transitionTo(nextId: SurfaceId, animate: boolean): void {
    if (nextId === toId && morphProgress >= 1) {
      updateButtonsAndReadout();
      return;
    }
    fromId = toId;
    toId = nextId;
    morphProgress = animate && !ctx.reducedMotion ? 0 : 1;
    updateButtonsAndReadout();
    updateSurfacePoints(elapsedTime);
    stage?.requestRender();
    stage?.updateFallback();
  }

  function updateSurfacePoints(t: number): void {
    if (!instanced) return;
    const fromDef = getSurface(fromId);
    const toDef = getSurface(toId);
    const blend = smoothStep(morphProgress);
    const step = 2 / RESOLUTION;
    const boxScale = step * 1.15;
    const isDark = shell.getPalette().theme === 'dark';

    let idx = 0;
    for (let iv = 0; iv < RESOLUTION; iv++) {
      const v = (iv + 0.5) * step - 1;
      for (let iu = 0; iu < RESOLUTION; iu++) {
        const u = (iu + 0.5) * step - 1;
        let x: number;
        let y: number;
        let z: number;

        if (blend >= 1 || fromId === toId) {
          toDef.eval(u, v, t, pTo);
          x = pTo[0];
          y = pTo[1];
          z = pTo[2];
        } else {
          fromDef.eval(u, v, t, pFrom);
          toDef.eval(u, v, t, pTo);
          x = pFrom[0] + (pTo[0] - pFrom[0]) * blend;
          y = pFrom[1] + (pTo[1] - pFrom[1]) * blend;
          z = pFrom[2] + (pTo[2] - pFrom[2]) * blend;
        }

        // Convert Unity left-handed (x, y, z) -> Three.js (x, y, -z)
        dummy.position.set(x * 1.25, y * 1.25, -z * 1.25);
        dummy.scale.set(boxScale, boxScale, boxScale);
        dummy.updateMatrix();
        instanced.setMatrixAt(idx, dummy.matrix);

        // Catlike Coding Point Surface coloring (position mapped to RGB)
        const boost = isDark ? 0.1 : 0.0;
        color.setRGB(
          THREE.MathUtils.clamp(x * 0.48 + 0.5 + boost, 0.08, 0.96),
          THREE.MathUtils.clamp(y * 0.48 + 0.5 + boost, 0.1, 0.96),
          THREE.MathUtils.clamp(z * 0.48 + 0.5 + boost, 0.14, 0.96),
        );
        instanced.setColorAt(idx, color);
        idx++;
      }
    }
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) {
      instanced.instanceColor.needsUpdate = true;
    }
  }

  function applyStep(stepIdx: number): void {
    const map: SurfaceId[] = ['Wave', 'MultiWave', 'Ripple', 'Sphere', 'Torus', 'Wave'];
    const target = map[stepIdx] ?? 'Wave';
    if (stepIdx === 5) {
      // Demonstrate a fresh morph from Torus -> Sphere when reaching Step 6
      fromId = 'Torus';
      toId = 'Sphere';
      morphProgress = ctx.reducedMotion ? 1 : 0;
      updateButtonsAndReadout();
      updateSurfacePoints(elapsedTime);
      stage?.requestRender();
      stage?.updateFallback();
      return;
    }
    transitionTo(target, stepIdx > 0);
  }

  const shell = createVizShell(el, ctx, {
    title,
    summary,
    steps: STEPS,
    onStepChange: applyStep,
    onThemeChange(palette) {
      stage?.setTheme(palette);
      axes?.updateTheme(palette);
      updateSurfacePoints(elapsedTime);
      stage?.requestRender();
    },
  });

  // Surface selector buttons in toolbar
  const btnWrap = document.createElement('div');
  btnWrap.className = 'uviz-control-group';
  btnWrap.setAttribute('role', 'group');
  btnWrap.setAttribute('aria-label', '曲面の関数を選択');

  for (const surf of SURFACES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'uviz-btn';
    btn.textContent = surf.label;
    btn.setAttribute('aria-pressed', surf.id === toId ? 'true' : 'false');
    btn.setAttribute('aria-label', `${surf.label} 曲面に切り替える`);
    btn.addEventListener('click', () => {
      shell.setPlaying(false);
      shell.setStep(SURFACES.indexOf(surf));
    });
    surfaceButtons.set(surf.id, btn);
    btnWrap.appendChild(btn);
  }
  shell.toolbar.appendChild(btnWrap);

  statusChip = document.createElement('span');
  statusChip.className = 'uviz-chip';
  formulaChip = document.createElement('span');
  formulaChip.className = 'uviz-chip uviz-chip-code';
  shell.readout.append(statusChip, formulaChip);

  const initPalette = shell.getPalette();

  stage = createThreeStage(shell.stage, ctx, {
    headerActions: shell.headerActions,
    palette: initPalette,
    cameraPosition: [2.7, 2.15, 3.5],
    cameraTarget: [0, 0, 0],
    continuous: !ctx.reducedMotion,
    autoOrbitSpeed: 0.16,
    forceFallback: props?.forceFallback === true,
    fallbackSvg: (palette) => buildFallbackSvg(palette, toId),
    onFrame(dt) {
      if (dt > 0) {
        elapsedTime += dt * 0.7;
        if (morphProgress < 1) {
          morphProgress = Math.min(1, morphProgress + dt / MORPH_DURATION);
          updateButtonsAndReadout();
        }
        updateSurfacePoints(elapsedTime);
      }
    },
  });

  if (stage.scene) {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.08,
    });
    instanced = new THREE.InstancedMesh(geo, mat, POINT_COUNT);
    instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    stage.scene.add(instanced);

    axes = createUnityAxesGizmo(1.15, initPalette);
    axes.group.position.set(-1.65, -0.75, 0.9);
    stage.scene.add(axes.group);
  }

  updateButtonsAndReadout();
  updateSurfacePoints(0);
  stage.requestRender();

  return () => {
    stage?.dispose();
    shell.destroy();
  };
}

export default { title, summary, mount } satisfies VizModule;
