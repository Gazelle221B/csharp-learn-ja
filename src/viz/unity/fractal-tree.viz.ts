import * as THREE from 'three';
import { createVizShell } from './_lib/player';
import { createThreeStage } from './_lib/three-stage';
import type { VizPalette } from './_lib/theme';
import type { VizContext, VizModule, VizStep } from './_lib/types';
import { createUnityAxesGizmo, unityEulerDeg } from './_lib/unity-coords';

const MAX_DEPTH = 6;
// 1 + 5 + 25 + 125 + 625 + 3125 = 3906
const MAX_INSTANCES = 3906;

const CHILD_DIRECTIONS: readonly THREE.Vector3[] = [
  new THREE.Vector3(0, 1, 0),   // Up
  new THREE.Vector3(1, 0, 0),   // Right
  new THREE.Vector3(-1, 0, 0),  // Left
  new THREE.Vector3(0, 0, -1),  // Unity Forward (+Z -> Three -Z)
  new THREE.Vector3(0, 0, 1),   // Unity Back (-Z -> Three +Z)
];

// Local rotations in Three.js matching Unity Euler:
// Up(0,0,0), Right(0,0,-90), Left(0,0,+90), Forward(+90,0,0), Back(-90,0,0)
const CHILD_ROTATIONS: readonly THREE.Quaternion[] = [
  new THREE.Quaternion().setFromEuler(unityEulerDeg(0, 0, 0)),
  new THREE.Quaternion().setFromEuler(unityEulerDeg(0, 0, -90)),
  new THREE.Quaternion().setFromEuler(unityEulerDeg(0, 0, 90)),
  new THREE.Quaternion().setFromEuler(unityEulerDeg(90, 0, 0)),
  new THREE.Quaternion().setFromEuler(unityEulerDeg(-90, 0, 0)),
];

const STEPS: readonly VizStep[] = [
  {
    title: '深さ 1（ルートのみ・1 個）',
    body: '枝分かれの起点になる部品をルートと呼びます。まずはルート 1 個だけを、元の大きさ（スケール 1.0）で置きます。図では Y が上、Z が奥へ増える Unity と同じ向きで表示します。',
  },
  {
    title: '深さ 2（5 方向へ 0.5 倍で枝分かれ・合計 6 個）',
    body: '親の上・右・左・前・後の 5 方向に、大きさを 0.5 倍にした子を配置します。中心距離を 0.75 にすると、親（半径 0.5）と子（半径 0.25）がちょうど接します。',
  },
  {
    title: '深さ 3（子がさらに 5 分岐・合計 31 個）',
    body: '5 個の子のそれぞれが、さらに 5 方向へ孫（5² = 25 個）を作ります。親の向きに合わせて回転も引き継ぐため、立体的に放射状へ広がります。',
  },
  {
    title: '深さ 5（5 倍ずつ増える部品数・合計 781 個）',
    body: '新しく加わる段の部品数は、1、5、25 と 5 倍ずつ増えます。この増え方を指数的な増加と呼びます。全部を足すと、深さ 5 は 781 個、深さ 6 は 3,906 個です。各部品は、親に付いて回りながら自分自身も回転（自転）しています。',
  },
  {
    title: '深さ 1〜6 を切り替えて確かめる',
    body: '上のボタンで深さを切り替えてみましょう。GameObject を数千個動かすと、計算に時間がかかります。Jobs 編では、部品を配列に並べ、複数のジョブで計算を分担しました。これが並列ジョブによる更新です。',
  },
];

function totalPartsForDepth(depth: number): number {
  let sum = 0;
  let level = 1;
  for (let d = 0; d < depth; d++) {
    sum += level;
    level *= 5;
  }
  return sum;
}

