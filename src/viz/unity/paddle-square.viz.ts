import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { palette, type Tone } from '../_lib/palette';

const examples = {
  reflection: {
    title: '壁を越えた分だけ折り返す',
    notes: ['壁の内側はX=10、球の半幅は0.5。球の中心が進める端は9.5です。', '中心が10.2まで進むと、端を0.7越えています。', '9.5から0.7戻した8.8へ置き、横速度8を−8へ変えます。'],
  },
  hit: {
    title: '幅を足して、当たる範囲を調べる',
    notes: ['パドルの中心は0、半幅は4。球の半幅は0.5です。', '中心どうしが4.5離れても、二つの端は触れています。係数は4.5÷4.5=1です。', '中心を4.501へ動かすと隙間ができます。係数が1より大きいので外れます。'],
  },
  rewind: {
    title: '接触した時刻の位置で判定する',
    notes: ['開始位置は(1.6,−9)、速度は(8,−10)。0.1秒で(2.4,−10)へ進みます。', '接触からの時間は(−10+9.5)÷−10=0.05秒。接触位置はX=2です。', '係数2÷4.5で速度を80÷9へ変更。残る0.05秒を進めるとX=2.44444、Z=−9です。'],
  },
  shrink: {
    title: '得点した側のパドルが短くなる',
    notes: ['人のパドルは0点で半幅4、全幅8です。勝つには3点必要です。', '1点では割合1÷(3−1)=0.5。半幅は4と1の中間の2.5、全幅5です。', '2点では半幅1、全幅2です。3点を取ると試合終了。次の試合で全幅8へ戻ります。'],
  },
  spring: {
    title: '画面を元へ戻す計算を小さく分ける',
    notes: ['開始位置Y=20、上向き速度40。目標位置も20なので、最初は減速だけ働きます。', '1/60秒後の速度は40−10×40÷60=33.33333。位置は20.55556です。', '次は目標との差−0.55556も使います。加速度は約−388.88889、速度26.85185、位置21.00309です。'],
  },
};

export default {
  title: 'Paddle Square の判定を数で追う',
  summary: '境界、接触時刻、得点による幅、カメラの動きを一段ずつ確かめます。',
  mount(el, ctx, props = {}) {
    const kind = props.kind as keyof typeof examples;
    const selected = Object.hasOwn(examples, kind) ? kind : 'reflection';
    const example = examples[selected];
    return mountPlayer(el, ctx, {
      title: example.title,
      summary: example.notes.join(' '),
      steps: () => example.notes,
      render(stage, step, width) {
        const scale = Math.min(width / 280, 2);
        const svg = canvas(stage, width, 290 * scale, example.notes[step]!);
        const x = (value: number) => width / 2 + (value - 140) * scale;
        const y = (value: number) => value * scale;
        const text = (u: number, v: number, value: string, tone?: Tone) =>
          label(svg, x(u), y(v), value, { size: 13 * scale, align: 'middle', tone });
        const rectangle = (u: number, v: number, w: number, h: number, tone: Tone) => {
          const rect = document.createElementNS(svg.namespaceURI, 'rect');
          for (const [key, value] of Object.entries({ x: x(u), y: y(v), width: w * scale, height: h * scale,
            fill: palette[tone], opacity: 0.65 })) rect.setAttribute(key, String(value));
          svg.append(rect);
        };
        if (selected === 'reflection') {
          rectangle(160, 45, 12, 160, 'neutral');
          text(166, 26, '壁の内側 X = 10');
          const center = [140, 168, 112][step]!;
          rectangle(center - 20, 106, 40, 40, 'value');
          text(88, 180, ['球の中心の端 9.5', '越えた分 0.7', '戻した中心 8.8'][step]!);
          arrow(svg, x(step === 2 ? 168 : 80), y(90), x(step === 2 ? 112 : 150), y(90), 'reference');
          text(140, 240, ['半幅0.5を壁から引く', '移動後のX = 10.2', '2 × 9.5 − 10.2 = 8.8'][step]!);
        } else if (selected === 'hit') {
          rectangle(35, 140, 160, 24, 'reference');
          const center = step === 0 ? 115 : step === 1 ? 205 : 215;
          rectangle(center - 10, 120, 20, 20, step === 2 ? 'warning' : 'value');
          text(115, 190, 'パドルの端 −4 ～ +4');
          text(140, 55, ['球の半幅 0.5', '球の中心 +4.5', '球の中心 +4.501'][step]!);
          text(140, 240, ['中心どうしの差を使う', '接触を含む −1 ≦ 係数 ≦ 1', '図の隙間は見えるよう拡大'][step]!);
          if (step > 0) arrow(svg, x(115), y(95), x(center), y(95), step === 2 ? 'warning' : 'success');
        } else if (selected === 'rewind') {
          rectangle(25, 150, 230, 5, 'neutral');
          text(140, 175, '接触する境界 Z = −9.5');
          const points = [[75, 95], [125, 150], [185, 95]];
          points.slice(0, step + 1).forEach(([u, v], index) => {
            rectangle(u! - 7, v! - 7, 14, 14, index === step ? 'value' : 'neutral');
            if (index > 0) arrow(svg, x(points[index - 1]![0]!), y(points[index - 1]![1]!), x(u!), y(v!), 'reference');
          });
          text(140, 35, ['開始 (1.6, −9)', '接触 (2, −9.5)', '移動後 (2.44444, −9)'][step]!);
          text(140, 230, ['0.1秒のうち前半だけ進む', '0.05秒前へ戻して判定', '新しい横速度で残りを進む'][step]!);
        } else if (selected === 'shrink') {
          const lengths = [160, 100, 40];
          for (let i = 0; i <= step; i++) {
            rectangle(140 - lengths[i]! / 2, 65 + i * 60, lengths[i]!, 18, i === step ? 'value' : 'neutral');
            text(140, 99 + i * 60, `${i}点 → 全幅${[8, 5, 2][i]}`);
          }
          text(140, 260, '勝ちに近づくほど守る幅が減る');
        } else {
          box(svg, x(20), y(35), 240 * scale, 70 * scale, [
            ['開始', '1/60秒後', '2/60秒後'][step]!,
            ['Y = 20', 'Y ≈ 20.55556', 'Y ≈ 21.00309'][step]!,
          ], 'value');
          const level = [200, 175, 155][step]!;
          rectangle(115, level, 50, 22, 'reference');
          arrow(svg, x(140), y(level - 6), x(140), y(level - 35), 'success');
          text(140, 245, ['速度40', '速度 ≈ 33.33333', '速度 ≈ 26.85185'][step]!);
        }
      },
    });
  },
} satisfies VizModule;
