import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, canvas, label } from '../_lib/svg';
import { palette } from '../_lib/palette';
import './version-timeline.css';

// The years, pairings and examples follow the table on reference/csharp-versions.
const releases = [
  ['1.0', 2002, '.NET Framework 1.0', 'クラス', 'データと処理をまとめる設計図を書けます。'],
  ['2.0', 2005, '.NET Framework 2.0', 'ジェネリック', '入れる値の型を後から選べる入れ物を作れます。'],
  ['3.0', 2007, '.NET Framework 3.5', 'LINQ のクエリ式', '並んだデータから欲しい値を選ぶ書き方が加わりました。'],
  ['4.0', 2010, '.NET Framework 4', '名前付き引数', '処理に値を渡すとき、受け取り先の名前を指定できます。'],
  ['5.0', 2012, '.NET Framework 4.5', 'async / await', '作業の完了を待つ間、呼び出し元に順番を返せます。'],
  ['6.0', 2015, '.NET Framework 4.6', '文字列補間', '文の途中に値を埋め込む書き方が加わりました。'],
  ['7.0', 2017, '.NET Framework 4.7 / .NET Core 1.x', 'タプルと分解', '複数の値をまとめたり、別々の変数へ戻したりできます。'],
  ['7.1', 2017, '.NET Framework 4.7.1 / .NET Core 2.0', '非同期の Main', 'プログラムの入口でも作業の完了を待てます。'],
  ['7.2', 2017, '.NET Framework 4.7.1 / .NET Core 2.0', 'readonly struct', '作った後に自分の中身を変えない型を書けます。'],
  ['7.3', 2018, '.NET Framework 4.7.2 / .NET Core 2.1', 'タプルの等値比較', 'まとめた値の各要素を、一度に比べられます。'],
  ['8.0', 2019, '.NET Core 3.x', 'null 許容参照型', '値がない可能性を型に書き、警告で確かめられます。'],
  ['9.0', 2020, '.NET 5', 'レコード', '中身の値で比べるデータの型を短く書けます。'],
  ['10', 2021, '.NET 6', 'global using', '同じプロジェクトの全ファイルで名前を省けます。'],
  ['11', 2022, '.NET 7', '生文字列リテラル', '引用符や改行を、そのまま文字列に書けます。'],
  ['12', 2023, '.NET 8', 'コレクション式', '角かっこに値を並べて、入れ物を作れます。'],
  ['13', 2024, '.NET 9', 'params の対象拡大', '個数を自由に渡す引数に、配列以外も使えます。'],
  ['14', 2025, '.NET 10', '拡張メンバー', '既存の型に、プロパティなども後から足せます。'],
] as const;

export default {
  title: '書き方が増えてきた順をたどる',
  summary: '2002年から2025年の時間軸で、各版に加わった機能と同時期の.NETを対にして示します。',
  mount(el, ctx) {
    return mountPlayer(el, ctx, {
      title: '書き方が増えてきた順をたどる',
      summary: '時間軸の三角が今見ている公開年です。前へ・次へで全17版をたどれます。',
      steps: () => releases.map(([version, year, , feature, note]) =>
        `${year} 年の C# ${version} では「${feature}」が加わりました。${note}`),
      render(stage, index, width) {
        const [version, year, runtime, feature] = releases[index]!;
        const left = 22;
        const right = width - 22;
        const position = (value: number) => left + (value - 2002) / 23 * (right - left);
        const timeline = canvas(stage, width, 98, `${year}年のC# ${version}。2002年から2025年の時間軸。`);
        arrow(timeline, left, 45, right, 45);
        for (const tick of [2002, 2012, 2025]) {
          label(timeline, position(tick), 72, String(tick), { size: 12, align: 'middle' });
        }
        const marker = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        marker.setAttribute('d', `M ${position(year) - 6} 29 L ${position(year) + 6} 29 L ${position(year)} 42 Z`);
        marker.setAttribute('fill', palette.accent);
        timeline.append(marker);
        label(timeline, width / 2, 12, `今見ている版の公開年：${year}`, { align: 'middle', size: 14, bold: true });

        const pairing = document.createElement('div');
        pairing.className = 'version-pairing';
        for (const [heading, content] of [
          [`C# ${version}`, `加わった書き方の例\n${feature}`],
          ['同時期の .NET', runtime],
        ]) {
          const card = document.createElement('div');
          const title = document.createElement('strong');
          title.textContent = heading!;
          const detail = document.createElement('span');
          detail.textContent = content!;
          card.append(title, detail);
          pairing.append(card);
        }
        stage.append(pairing);
      },
    });
  },
} satisfies VizModule;