function buildFallbackSvg(palette: VizPalette, depth: number): string {
  const counts = [1, 6, 31, 156, 781, 3906];
  const bars = counts
    .map((count, i) => {
      const d = i + 1;
      const barH = Math.max(8, Math.round((Math.log10(count + 1) / Math.log10(4000)) * 120));
      const x = 44 + i * 76;
      const y = 178 - barH;
      const active = d === depth;
      return `<g>
        <rect x="${x}" y="${y}" width="48" height="${barH}" rx="4" fill="${active ? palette.accent : palette.surfaceAlt}" stroke="${active ? palette.accent : palette.border}" stroke-width="2" />
        <text x="${x + 24}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="${palette.text}">${count.toLocaleString()}</text>
        <text x="${x + 24}" y="198" text-anchor="middle" font-size="12" fill="${palette.muted}">深さ ${d}</text>
      </g>`;
    })
    .join('');

  return `<svg class="uviz-svg" viewBox="0 0 520 220" role="img" aria-label="フラクタルの深さと部品数の指数的増加を示す棒グラフ">
    <rect x="0" y="0" width="520" height="220" fill="${palette.canvasBg}" />
    <text x="260" y="24" text-anchor="middle" font-size="14" font-weight="700" fill="${palette.text}">部品数（対数スケール：同じ倍率なら高さの差も同じ）</text>
    ${bars}
  </svg>`;
}

const title = 'フラクタル構造と指数的な部品数の増加';
const summary =
  '半分の大きさの部品を 5 方向に付け、同じ規則を繰り返すフラクタルを示します。枝分かれの段数（深さ）を増やすと、部品が急に増える様子を見比べます。';

