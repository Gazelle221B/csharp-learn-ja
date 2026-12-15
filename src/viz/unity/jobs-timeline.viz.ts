import { createVizShell } from './_lib/player';
import type { VizPalette } from './_lib/theme';
import type { VizContext, VizModule, VizStep } from './_lib/types';

const WORKER_COUNTS = [2, 4, 6] as const;

const STEPS: readonly VizStep[] = [
  {
    title: 'メインスレッドだけで計算する限界',
    body: '通常の Update() は、主な処理の流れであるメインスレッドで動きます。ここでは全パーツを順番に更新しています。部品が増えると、画面 1 回分（1 フレーム）の計算時間も増えます。毎秒 60 回の表示（60 FPS）には、約 16.6 ms 以内が目安です。',
  },
  {
    title: 'Job System でワーカースレッドへ分割する',
    body: 'IJobFor と ScheduleParallel で、配列の更新を分担させます。仕事を受け持つ別の処理の流れを、ワーカースレッドと呼びます。メインスレッドはジョブを予約し、Complete() で完了を待ちます。',
  },
  {
    title: 'ワーカー数とフレーム時間の短縮',
    body: '同じ段のパーツの計算を複数の CPU コアで分担すると、時間を短くできます。上のボタンでワーカー数（2・4・6）を切り替えて比べましょう。図の時間は仕組みを示す仮の値で、実際の速さは処理や機器によって変わります。',
  },
  {
    title: 'メモリの並び: AoS と SoA の違い',
    body: '位置・回転・速度を部品ごとにまとめて並べる形を AoS と呼びます。位置だけを並べた配列など、項目ごとに分ける形が SoA です。CPU は近くのデータも、手元の速い置き場（キャッシュ）に読み込みます。位置だけ計算するなら、SoA は 1 回で多くの位置を読み込めます。',
  },
  {
    title: '並列ジョブ × 連続メモリ（NativeArray + Burst）',
    body: 'NativeArray は、ジョブで使うデータを並べて保存する配列です。部品の構造体を入れれば AoS、項目別の配列に分ければ SoA にできます。Burst は、ジョブのコードを CPU が速く実行できる形に変換する道具です。処理の分担とデータの並べ方を、2 つの図で見比べましょう。',
  },
];

const title = 'Job System の並列時間軸と AoS / SoA メモリ配置';
const summary =
  '1 本の処理で順に計算する場合と、複数で分担する場合の時間を棒で比べます。部品ごとに並べる AoS と、項目ごとに並べる SoA も見比べます。';

