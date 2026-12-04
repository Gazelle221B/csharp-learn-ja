import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'C# が実行されるまで';
const summary = '人が書いた C# のコードを、CPU が直接実行できる命令（機械語）に変える流れを追います。';
const phases = [
  { name: 'C# ソース', detail: ['人が書くプログラム', 'int answer = 2 + 3;'], note: 'まず、人が読み書きする C# のソースを書きます。この時点では CPU がそのまま実行できる命令にはなっていません。' },
  { name: 'Roslyn', detail: ['文法・型を確認', 'エラーがあればここで報告'], note: 'Roslyn は C# のコードを読み、文法や値の種類（型）の使い方を調べるコンパイラです。問題がなければ、実行に向けて別の形式の命令に変えます。この途中の形式を中間言語（IL）と呼びます。' },
  { name: 'IL / DLL', detail: ['例：受け取った 2 つの数を足す IL', 'ldarg.0 → ldarg.1 → add → ret'], note: '命令や、処理をひとまとめにしたメソッドなどの情報を、DLL などのファイルに収めます。このまとまりをアセンブリと呼びます。図は、受け取った 2 つの数（引数）を足して結果を返す IL の例です。コンパイラは効率のよい命令に置き換えることもあります（最適化）。' },
  { name: 'ランタイム / JIT', detail: ['メソッドが必要になったとき', '実行する CPU 用に変換'], note: 'プログラムの実行を支える .NET ランタイムが、IL を読み込みます。この図では、必要になったメソッドの IL を、その CPU 用の機械語に変えます。この実行時の変換を JIT コンパイルと呼びます。' },
  { name: '機械語 / CPU', detail: ['CPU ごとの命令', '読み込み → 足し算 → 結果を返す'], note: 'CPU が機械語の命令を実行し、足し算の結果が出ます。プログラムを動かす前に機械語を作っておく方式もあり、AOT コンパイルと呼びます。' },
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
