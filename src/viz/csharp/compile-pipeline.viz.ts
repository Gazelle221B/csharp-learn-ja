import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'C# が実行されるまで';
const summary = 'C# ソースが Roslyn、IL、JIT を経て、CPU が実行できる機械語になる流れ。';
const phases = [
  { name: 'C# ソース', detail: ['人が書くプログラム', 'int answer = 2 + 3;'], note: 'まず、人が読み書きする C# のソースを書きます。この時点では CPU がそのまま実行できる命令にはなっていません。' },
  { name: 'Roslyn', detail: ['構文・型などを確認', 'エラーがあればここで報告'], note: 'C# コンパイラの Roslyn が、文法や型の使い方を調べます。問題がなければ、実行環境に渡す中間言語 IL を生成します。' },
  { name: 'IL / DLL', detail: ['例：引数を足す IL', 'ldarg.0 → ldarg.1 → add → ret'], note: 'DLL などのアセンブリには、IL と型やメソッドの情報が入ります。図の IL は足し算メソッドのイメージで、コンパイラの最適化により実際の命令は変わります。' },
  { name: 'ランタイム / JIT', detail: ['メソッドが必要になったとき', '実行する CPU 用に変換'], note: '.NET ランタイムは実行を支え、JIT コンパイラは必要なメソッドを機械語へ変換します。ここでは JIT を使う一般的な実行経路を示しています。' },
  { name: '機械語 / CPU', detail: ['CPU ごとの命令', '読み込み → 加算 → 戻る'], note: 'CPU が機械語を実行して、計算結果を得ます。AOT のように事前に機械語を作る方式もありますが、この図ではソースから JIT を通る流れを追いました。' },
];

export default {
  title, summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title, summary, steps: () => phases.map(phase => phase.note),
      render(stage, index, width) {
        const svg = canvas(stage, width, 490, summary);
        const center = width / 2;
        phases.forEach((phase, i) => {
          box(svg, 12, 12 + i * 70, width - 24, 48, [phase.name], i === index ? 'accent' : 'neutral');
          if (i < phases.length - 1) arrow(svg, center, 62 + i * 70, center, 78 + i * 70);
        });
        label(svg, 16, 390, 'この段階の中身', { bold: true });
        phases[index]!.detail.forEach((line, i) => {
          label(svg, 16, 422 + i * 28, line, { size: width < 360 ? 12 : 14 });
        });
      },
    });
  },
} satisfies VizModule;
