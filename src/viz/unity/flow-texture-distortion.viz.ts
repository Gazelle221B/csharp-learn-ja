import type { VizModule } from '../index';
import { palette } from '../_lib/palette';
import '../_lib/player.css';
const titles = { uv: '読む場所を流れの逆へずらす', weights: '二つの位相の重み', jumps: '見えない瞬間に読む場所を飛ばす', normal: '高さの増え方から法線を戻す' };
export default {
  title: '流れのUVと二枚の重み',
  summary: '同じ時刻から二つのUVと重み、傾きから作る法線を計算します。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(titles, props.kind) ? props.kind as keyof typeof titles : 'uv';
    const player = document.createElement('section');
    player.className = 'viz-player';
    player.dataset.kind = kind;
    player.dataset.vizTheme = ctx.getTheme();
    const stopTheme = ctx.onThemeChange((theme) => { player.dataset.vizTheme = theme; });
    player.style.padding = '1rem';
    player.innerHTML = `<h3 class="viz-title">${titles[kind]}</h3><div class="viz-stage"><svg viewBox="0 0 480 440" style="width:100%;height:auto" role="img" aria-label="${titles[kind]}"></svg></div><label style="display:block">時刻 <output>0.25</output>秒<input style="display:block;width:100%;min-height:48px" aria-label="${titles[kind]}の時刻" type="range" min="0" max="2" step="0.01" value="0.25" /></label><div class="viz-controls"><button type="button">再生</button></div><p class="values" aria-live="polite"></p>`;
    el.append(player);
      const slider = player.querySelector<HTMLInputElement>('input')!;
      const button = player.querySelector('button')!;
      button.disabled = ctx.reducedMotion;
      button.setAttribute('aria-label', '時刻を自動再生または停止');
      const svg = player.querySelector('svg')!;
      let frame = 0;
      let playing = false;
      let last = 0;
      const frac = (n: number) => n - Math.floor(n);
      const weight = (t: number) => 1 - Math.abs(1 - 2 * frac(t));
      const number = (n: number) => n.toFixed(3);
      const text = (x: number, y: number, value: string, color = 'currentColor') => {
        const size = Math.max(17, 12 * 480 / (svg.clientWidth || 480));
        return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle">${value}</text>`;
      };
      const line = (x1: number, y1: number, x2: number, y2: number, color: string = palette.reference, width = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/>`;
      const draw = () => {
        const time = Number(slider.value);
        const pa = frac(time), pb = frac(time + 0.5);
        const wa = weight(time), wb = weight(time + 0.5);
        player.querySelector('output')!.textContent = time.toFixed(2);
        let content = '';
        let values = '';
        if (player.dataset.kind === 'weights') {
          content += text(240, 25, '青 A と橙 B の高さを足すと 1');
          for (let i = 0; i <= 4; i++) {
            content += line(45, 70 + i * 65, 440, 70 + i * 65, 'currentColor', 0.4);
            content += text(29, 76 + i * 65, String(1 - i * 0.25));
          }
          for (let i = 0; i < 100; i++) {
            const t1 = i / 100, t2 = (i + 1) / 100;
            content += line(45 + t1 * 395, 330 - weight(t1) * 260, 45 + t2 * 395, 330 - weight(t2) * 260);
            content += line(45 + t1 * 395, 330 - weight(t1 + 0.5) * 260, 45 + t2 * 395, 330 - weight(t2 + 0.5) * 260, palette.heap);
          }
          content += line(45 + pa * 395, 60, 45 + pa * 395, 340, palette.accent, 2);
          content += text(45, 360, '0秒') + text(240, 360, '0.5秒') + text(440, 360, '1秒');
          content += text(240, 410, `A ${number(wa)} + B ${number(wb)} = ${number(wa + wb)}`);
          values = 'Aが0になる場所ではBが1になり、Aの巻き戻しを隠します。';
        } else if (player.dataset.kind === 'normal') {
          const dx = 0.3 * Math.cos(time * Math.PI), dy = -0.2;
          const length = Math.sqrt(dx * dx + dy * dy + 1);
          content += text(240, 30, '横へ1進む間に高さが増える量');
          content += line(60, 315, 420, 315, 'currentColor', 1);
          content += line(60, 350, 60, 85, 'currentColor', 1);
          content += line(90, 290, 390, 290 - dx * 300, palette.heap, 7);
          content += text(240, 365, `横の増え方 = ${number(dx)}`);
          const startX = 240, startY = 290 - dx * 150;
          content += line(startX, startY, startX - dx / length * 190, startY - 190 / length, palette.reference, 7);
          content += text(250, 65, '青い棒が面から出る向き');
          content += text(240, 405, `法線 (${number(-dx / length)}, ${number(-dy / length)}, ${number(1 / length)})`);
          values = `AGへ保存する値は (${number((dx + 1) / 2)}, 0.400)。2倍して1を引くと (${number(dx)}, -0.200) へ戻ります。`;
        } else {
          const jump = player.dataset.kind === 'jumps' ? 0.24 : 0;
          const ax = 0.6 - 0.2 * pa + (time - pa) * jump;
          const ay = 0.4 + 0.1 * pa;
          const bx = 0.6 - 0.2 * pb + 0.5 + (time - pb) * jump;
          const by = 0.4 + 0.1 * pb + 0.5;
          content += text(240, 25, player.dataset.kind === 'jumps' ? 'Uの飛び先は1周期ごとに0.24増える' : 'UV (0.6, 0.4)、流れ (0.2, -0.1)');
          const left = 65, top = 65, size = 295;
          for (let i = 0; i <= 5; i++) {
            content += line(left + i * size / 5, top, left + i * size / 5, top + size, 'currentColor', 0.5);
            content += line(left, top + i * size / 5, left + size, top + i * size / 5, 'currentColor', 0.5);
          }
          const dot = (u: number, v: number, label: string, color: string) => {
            const x = left + frac(u) * size, y = top + (1 - frac(v)) * size;
            return `<circle cx="${x}" cy="${y}" r="9" fill="${color}"/>` + text(x, y - 16, label, color);
          };
          content += dot(0.6, 0.4, '元', 'currentColor');
          content += dot(ax, ay, 'A', palette.reference) + dot(bx, by, 'B', palette.heap);
          content += text(210, 390, `A (${number(ax)}, ${number(ay)}) 重み ${number(wa)}`);
          content += text(210, 423, `B (${number(bx)}, ${number(by)}) 重み ${number(wb)}`);
          values = '画像の外へ出た座標は小数部分へ戻します。青と橙の点が、実際に画像を読む位置です。';
        }
        svg.innerHTML = content;
        player.querySelector('.values')!.textContent = values;
      };
      const tick = (now: number) => {
        if (!playing) return;
        if (last) slider.value = String((Number(slider.value) + (now - last) / 1000) % 2);
        last = now; draw(); frame = requestAnimationFrame(tick);
      };
      slider.addEventListener('input', draw);
      button.addEventListener('click', () => {
        playing = !playing; button.textContent = playing ? '停止' : '再生'; last = 0;
        if (playing) frame = requestAnimationFrame(tick); else cancelAnimationFrame(frame);
      });

    const resize = new ResizeObserver(draw);
    resize.observe(svg);
    draw();
    return () => {
      playing = false;
      stopTheme();
      resize.disconnect();
      cancelAnimationFrame(frame);
      player.remove();
    };
  },
} satisfies VizModule;
