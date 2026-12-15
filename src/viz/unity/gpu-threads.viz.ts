import { createVizShell } from './_lib/player';
import type { VizPalette } from './_lib/theme';
import type { VizContext, VizModule, VizStep } from './_lib/types';

const RESOLUTIONS = [8, 12, 16, 20, 24] as const;

const STEPS: readonly VizStep[] = [
  {
    title: 'CPU の逐次計算（1 点ずつ順番に処理）',
    body: 'この CPU の例は、二重ループで (0, 0) から 1 点ずつ位置を計算します。横と縦の点の数（解像度）を 2 倍にすると、全体では 4 倍の点になります。点が増えるほど、計算に時間がかかります。',
  },
  {
    title: 'GPU のスレッドグループ（[numthreads(8, 8, 1)]）',
    body: 'GPU では、1 点分の計算を担当する単位をスレッドと呼びます。ここでは 8×8 = 64 個を、1 つのスレッドグループにまとめます。コンピュートシェーダーで、多数の点の計算を並行して進めます。図はグループごとに色を変えますが、実際の実行順や同時に動く数は機器によります。',
  },
  {
    title: 'ディスパッチ数 = 解像度 / 8 の切り上げ',
    body: 'Dispatch は、指定した数のグループに計算を開始させる命令です。解像度 16 なら、各方向に 16 ÷ 8 = 2 グループ必要です。Dispatch(0, 2, 2, 1) で 2×2 = 4 グループを起動します。64 スレッドずつで、全 256 点の計算を受け持ちます。',
  },
  {
    title: '8 の倍数でないときの端数スレッド',
    body: '解像度 12 では、12 ÷ 8 を切り上げて各方向に 2 グループ起動します。256 スレッドのうち、実際の点は 12×12 = 144 個です。斜線の部分には点がないので、if で番号を確かめて書き込みを飛ばします。',
  },
  {
    title: '解像度を変えてグループ数と端数を確かめる',
    body: '上のボタンで解像度（8〜24）を切り替えてみましょう。8 の倍数を超えると、必要なグループ数が増えます。その結果、点の範囲からはみ出して仕事をしない端数スレッドが生まれます。',
  },
];

const title = 'CPU 逐次計算と GPU スレッドグループ（8×8）';
const summary =
  'CPU で 1 点ずつ計算する例と、GPU で計算を分担する例を比べます。8×8 個の計算をまとめたスレッドグループの数と、点の範囲外に余る数を確かめます。';

