import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';

const title = 'Dictionary のハッシュと衝突';
const summary = '辞書は「りんご」などのキーから計算した数を使い、探す場所を絞ります。同じ場所に候補があれば、キーが一致するかを順に確かめます。';

const steps = [
  'キーから計算した数をハッシュ値、候補をまとめる場所をバケットと呼びます。この図のバケットは 4 個です。「りんご」のハッシュ値が 5 なら、4 で割った余りの 1 番に入れます。',
  '「もも」もハッシュ値が 5 なら同じ 1 番に入ります。違うキーのハッシュ値が同じになることを衝突と呼びます。バケットには複数の候補を置けるので、両方を保存できます。',
  '「なし」のハッシュ値は 6 なので、余りは 2 です。「りんご」「もも」とは別のバケットに入ります。',
  '「りんご」を探すときは、同じ計算で 1 番に進みます。先にある「もも」はハッシュ値が同じです。そこで、キーを比べて同じものとして扱えるか（等価性）を確かめます。',
  '「もも」とは一致せず、次の「りんご」と一致しました。キーが別々のバケットにうまく散らばると、調べる候補が少なくて済みます。',
  '同じ 1 番になる「ぶどう」を検索しても、キーが一致しなければ見つかりません。図のハッシュ値とバケット数は、仕組みを示すための例です。',
];

const queries = ['りんご', 'もも', 'なし', 'りんご', 'りんご', 'ぶどう'];

export default {
  title,
  summary,
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title, summary, steps: () => steps,
      render(stage, step, width) {
        const bucket = step === 2 ? 2 : 1;
        const svg = canvas(stage, width, 244, `キー ${queries[step]}、バケット ${bucket}`);
        const available = width - 8;
        const tile = Math.floor((available - 24) / 3);
        const middle = 4 + tile + 12;
        const right = middle + tile + 12;
        box(svg, 4, 5, tile, 53, ['キー', queries[step]], 'reference');
        arrow(svg, 4 + tile, 32, middle, 32, 'accent');
        box(svg, middle, 5, tile, 53, ['ハッシュ値', step === 2 ? '6' : '5'], 'value');
        arrow(svg, middle + tile, 32, right, 32, 'accent');
        box(svg, right, 5, tile, 53, ['4 で割る', `余り ${bucket}`], 'accent');

        label(svg, 4, 81, 'バケット', { bold: true });
        const bucketWidth = Math.floor((available - 18) / 4);
        for (let i = 0; i < 4; i += 1) {
          box(svg, 4 + i * (bucketWidth + 6), 100, bucketWidth, 44,
            [String(i), i === 1 || (i === 2 && step >= 2) ? '候補あり' : '空'],
            i === bucket ? 'accent' : 'neutral');
        }

        label(svg, 4, 165, `${bucket} 番の候補`, { bold: true });
        if (step === 2) {
          box(svg, 4, 180, available, 55, ['なし', 'ハッシュ値 6'], 'value');
        } else if (step === 0) {
          box(svg, 4, 180, available, 55, ['りんご', 'ハッシュ値 5'], 'value');
        } else {
          const half = Math.floor((available - 24) / 2);
          box(svg, 4, 180, half, 55, ['もも', step >= 3 ? 'キーが異なる' : 'ハッシュ値 5'],
            step >= 3 ? 'warning' : 'value');
          arrow(svg, 4 + half + 3, 208, 4 + half + 21, 208, 'accent');
          box(svg, 4 + half + 24, 180, half, 55,
            ['りんご', step === 4 ? 'キーが一致' : step === 5 ? 'キーが異なる' : 'ハッシュ値 5'],
            step === 4 ? 'success' : step === 5 ? 'warning' : 'value');
        }
      },
    });
  },
} satisfies VizModule;