function mount(el: HTMLElement, ctx: VizContext): () => void {
  let stepIndex = 0;
  let workerCount = 4;
  let playhead = ctx.reducedMotion ? 0.72 : 0.0;
  let animRunning = !ctx.reducedMotion;
  let isNarrow = false;
  let isIntersecting = true;
  let isTabVisible = document.visibilityState !== 'hidden';
  let rafId: number | null = null;
  let lastNow = performance.now();
  let disposed = false;

  const workerButtons = new Map<number, HTMLButtonElement>();
  let motionBtn: HTMLButtonElement;
  let chipMain: HTMLElement;
  let chipJob: HTMLElement;
  let chipMemory: HTMLElement;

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

  let playheadLine: SVGLineElement | null = null;
  let playheadTrackX = 0;
  let playheadTrackW = 0;

  function updatePlayheadOnly(): void {
    if (!playheadLine) return;
    const { mainMs } = computeMetrics();
    const headMs = playhead * mainMs;
    const headX = playheadTrackX + (headMs / 16.6) * playheadTrackW;
    const xStr = headX.toFixed(1);
    playheadLine.setAttribute('x1', xStr);
    playheadLine.setAttribute('x2', xStr);
  }

  function tick(now: number): void {
    rafId = null;
    if (disposed || !isIntersecting || !isTabVisible) return;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    playhead = (playhead + dt * 0.22) % 1;
    updatePlayheadOnly();
    if (animRunning && !ctx.reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function computeMetrics(): { mainMs: number; jobMs: number; speedup: number } {
    const mainMs = 14.4;
    const scheduleOverhead = 0.8;
    const completeSync = 0.6;
    const parallelWork = 12.0 / workerCount;
    const jobMs = scheduleOverhead + parallelWork + completeSync;
    return {
      mainMs,
      jobMs,
      speedup: mainMs / jobMs,
    };
  }

  function updateReadoutAndButtons(): void {
    const { mainMs, jobMs, speedup } = computeMetrics();
    for (const [wCount, btn] of workerButtons) {
      btn.setAttribute('aria-pressed', wCount === workerCount ? 'true' : 'false');
    }
    chipMain.textContent = `メインのみ: 約 ${mainMs.toFixed(1)} ms`;
    chipJob.textContent = `Jobs (${workerCount} ワーカー): 約 ${jobMs.toFixed(1)} ms（約 ${speedup.toFixed(1)} 倍高速・概念モデル）`;
    chipMemory.textContent =
      stepIndex >= 3
        ? 'SoA：位置だけ並べて、まとめて読み込む'
        : 'ScheduleParallel で予約 → 分担して実行 → Complete() で完了待ち';
  }

  function buildTimelineSection(
    palette: VizPalette,
    x0: number,
    y0: number,
    width: number,
    narrow: boolean,
  ): { svg: string; height: number } {
    const labelW = narrow ? 74 : 108;
    const trackX = x0 + labelW;
    const trackW = width - labelW - 14;
    const maxMs = 16.6;
    const msToPx = (ms: number) => (ms / maxMs) * trackW;

    const { mainMs, jobMs } = computeMetrics();
    const rowH = 24;
    const rowGap = 6;

    const parts: string[] = [];
    const emphasizeTimeline = stepIndex <= 2 || stepIndex === 4;
    const totalRows = 1 + 1 + workerCount; // Main(single), Main(jobs), Workers
    const boxH = 68 + totalRows * (rowH + rowGap) + 34;

    parts.push(
      `<rect x="${x0}" y="${y0}" width="${width}" height="${boxH}" rx="10" fill="${palette.surface}" stroke="${emphasizeTimeline ? palette.accent : palette.border}" stroke-width="${emphasizeTimeline ? 2 : 1}" />`,
    );
    const timelineHeading = narrow
      ? '1. フレーム時間軸（概念モデル / 目標 16.6ms）'
      : '1. フレーム時間軸の比較（概念モデル：1 フレーム目標 16.6 ms）';
    parts.push(
      `<text x="${x0 + 12}" y="${y0 + 24}" font-size="12.5" font-weight="700" fill="${palette.text}">${timelineHeading}</text>`,
    );

    // Axis ticks (0, 4, 8, 12, 16.6 ms)
    const axisY = y0 + 50;
    const ticks = [0, 4, 8, 12, 16.6];
    for (const ms of ticks) {
      const tx = trackX + msToPx(ms);
      parts.push(
        `<line x1="${tx.toFixed(1)}" y1="${axisY}" x2="${tx.toFixed(1)}" y2="${y0 + boxH - 18}" stroke="${palette.border}" stroke-dasharray="${ms === 16.6 ? '4 3' : '2 4'}" stroke-width="${ms === 16.6 ? 1.5 : 1}" />`,
      );
      parts.push(
        `<text x="${tx.toFixed(1)}" y="${axisY - 4}" text-anchor="${ms === 16.6 ? 'end' : 'middle'}" font-size="12" fill="${palette.muted}">${ms}ms</text>`,
      );
    }

    // Row 1: Single-threaded Main
    let curY = axisY + 8;
    parts.push(
      `<text x="${x0 + 12}" y="${curY + 16}" font-size="12" font-weight="700" fill="${palette.text}">単独 Main</text>`,
    );
    const singleSegs = [
      { label: '階層1-3', ms: 2.4, color: palette.amber },
      { label: '階層4', ms: 3.6, color: palette.coral },
      { label: '階層5 (大量)', ms: 7.4, color: palette.axisX },
      { label: '描画', ms: 1.0, color: palette.purple },
    ];
    let cursorMs = 0;
    for (const seg of singleSegs) {
      const sx = trackX + msToPx(cursorMs);
      const sw = msToPx(seg.ms);
      parts.push(
        `<rect x="${sx.toFixed(1)}" y="${curY}" width="${Math.max(2, sw - 1.5).toFixed(1)}" height="${rowH}" rx="4" fill="${seg.color}" fill-opacity="0.88" />`,
      );
      if (sw >= 36) {
        parts.push(
          `<text x="${(sx + sw / 2).toFixed(1)}" y="${curY + 16}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">${seg.label}</text>`,
        );
      }
      cursorMs += seg.ms;
    }

    // Divider label between Single and Jobs
    curY += rowH + rowGap + 16;
    parts.push(
      `<text x="${x0 + 12}" y="${curY - 4}" font-size="12" font-weight="700" fill="${palette.accent}">▼ C# Job System（${workerCount} ワーカー並列）</text>`,
    );
    curY += 6;

    // Jobs Main thread row: Schedule -> other work / wait -> Complete
    const schedMs = 0.8;
    const parallelMs = 12.0 / workerCount;
    const compStart = schedMs + parallelMs;
    const compMs = 0.6;

    parts.push(
      `<text x="${x0 + 12}" y="${curY + 16}" font-size="12" font-weight="700" fill="${palette.text}">Main</text>`,
    );
    parts.push(
      `<rect x="${trackX.toFixed(1)}" y="${curY}" width="${Math.max(10, msToPx(schedMs)).toFixed(1)}" height="${rowH}" rx="4" fill="${palette.accent}" />`,
    );
    parts.push(
      `<rect x="${(trackX + msToPx(schedMs) + 2).toFixed(1)}" y="${curY + 4}" width="${Math.max(4, msToPx(parallelMs) - 4).toFixed(1)}" height="${rowH - 8}" rx="3" fill="${palette.surfaceAlt}" stroke="${palette.border}" stroke-dasharray="3 2" />`,
    );
    parts.push(
      `<rect x="${(trackX + msToPx(compStart)).toFixed(1)}" y="${curY}" width="${Math.max(10, msToPx(compMs)).toFixed(1)}" height="${rowH}" rx="4" fill="${palette.purple}" />`,
    );
    parts.push(
      `<text x="${(trackX + msToPx(jobMs) + 6).toFixed(1)}" y="${curY + 16}" font-size="12" font-weight="700" fill="${palette.teal}">完了 ${jobMs.toFixed(1)}ms</text>`,
    );

    // Worker rows
    for (let w = 0; w < workerCount; w++) {
      curY += rowH + rowGap;
      parts.push(
        `<text x="${x0 + 12}" y="${curY + 16}" font-size="12" fill="${palette.muted}">Worker ${w + 1}</text>`,
      );
      const wx = trackX + msToPx(schedMs);
      const ww = msToPx(parallelMs);
      parts.push(
        `<rect x="${wx.toFixed(1)}" y="${curY}" width="${Math.max(12, ww - 1).toFixed(1)}" height="${rowH}" rx="4" fill="${palette.teal}" fill-opacity="0.88" />`,
      );
      if (ww >= 54) {
        parts.push(
          `<text x="${(wx + ww / 2).toFixed(1)}" y="${curY + 16}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">Job 分担 #${w + 1}</text>`,
        );
      }
    }

    // Animated time playhead
    playheadTrackX = trackX;
    playheadTrackW = trackW;
    const headMs = playhead * mainMs;
    const headX = trackX + msToPx(headMs);
    parts.push(
      `<line data-playhead="1" x1="${headX.toFixed(1)}" y1="${axisY}" x2="${headX.toFixed(1)}" y2="${y0 + boxH - 18}" stroke="${palette.amber}" stroke-width="2" />`,
    );
    const legendText = narrow
      ? '青: 予約 / 緑: 分担した計算 / 紫: 完了待ち'
      : '青: ScheduleParallel で予約 / 緑: 分担した計算 / 紫: Complete() で完了待ち';
    parts.push(
      `<text x="${x0 + 12}" y="${y0 + boxH - 5}" font-size="12" fill="${palette.muted}">${legendText}</text>`,
    );

    return { svg: parts.join(''), height: boxH };
  }

  function buildMemorySection(
    palette: VizPalette,
    x0: number,
    y0: number,
    width: number,
    narrow: boolean,
  ): { svg: string; height: number } {
    const emphasizeMem = stepIndex >= 3;
    const parts: string[] = [];
    const boxH = narrow ? 256 : 168;

    parts.push(
      `<rect x="${x0}" y="${y0}" width="${width}" height="${boxH}" rx="10" fill="${palette.surface}" stroke="${emphasizeMem ? palette.accent : palette.border}" stroke-width="${emphasizeMem ? 2 : 1}" />`,
    );
    const memHeading = narrow
      ? '2. メモリ配置：AoS と SoA（Pos 読取時）'
      : '2. メモリ上のデータの並び：AoS と SoA（位置 Pos だけ読む場合）';
    parts.push(
      `<text x="${x0 + 12}" y="${y0 + 22}" font-size="12.5" font-weight="700" fill="${palette.text}">${memHeading}</text>`,
    );

    const drawAoS = (ax: number, ay: number, aw: number) => {
      const aosLabel = narrow
        ? 'AoS（構造体の配列）: Pos に他項目が混ざる'
        : 'AoS（構造体の配列）: Pos の間に Rot・Spin が混ざる';
      parts.push(
        `<text x="${ax}" y="${ay}" font-size="12" font-weight="700" fill="${palette.coral}">${aosLabel}</text>`,
      );
      const cellCount = narrow ? 6 : 9;
      const cw = (aw - 4) / cellCount;
      const fields = ['Pos', 'Rot', 'Spn'];
      for (let i = 0; i < cellCount; i++) {
        const field = fields[i % 3]!;
        const idx = Math.floor(i / 3);
        const isPos = field === 'Pos';
        const rx = ax + i * cw;
        const ry = ay + 10;
        parts.push(
          `<rect x="${rx.toFixed(1)}" y="${ry}" width="${(cw - 2).toFixed(1)}" height="30" rx="4" fill="${isPos ? palette.accent : palette.surfaceAlt}" stroke="${isPos ? palette.accent : palette.border}" stroke-dasharray="${isPos ? '' : '3 2'}" />`,
        );
        parts.push(
          `<text x="${(rx + (cw - 2) / 2).toFixed(1)}" y="${ry + 19}" text-anchor="middle" font-size="12" font-weight="${isPos ? 700 : 400}" fill="${isPos ? '#ffffff' : palette.muted}">${field}${idx}</text>`,
        );
      }
      parts.push(
        `<text x="${ax}" y="${ay + 56}" font-size="12" fill="${palette.muted}">不要な Rot・Spn も一緒にキャッシュへ読み込まれる</text>`,
      );
    };

    const drawSoA = (sx: number, sy: number, sw: number) => {
      const soaLabel = narrow
        ? 'SoA（項目別の配列）: Pos が並ぶ'
        : 'SoA（項目別の配列）: 位置 Pos だけが並ぶ';
      parts.push(
        `<text x="${sx}" y="${sy}" font-size="12" font-weight="700" fill="${palette.teal}">${soaLabel}</text>`,
      );
      const count = 4;
      const cw = (sw - 4) / count;
      for (let i = 0; i < count; i++) {
        const rx = sx + i * cw;
        const ry = sy + 10;
        parts.push(
          `<rect x="${rx.toFixed(1)}" y="${ry}" width="${(cw - 2).toFixed(1)}" height="30" rx="4" fill="${palette.teal}" />`,
        );
        parts.push(
          `<text x="${(rx + (cw - 2) / 2).toFixed(1)}" y="${ry + 19}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">Pos${i}</text>`,
        );
      }
      parts.push(
        `<rect x="${sx}" y="${sy + 46}" width="${(sw - 6).toFixed(1)}" height="22" rx="4" fill="${palette.surfaceAlt}" stroke="${palette.border}" />`,
      );
      parts.push(
        `<text x="${sx + 8}" y="${sy + 61}" font-size="12" fill="${palette.muted}">別配列: Rot0, Rot1, Rot2... / Spn0, Spn1...</text>`,
      );
      parts.push(
        `<text x="${sx}" y="${sy + 86}" font-size="12" fill="${palette.muted}">1 回のキャッシュ読み込みで Pos をまとめて処理できる</text>`,
      );
    };

    if (narrow) {
      drawAoS(x0 + 12, y0 + 48, width - 24);
      drawSoA(x0 + 12, y0 + 132, width - 24);
    } else {
      const half = (width - 36) / 2;
      drawAoS(x0 + 12, y0 + 50, half);
      drawSoA(x0 + 24 + half, y0 + 50, half);
    }

    return { svg: parts.join(''), height: boxH };
  }

  function renderSvg(): void {
    const palette = shell.getPalette();
    const narrow = isNarrow;
    const w = narrow ? 344 : 688;
    const innerW = w - 24;

    const timeline = buildTimelineSection(palette, 12, 12, innerW, narrow);
    const memory = buildMemorySection(palette, 12, 12 + timeline.height + 12, innerW, narrow);
    const totalH = 12 + timeline.height + 12 + memory.height + 12;

    shell.stage.innerHTML = `<svg class="uviz-svg" viewBox="0 0 ${w} ${totalH}" role="img" aria-label="メインスレッドと Job System ワーカー並列の時間軸比較、および AoS と SoA のメモリ配置図">
      <rect x="0" y="0" width="${w}" height="${totalH}" fill="${palette.canvasBg}" />
      ${timeline.svg}
      ${memory.svg}
    </svg>`;
    playheadLine = shell.stage.querySelector<SVGLineElement>('line[data-playhead="1"]');
  }

  function applyStep(idx: number): void {
    stepIndex = idx;
    if (idx === 0) {
      workerCount = 4;
    } else if (idx === 1) {
      workerCount = 4;
    } else if (idx === 2) {
      workerCount = 6;
    } else if (idx === 3) {
      workerCount = 4;
    } else {
      workerCount = 4;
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

  // Worker count buttons
  const wGroup = document.createElement('div');
  wGroup.className = 'uviz-control-group';
  wGroup.setAttribute('role', 'group');
  wGroup.setAttribute('aria-label', 'ワーカースレッド数を選択');

  for (const wCount of WORKER_COUNTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'uviz-btn';
    btn.textContent = `ワーカー ${wCount}`;
    btn.setAttribute('aria-label', `ワーカースレッド数を ${wCount} に設定する`);
    btn.addEventListener('click', () => {
      workerCount = wCount;
      updateReadoutAndButtons();
      renderSvg();
    });
    workerButtons.set(wCount, btn);
    wGroup.appendChild(btn);
  }

  motionBtn = document.createElement('button');
  motionBtn.type = 'button';
  motionBtn.className = 'uviz-btn';
  motionBtn.textContent = animRunning ? '時間軸を止める' : '時間軸を動かす';
  motionBtn.setAttribute('aria-pressed', animRunning ? 'true' : 'false');
  motionBtn.setAttribute('aria-label', '時間軸の進行バーのアニメーションを切り替える');
  motionBtn.addEventListener('click', () => {
    animRunning = !animRunning;
    motionBtn.textContent = animRunning ? '時間軸を止める' : '時間軸を動かす';
    motionBtn.setAttribute('aria-pressed', animRunning ? 'true' : 'false');
    if (animRunning && !ctx.reducedMotion) {
      startLoop();
    } else {
      stopLoop();
      renderSvg();
    }
  });

  shell.toolbar.append(wGroup, motionBtn);

  chipMain = document.createElement('span');
  chipMain.className = 'uviz-chip uviz-chip-code';
  chipJob = document.createElement('span');
  chipJob.className = 'uviz-chip uviz-chip-code';
  chipMemory = document.createElement('span');
  chipMemory.className = 'uviz-chip';
  shell.readout.append(chipMain, chipJob, chipMemory);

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