function mount(el: HTMLElement, ctx: VizContext): () => void {
  let stepIndex = 0;
  let resolution = 12;
  let animProgress = 0.65;
  let animRunning = !ctx.reducedMotion;
  let isNarrow = false;
  let isIntersecting = true;
  let isTabVisible = document.visibilityState !== 'hidden';
  let rafId: number | null = null;
  let lastNow = performance.now();
  let disposed = false;

  const resButtons = new Map<number, HTMLButtonElement>();
  let replayBtn: HTMLButtonElement;
  let chipRes: HTMLElement;
  let chipDispatch: HTMLElement;
  let chipThreads: HTMLElement;

  function stopLoop(): void {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function startLoop(): void {
    if (disposed || rafId !== null || !animRunning || ctx.reducedMotion) return;
    if (!isIntersecting || !isTabVisible) return;
    lastNow = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  let lastCpuDone = -1;
  let lastGpuDone = -1;
  let svgHost: SVGSVGElement | null = null;
  let svgViewBoxKey = '';

  function tick(now: number): void {
    rafId = null;
    if (disposed || !isIntersecting || !isTabVisible) return;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    animProgress = (animProgress + dt * 0.24) % 1;
    const totalValid = resolution * resolution;
    const groups = Math.ceil(resolution / 8);
    const totalGroups = groups * groups;
    const cpuDone = Math.min(totalValid, Math.floor(animProgress * totalValid) + 1);
    const gpuWave = Math.min(1, animProgress * 3.2);
    const gpuDone = Math.min(totalGroups, Math.floor(gpuWave * totalGroups) + 1);
    if (cpuDone !== lastCpuDone || gpuDone !== lastGpuDone) {
      lastCpuDone = cpuDone;
      lastGpuDone = gpuDone;
      renderSvg();
    }
    if (animRunning && !ctx.reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function updateReadoutAndButtons(): void {
    const groups = Math.ceil(resolution / 8);
    const totalPoints = resolution * resolution;
    const dispatchedThreads = groups * 8 * (groups * 8);
    const wastedThreads = dispatchedThreads - totalPoints;

    for (const [r, btn] of resButtons) {
      btn.setAttribute('aria-pressed', r === resolution ? 'true' : 'false');
    }

    chipRes.textContent = `解像度: ${resolution}×${resolution} = ${totalPoints} 点`;
    chipDispatch.textContent = `Dispatch(0, ${groups}, ${groups}, 1)（CeilToInt(${resolution}/8f) = ${groups}）`;
    chipThreads.textContent = `総スレッド: ${dispatchedThreads}（有効 ${totalPoints} / 範囲外スキップ ${wastedThreads}）`;
  }

  function buildPanelSvg(
    kind: 'cpu' | 'gpu',
    palette: VizPalette,
    originX: number,
    originY: number,
    panelW: number,
    gridPx: number,
  ): string {
    const groups = Math.ceil(resolution / 8);
    const totalCellsAxis = kind === 'cpu' ? resolution : groups * 8;
    const cellSize = gridPx / totalCellsAxis;
    const gridX = originX + (panelW - gridPx) / 2;
    const gridY = originY + 40;
    const totalValid = resolution * resolution;

    // CPU advances 1 point at a time; GPU completes whole 8x8 groups simultaneously
    const cpuDone = Math.min(totalValid, Math.floor(animProgress * totalValid) + 1);
    const totalGroups = groups * groups;
    const gpuWaveProgress = Math.min(1, animProgress * 3.2);
    const gpuDoneGroups = Math.min(totalGroups, Math.floor(gpuWaveProgress * totalGroups) + 1);

    const emphasizeCpu = stepIndex === 0;
    const emphasizeGpu = stepIndex >= 1;
    const borderCol =
      (kind === 'cpu' && emphasizeCpu) || (kind === 'gpu' && emphasizeGpu)
        ? palette.accent
        : palette.border;

    const parts: string[] = [];
    parts.push(
      `<rect x="${originX}" y="${originY}" width="${panelW}" height="${gridPx + 84}" rx="10" fill="${palette.surface}" stroke="${borderCol}" stroke-width="${(kind === 'cpu' && emphasizeCpu) || (kind === 'gpu' && emphasizeGpu) ? 2 : 1}" />`,
    );

    const heading =
      kind === 'cpu'
        ? `CPU（1 点ずつ逐次計算）`
        : `GPU（8×8 グループ並列：${groups}×${groups}）`;
    parts.push(
      `<text x="${originX + panelW / 2}" y="${originY + 24}" text-anchor="middle" font-size="13" font-weight="700" fill="${palette.text}">${heading}</text>`,
    );

    const gap = cellSize > 8 ? 1.2 : 0.6;
    const drawSize = Math.max(1.5, cellSize - gap);

    for (let gy = 0; gy < totalCellsAxis; gy++) {
      for (let gx = 0; gx < totalCellsAxis; gx++) {
        const cx = gridX + gx * cellSize + gap * 0.5;
        const cy = gridY + gy * cellSize + gap * 0.5;

        if (kind === 'cpu') {
          const linearIdx = gy * resolution + gx;
          const isCurrent = linearIdx === cpuDone - 1 && animProgress < 0.99;
          const isDone = linearIdx < cpuDone;
          const fill = isCurrent
            ? palette.coral
            : isDone
              ? palette.accent
              : palette.surfaceAlt;
          parts.push(
            `<rect x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" width="${drawSize.toFixed(2)}" height="${drawSize.toFixed(2)}" fill="${fill}" />`,
          );
        } else {
          const outOfBounds = gx >= resolution || gy >= resolution;
          const groupX = Math.floor(gx / 8);
          const groupY = Math.floor(gy / 8);
          const groupIdx = groupY * groups + groupX;
          const isActiveGroup = groupIdx === gpuDoneGroups - 1 && gpuWaveProgress < 0.98;
          const isGroupDone = groupIdx < gpuDoneGroups;

          if (outOfBounds) {
            parts.push(
              `<rect x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" width="${drawSize.toFixed(2)}" height="${drawSize.toFixed(2)}" fill="url(#uviz-gpu-hatch)" stroke="${palette.coral}" stroke-opacity="0.45" stroke-width="0.6" />`,
            );
          } else {
            const fill = isActiveGroup
              ? palette.amber
              : isGroupDone
                ? palette.teal
                : palette.surfaceAlt;
            parts.push(
              `<rect x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" width="${drawSize.toFixed(2)}" height="${drawSize.toFixed(2)}" fill="${fill}" />`,
            );
          }
        }
      }
    }

    // Group boundary outlines and labels on GPU panel
    if (kind === 'gpu') {
      const groupPx = cellSize * 8;
      for (let by = 0; by < groups; by++) {
        for (let bx = 0; bx < groups; bx++) {
          const rx = gridX + bx * groupPx;
          const ry = gridY + by * groupPx;
          parts.push(
            `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${groupPx.toFixed(1)}" height="${groupPx.toFixed(1)}" fill="none" stroke="${palette.text}" stroke-width="1.6" stroke-opacity="0.82" />`,
          );
          if (groupPx >= 56) {
            parts.push(
              `<rect x="${(rx + 4).toFixed(1)}" y="${(ry + 4).toFixed(1)}" width="44" height="18" rx="4" fill="${palette.bg}" fill-opacity="0.88" />`,
            );
            parts.push(
              `<text x="${(rx + 26).toFixed(1)}" y="${(ry + 17).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="${palette.text}">G(${bx},${by})</text>`,
            );
          }
        }
      }
      // Valid resolution boundary (dashed red/amber box when not multiple of 8)
      if (resolution % 8 !== 0) {
        const validPx = resolution * cellSize;
        parts.push(
          `<rect x="${gridX.toFixed(1)}" y="${gridY.toFixed(1)}" width="${validPx.toFixed(1)}" height="${validPx.toFixed(1)}" fill="none" stroke="${palette.coral}" stroke-width="2" stroke-dasharray="5 3" />`,
        );
      }
    }

    const subText =
      kind === 'cpu'
        ? `計算済み: ${cpuDone} / ${totalValid} 点（1 点ずつ）`
        : `実行グループ: ${gpuDoneGroups} / ${totalGroups}（1 グループ = 64 スレッド）`;

    parts.push(
      `<text x="${originX + panelW / 2}" y="${gridY + gridPx + 24}" text-anchor="middle" font-size="12" font-weight="600" fill="${palette.muted}">${subText}</text>`,
    );

    return parts.join('');
  }

  function renderSvg(): void {
    const palette = shell.getPalette();
    const narrow = isNarrow;
    const w = narrow ? 344 : 688;
    const panelW = narrow ? 320 : 326;
    const gridPx = narrow ? 224 : 232;
    const panelH = gridPx + 84;
    const legendY = narrow ? 12 + panelH + 14 + panelH + 16 : 12 + panelH + 18;
    const h = legendY + (narrow ? 48 : 30);

    const cpuSvg = buildPanelSvg('cpu', palette, 12, 12, panelW, gridPx);
    const gpuSvg = narrow
      ? buildPanelSvg('gpu', palette, 12, 12 + panelH + 14, panelW, gridPx)
      : buildPanelSvg('gpu', palette, 12 + panelW + 12, 12, panelW, gridPx);

    const legend = narrow
      ? `<g font-size="12" fill="${palette.text}">
          <rect x="14" y="${legendY}" width="12" height="12" rx="2" fill="${palette.accent}" />
          <text x="32" y="${legendY + 11}">CPU 完了</text>
          <rect x="116" y="${legendY}" width="12" height="12" rx="2" fill="${palette.teal}" />
          <text x="134" y="${legendY + 11}">GPU 有効スレッド</text>
          <rect x="14" y="${legendY + 22}" width="12" height="12" rx="2" fill="url(#uviz-gpu-hatch)" stroke="${palette.coral}" />
          <text x="32" y="${legendY + 33}">範囲外スキップ（id &gt;= Resolution）</text>
        </g>`
      : `<g font-size="12" fill="${palette.text}">
          <rect x="18" y="${legendY}" width="12" height="12" rx="2" fill="${palette.accent}" />
          <text x="36" y="${legendY + 11}">CPU 計算済み</text>
          <rect x="138" y="${legendY}" width="12" height="12" rx="2" fill="${palette.coral}" />
          <text x="156" y="${legendY + 11}">CPU 計算中(1点)</text>
          <rect x="278" y="${legendY}" width="12" height="12" rx="2" fill="${palette.teal}" />
          <text x="296" y="${legendY + 11}">GPU 有効(8×8ずつ表示)</text>
          <rect x="432" y="${legendY}" width="12" height="12" rx="2" fill="url(#uviz-gpu-hatch)" stroke="${palette.coral}" />
          <text x="450" y="${legendY + 11}">範囲外スキップ（id.x/y &gt;= _Resolution）</text>
        </g>`;

    const viewBoxStr = `0 0 ${w} ${h}`;
    if (!svgHost || svgViewBoxKey !== viewBoxStr) {
      svgHost = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svgHost.setAttribute('class', 'uviz-svg');
      svgHost.setAttribute('viewBox', viewBoxStr);
      svgHost.setAttribute('role', 'img');
      svgHost.setAttribute('aria-label', 'CPU 逐次計算と GPU 8×8 スレッドグループ並列計算の比較図');
      shell.stage.replaceChildren(svgHost);
      svgViewBoxKey = viewBoxStr;
    }

    svgHost.innerHTML = `<defs>
        <pattern id="uviz-gpu-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="${palette.surfaceAlt}" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="${palette.coral}" stroke-width="2" stroke-opacity="0.7" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="${w}" height="${h}" fill="${palette.canvasBg}" />
      ${cpuSvg}
      ${gpuSvg}
      ${legend}`;
  }

  function applyStep(idx: number): void {
    stepIndex = idx;
    if (idx === 0) {
      resolution = 12;
      animProgress = ctx.reducedMotion ? 0.35 : 0.1;
    } else if (idx === 1) {
      resolution = 8;
      animProgress = ctx.reducedMotion ? 0.65 : 0.1;
    } else if (idx === 2) {
      resolution = 16;
      animProgress = ctx.reducedMotion ? 0.85 : 0.1;
    } else if (idx === 3) {
      resolution = 12;
      animProgress = ctx.reducedMotion ? 0.9 : 0.1;
    } else {
      resolution = 20;
      animProgress = ctx.reducedMotion ? 0.9 : 0.1;
    }
    updateReadoutAndButtons();
    renderSvg();
    startLoop();
  }

  const shell = createVizShell(el, ctx, {
    title,
    summary,
    steps: STEPS,
    autoHeightStage: true,
    onStepChange: applyStep,
    onThemeChange() {
      renderSvg();
    },
  });

  // Resolution buttons
  const resGroup = document.createElement('div');
  resGroup.className = 'uviz-control-group';
  resGroup.setAttribute('role', 'group');
  resGroup.setAttribute('aria-label', '解像度を選択');

  for (const r of RESOLUTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'uviz-btn';
    btn.textContent = `解像度 ${r}`;
    btn.setAttribute('aria-label', `解像度を ${r}×${r} に設定する`);
    btn.addEventListener('click', () => {
      resolution = r;
      animProgress = ctx.reducedMotion ? 0.85 : 0;
      updateReadoutAndButtons();
      renderSvg();
      startLoop();
    });
    resButtons.set(r, btn);
    resGroup.appendChild(btn);
  }

  replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.className = 'uviz-btn';
  replayBtn.textContent = animRunning ? '動きを止める' : '動きを再生';
  replayBtn.setAttribute('aria-pressed', animRunning ? 'true' : 'false');
  replayBtn.setAttribute('aria-label', '計算進捗のアニメーションを切り替える');
  replayBtn.addEventListener('click', () => {
    animRunning = !animRunning;
    replayBtn.textContent = animRunning ? '動きを止める' : '動きを再生';
    replayBtn.setAttribute('aria-pressed', animRunning ? 'true' : 'false');
    if (animRunning && !ctx.reducedMotion) {
      startLoop();
    } else {
      stopLoop();
      renderSvg();
    }
  });

  shell.toolbar.append(resGroup, replayBtn);

  chipRes = document.createElement('span');
  chipRes.className = 'uviz-chip uviz-chip-code';
  chipDispatch = document.createElement('span');
  chipDispatch.className = 'uviz-chip uviz-chip-code';
  chipThreads = document.createElement('span');
  chipThreads.className = 'uviz-chip uviz-chip-code';
  shell.readout.append(chipRes, chipDispatch, chipThreads);

  const onVisibilityChange = (): void => {
    isTabVisible = document.visibilityState !== 'hidden';
    if (!isTabVisible) {
      stopLoop();
    } else {
      startLoop();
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
          startLoop();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(shell.stage);
  }

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? shell.stage.clientWidth;
      const nextNarrow = w > 0 && w < 560;
      if (nextNarrow !== isNarrow) {
        isNarrow = nextNarrow;
        renderSvg();
      }
    });
    resizeObserver.observe(shell.stage);
  }

  isNarrow = shell.stage.clientWidth > 0 && shell.stage.clientWidth < 560;
  applyStep(0);

  return () => {
    disposed = true;
    stopLoop();
    intersectionObserver?.disconnect();
    resizeObserver?.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    shell.destroy();
  };
}

export default { title, summary, mount } satisfies VizModule;