function mount(
  el: HTMLElement,
  ctx: VizContext,
  props?: Record<string, unknown>,
): () => void {
  let depth = 1;
  let spinRunning = !ctx.reducedMotion;
  let spinAngle = 0;

  let stage: ReturnType<typeof createThreeStage> | null = null;
  let instanced: THREE.InstancedMesh | null = null;
  let axes: ReturnType<typeof createUnityAxesGizmo> | null = null;

  const depthButtons: HTMLButtonElement[] = [];
  let spinBtn: HTMLButtonElement;
  let chipCount: HTMLElement;
  let chipLevels: HTMLElement;

  // Reusable math temporaries for zero-GC hierarchical traversal
  const upAxis = new THREE.Vector3(0, 1, 0);
  const spinQuat = new THREE.Quaternion();
  const levelQuats: THREE.Quaternion[] = Array.from({ length: MAX_DEPTH }, () => new THREE.Quaternion());
  const levelPositions: THREE.Vector3[] = Array.from({ length: MAX_DEPTH }, () => new THREE.Vector3());
  const offsetVec = new THREE.Vector3();
  const scaleVec = new THREE.Vector3();
  const mat4 = new THREE.Matrix4();
  const color = new THREE.Color();

  function getLevelColorHex(level: number, theme: 'light' | 'dark'): number {
    const darkPalette = [0x60a5fa, 0x38bdf8, 0x2dd4bf, 0x4ade80, 0xfbbf24, 0xfb923c];
    const lightPalette = [0x1d4ed8, 0x0284c7, 0x0d9488, 0x16a34a, 0xd97706, 0xea580c];
    const arr = theme === 'dark' ? darkPalette : lightPalette;
    return arr[level % arr.length]!;
  }

  function updateReadoutAndButtons(): void {
    for (let i = 0; i < depthButtons.length; i++) {
      depthButtons[i]!.setAttribute('aria-pressed', i + 1 === depth ? 'true' : 'false');
    }
    const total = totalPartsForDepth(depth);
    const terms: string[] = [];
    let lv = 1;
    for (let d = 0; d < depth; d++) {
      terms.push(lv.toLocaleString());
      lv *= 5;
    }
    chipCount.textContent = `深さ ${depth}：合計 ${total.toLocaleString()} 個`;
    chipLevels.textContent = `階層内訳: ${terms.join(' + ')}（倍率 0.5 / 距離 0.75）`;
    spinBtn.textContent = spinRunning ? '自転を止める' : '自転を動かす';
    spinBtn.setAttribute('aria-pressed', spinRunning ? 'true' : 'false');
  }

  function updateFractalInstances(): void {
    if (!instanced) return;
    const theme = shell.getPalette().theme;
    const total = totalPartsForDepth(depth);
    instanced.count = total;

    let writeIdx = 0;

    function visit(level: number, scale: number): void {
      const pos = levelPositions[level]!;
      const rot = levelQuats[level]!;

      scaleVec.set(scale, scale, scale);
      mat4.compose(pos, rot, scaleVec);
      instanced!.setMatrixAt(writeIdx, mat4);

      color.setHex(getLevelColorHex(level, theme));
      instanced!.setColorAt(writeIdx, color);
      writeIdx++;

      if (level + 1 >= depth) return;

      const childScale = scale * 0.5;
      const offsetDist = 0.75 * scale;
      const nextPos = levelPositions[level + 1]!;
      const nextRot = levelQuats[level + 1]!;

      spinQuat.setFromAxisAngle(upAxis, spinAngle * (1 + level * 0.15));

      for (let c = 0; c < 5; c++) {
        // Child local direction transformed by parent world rotation
        offsetVec.copy(CHILD_DIRECTIONS[c]!).applyQuaternion(rot).multiplyScalar(offsetDist);
        nextPos.copy(pos).add(offsetVec);

        // Child world rotation = parentRot * childLocalRot * spin
        nextRot.copy(rot).multiply(CHILD_ROTATIONS[c]!).multiply(spinQuat);

        visit(level + 1, childScale);
      }
    }

    // Root at origin, spinning gently around Unity +Y
    levelPositions[0]!.set(0, -0.35, 0);
    levelQuats[0]!.setFromAxisAngle(upAxis, spinAngle * 0.5);
    visit(0, 1.0);

    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) {
      instanced.instanceColor.needsUpdate = true;
    }
  }

  function setDepth(nextDepth: number): void {
    depth = Math.max(1, Math.min(MAX_DEPTH, nextDepth));
    updateReadoutAndButtons();
    updateFractalInstances();
    stage?.requestRender();
    stage?.updateFallback();
  }

  function applyStep(stepIdx: number): void {
    const presetDepths = [1, 2, 3, 5, 6];
    setDepth(presetDepths[stepIdx] ?? 1);
  }

  const shell = createVizShell(el, ctx, {
    title,
    summary,
    steps: STEPS,
    onStepChange: applyStep,
    onThemeChange(palette) {
      stage?.setTheme(palette);
      axes?.updateTheme(palette);
      updateFractalInstances();
      stage?.requestRender();
    },
  });

  // Depth buttons (1..6)
  const depthGroup = document.createElement('div');
  depthGroup.className = 'uviz-control-group';
  depthGroup.setAttribute('role', 'group');
  depthGroup.setAttribute('aria-label', 'フラクタルの深さを選ぶ');

  for (let d = 1; d <= MAX_DEPTH; d++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'uviz-btn';
    btn.textContent = `深さ ${d}`;
    btn.setAttribute('aria-label', `フラクタルの深さを ${d} に設定する`);
    btn.addEventListener('click', () => setDepth(d));
    depthButtons.push(btn);
    depthGroup.appendChild(btn);
  }

  spinBtn = document.createElement('button');
  spinBtn.type = 'button';
  spinBtn.className = 'uviz-btn';
  spinBtn.setAttribute('aria-label', 'フラクタルの自転アニメーションを切り替える');
  spinBtn.addEventListener('click', () => {
    spinRunning = !spinRunning;
    updateReadoutAndButtons();
    stage?.setContinuous(spinRunning && !ctx.reducedMotion);
    stage?.requestRender();
  });

  shell.toolbar.append(depthGroup, spinBtn);

  chipCount = document.createElement('span');
  chipCount.className = 'uviz-chip uviz-chip-code';
  chipLevels = document.createElement('span');
  chipLevels.className = 'uviz-chip uviz-chip-code';
  shell.readout.append(chipCount, chipLevels);

  const initPalette = shell.getPalette();

  stage = createThreeStage(shell.stage, ctx, {
    headerActions: shell.headerActions,
    palette: initPalette,
    cameraPosition: [2.2, 1.55, 3.1],
    cameraTarget: [0, 0.1, 0],
    continuous: spinRunning && !ctx.reducedMotion,
    forceFallback: props?.forceFallback === true,
    fallbackSvg: (palette) => buildFallbackSvg(palette, depth),
    onFrame(dt) {
      if (spinRunning && dt > 0) {
        spinAngle += dt * 0.65;
        updateFractalInstances();
      }
    },
  });

  if (stage.scene) {
    // Low-poly smooth sphere looks crisp even at 3,906 instances
    const geo = new THREE.SphereGeometry(0.5, 14, 10);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.38,
      metalness: 0.12,
    });
    instanced = new THREE.InstancedMesh(geo, mat, MAX_INSTANCES);
    instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    stage.scene.add(instanced);

    axes = createUnityAxesGizmo(1.05, initPalette);
    axes.group.position.set(-1.6, -0.85, 0.8);
    stage.scene.add(axes.group);
  }

  applyStep(0);

  return () => {
    stage?.dispose();
    shell.destroy();
  };
}

export default { title, summary, mount } satisfies VizModule;
