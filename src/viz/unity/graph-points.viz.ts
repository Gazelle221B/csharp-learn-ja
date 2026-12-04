import * as THREE from 'three';
import { createVizShell } from './_lib/player';
import { createThreeStage } from './_lib/three-stage';
import type { VizPalette } from './_lib/theme';
import type { VizContext, VizModule, VizStep } from './_lib/types';
import { createUnityAxesGizmo } from './_lib/unity-coords';

const MAX_RES = 50;

const STEPS: readonly VizStep[] = [
  {
    title: '立方体を横一列に並べる',
    body: 'x が -1 から +1 までの幅 2 を、立方体の個数 resolution で割ります。1 個の幅を step = 2 / resolution に揃えると、隙間なく並びます。たとえば 10 個なら、1 個の幅は 0.2 です。',
  },
  {
    title: 'y に式を代入してグラフを描く（y = x²）',
    body: '各立方体の localPosition.y に x * x を代入すると、放物線が浮かび上がります。x 座標に応じて色も変えることで、位置と値の対応が見やすくなります。',
  },
  {
    title: '解像度（点の数）とスケール（大きさ）の関係',
    body: 'resolution を 10 から 32 に増やすと、step = 2 / 32 と小さくなり立方体も縮みます。点が多いほど階段状の段差が消え、滑らかな曲線になります。',
  },
  {
    title: '時間で動く sin 波（Update）',
    body: 't は経過した秒数です。毎フレーム y = sin(π(x + t)) を計算すると、波が左へ流れます。π を掛けると、幅 2 に山と谷が 1 組収まります。この繰り返し 1 回分を 1 周期と呼びます。',
  },
  {
    title: '解像度を変えて試してみる',
    body: '上のスライダーで resolution を 10〜50 の間で動かしてみましょう。滑らかさが増す一方で、毎フレーム更新する立方体の数も増えることが分かります。',
  },
];

type GraphMode = 'flat' | 'square' | 'sin';

function evalGraphY(mode: GraphMode, x: number, t: number): number {
  if (mode === 'flat') return 0;
  if (mode === 'square') return x * x;
  return Math.sin(Math.PI * (x + t));
}

function buildFallbackSvg(palette: VizPalette, resolution: number, mode: GraphMode): string {
  const w = 520;
  const h = 230;
  const padX = 52;
  const baseY = 122;
  const scaleX = (w - padX * 2) / 2;
  const scaleY = 76;
  const step = 2 / resolution;
  const boxPx = Math.max(4, step * scaleX - 1);

  const rects: string[] = [];
  for (let i = 0; i < resolution; i++) {
    const x = (i + 0.5) * step - 1;
    const y = evalGraphY(mode, x, 0);
    const cx = w / 2 + x * scaleX;
    const cy = baseY - y * scaleY;
    const hue = Math.round(((x + 1) / 2) * 180 + 185);
    rects.push(
      `<rect x="${(cx - boxPx / 2).toFixed(1)}" y="${(cy - boxPx / 2).toFixed(1)}" width="${boxPx.toFixed(1)}" height="${boxPx.toFixed(1)}" rx="1.5" fill="hsl(${hue} 78% ${palette.theme === 'dark' ? '62%' : '46%'})" />`,
    );
  }

  return `<svg class="uviz-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="立方体を並べて描く関数のグラフの静止図">
    <rect x="0" y="0" width="${w}" height="${h}" fill="${palette.canvasBg}" />
    <line x1="${padX - 12}" y1="${baseY}" x2="${w - padX + 12}" y2="${baseY}" stroke="${palette.axisX}" stroke-width="2" />
    <line x1="${w / 2}" y1="24" x2="${w / 2}" y2="${h - 24}" stroke="${palette.axisY}" stroke-width="2" />
    ${rects.join('')}
    <text x="${padX}" y="${h - 10}" font-size="12" fill="${palette.muted}">x = -1</text>
    <text x="${w / 2}" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="${palette.axisY}">+Y</text>
    <text x="${w - padX}" y="${h - 10}" text-anchor="end" font-size="12" fill="${palette.muted}">x = +1 (resolution = ${resolution})</text>
  </svg>`;
}

const title = '立方体で描く関数のグラフ';
const summary =
  '立方体を等間隔に並べ、式から求めた高さに置いてグラフを描きます。点の数（解像度）と大きさ（スケール）を変え、時間とともに動く sin 波を見比べます。';

function mount(
  el: HTMLElement,
  ctx: VizContext,
  props?: Record<string, unknown>,
): () => void {
  let stepIndex = 0;
  let resolution = 10;
  let mode: GraphMode = 'flat';
  let waveRunning = !ctx.reducedMotion;
  let waveTime = 0;

  let stage: ReturnType<typeof createThreeStage> | null = null;
  let instanced: THREE.InstancedMesh | null = null;
  let axes: ReturnType<typeof createUnityAxesGizmo> | null = null;
  let gridHelper: THREE.GridHelper | null = null;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  let resRange: HTMLInputElement;
  let resVal: HTMLElement;
  let waveBtn: HTMLButtonElement;
  let chipRes: HTMLElement;
  let chipStep: HTMLElement;
  let chipFormula: HTMLElement;

  function formulaLabel(): string {
    if (mode === 'flat') return 'y = 0（横一列に整列）';
    if (mode === 'square') return 'y = x * x';
    return 'y = Sin(PI * (x + t))';
  }

  function updateReadout(): void {
    const step = 2 / resolution;
    resRange.value = String(resolution);
    resVal.textContent = `${resolution}`;
    chipRes.textContent = `resolution = ${resolution}`;
    chipStep.textContent = `step = 2 / ${resolution} = ${step.toFixed(3)}（立方体の幅）`;
    chipFormula.textContent = `式: ${formulaLabel()}`;

    const isWaveStep = mode === 'sin';
    waveBtn.style.display = isWaveStep ? 'inline-flex' : 'none';
    waveBtn.textContent = waveRunning ? '波を一時停止' : '波を動かす';
    waveBtn.setAttribute('aria-pressed', waveRunning ? 'true' : 'false');
  }

  function updatePoints(t: number): void {
    if (!instanced) return;
    const step = 2 / resolution;
    instanced.count = resolution;
    const isDark = shell.getPalette().theme === 'dark';

    for (let i = 0; i < resolution; i++) {
      const x = (i + 0.5) * step - 1;
      const y = evalGraphY(mode, x, t);
      dummy.position.set(x * 1.45, y * 1.1, 0);
      const s = step * 1.45 * 0.92;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);

      // Catlike Coding Point Surface inspired color mapping (high contrast for light/dark)
      const r = THREE.MathUtils.clamp(x * 0.45 + 0.5, 0.08, 0.95);
      const g = THREE.MathUtils.clamp(y * 0.4 + 0.52, 0.12, 0.95);
      const b = isDark ? 0.72 : 0.48;
      color.setRGB(r, g, b);
      instanced.setColorAt(i, color);
    }
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) {
      instanced.instanceColor.needsUpdate = true;
    }
  }

  function rebuildGrid(palette: VizPalette): void {
    if (!stage?.scene) return;
    if (gridHelper) {
      stage.scene.remove(gridHelper);
      gridHelper.geometry.dispose();
      const mat = gridHelper.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else {
        mat.dispose();
      }
    }
    gridHelper = new THREE.GridHelper(3.4, 8, palette.gridMajor, palette.gridMinor);
    gridHelper.position.set(0, -1.2, 0);
    stage.scene.add(gridHelper);
  }

  function applyStep(idx: number): void {
    stepIndex = idx;
    if (idx === 0) {
      resolution = 10;
      mode = 'flat';
    } else if (idx === 1) {
      resolution = 12;
      mode = 'square';
    } else if (idx === 2) {
      resolution = 32;
      mode = 'square';
    } else if (idx === 3) {
      resolution = 36;
      mode = 'sin';
      waveRunning = !ctx.reducedMotion;
    } else {
      resolution = 40;
      mode = 'sin';
      waveRunning = !ctx.reducedMotion;
    }

    updateReadout();
    updatePoints(waveTime);
    stage?.setContinuous(mode === 'sin' && waveRunning && !ctx.reducedMotion);
    stage?.requestRender();
    stage?.updateFallback();
  }

  const shell = createVizShell(el, ctx, {
    title,
    summary,
    steps: STEPS,
    onStepChange: applyStep,
    onThemeChange(palette) {
      stage?.setTheme(palette);
      axes?.updateTheme(palette);
      rebuildGrid(palette);
      updatePoints(waveTime);
      stage?.requestRender();
    },
  });

  // Toolbar controls
  const resLabel = document.createElement('label');
  resLabel.className = 'uviz-label';
  const resText = document.createElement('span');
  resText.textContent = '解像度 (resolution):';
  resRange = document.createElement('input');
  resRange.type = 'range';
  resRange.className = 'uviz-range';
  resRange.min = '10';
  resRange.max = String(MAX_RES);
  resRange.step = '2';
  resRange.value = String(resolution);
  resVal = document.createElement('span');
  resVal.className = 'uviz-chip-code';

  resRange.addEventListener('input', () => {
    resolution = Number(resRange.value);
    updateReadout();
    updatePoints(waveTime);
    stage?.requestRender();
    stage?.updateFallback();
  });

  resLabel.append(resText, resRange, resVal);

  waveBtn = document.createElement('button');
  waveBtn.type = 'button';
  waveBtn.className = 'uviz-btn';
  waveBtn.setAttribute('aria-label', 'sin 波のアニメーションを再生または一時停止する');
  waveBtn.addEventListener('click', () => {
    waveRunning = !waveRunning;
    updateReadout();
    stage?.setContinuous(mode === 'sin' && waveRunning && !ctx.reducedMotion);
    stage?.requestRender();
  });

  shell.toolbar.append(resLabel, waveBtn);

  chipRes = document.createElement('span');
  chipRes.className = 'uviz-chip uviz-chip-code';
  chipStep = document.createElement('span');
  chipStep.className = 'uviz-chip uviz-chip-code';
  chipFormula = document.createElement('span');
  chipFormula.className = 'uviz-chip uviz-chip-code';
  shell.readout.append(chipRes, chipStep, chipFormula);

  const initPalette = shell.getPalette();

  stage = createThreeStage(shell.stage, ctx, {
    headerActions: shell.headerActions,
    palette: initPalette,
    cameraPosition: [1.5, 1.25, 4.1],
    cameraTarget: [0, 0.1, 0],
    continuous: false,
    forceFallback: props?.forceFallback === true,
    fallbackSvg: (palette) => buildFallbackSvg(palette, resolution, mode),
    onFrame(dt) {
      if (mode === 'sin' && waveRunning && dt > 0) {
        waveTime += dt * 0.85;
        updatePoints(waveTime);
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
    instanced = new THREE.InstancedMesh(geo, mat, MAX_RES);
    instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    stage.scene.add(instanced);

    axes = createUnityAxesGizmo(1.65, initPalette);
    axes.group.position.set(0, -1.18, 0);
    stage.scene.add(axes.group);

    rebuildGrid(initPalette);
  }

  applyStep(stepIndex);

  return () => {
    stage?.dispose();
    shell.destroy();
  };
}

export default { title, summary, mount } satisfies VizModule;
