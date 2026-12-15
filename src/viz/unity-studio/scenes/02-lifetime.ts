import { Pen } from '../draw.ts';
import { scene } from '../lab.ts';

type Ref = 'null' | 'alive' | 'gone';
export const equalsNull = (state: Ref) => state !== 'alive';
export const isNull = (state: Ref) => state === 'null';
export const savedValue = (when: 'before' | 'after', code: number) => when === 'before' ? 3 : code;
/** static の来場者数が、その回の再生で何人から始まるか。1 回の再生で 3 人増える。 */
export const staticStart = (play: number, reload: boolean) => reload ? 0 : (play - 1) * 3;
/** 改名した欄を読む。now は新しい名前、old は古い名前で保存された値。 */
export const loadHour = (saved: { now?: number; old?: number }, former: boolean) =>
  saved.now ?? (former ? saved.old : undefined) ?? 8;

const moments = [['ask', '頼んだ直後'], ['rest', 'Update の残り'], ['draw', '描く直前'], ['next', '次のコマ']] as const;

const destroy = scene({
  title: '「昼」の札は、いつ壁から消えるか',
  alt: '朝、昼、夜の三枚の札と、一コマの進み方',
  controls: [{ type: 'pick', name: 'moment', label: '見る時点', options: moments, value: 'ask' }],
  draw({ moment }) {
    const now = moments.findIndex(([key]) => key === moment);
    const gone = now >= 2;
    const pen = new Pen(286).window(6, 202, 308, 'Console に枚数を出すと', [
      ['Destroy の次の行', '3 枚', now === 0], ['次のコマの Update', now === 3 ? '2 枚' : 'まだ出ない', now === 3],
    ]).box(14, 12, 292, 108, { tone: 'line', fill: 'panel' });
    ['朝', '昼', '夜'].forEach((name, i) => {
      const x = 68 + i * 92;
      const leaving = i === 1;
      if (leaving && gone) {
        pen.box(x - 34, 34, 68, 62, { tone: 'muted', dash: true, weight: 1.5 }).text(x, 65, 'もうない', { tone: 'muted' });
        return;
      }
      const tone = leaving ? 'warn' : 'blue';
      pen.line(x, 18, x, 34, { tone: 'earth' }).box(x - 34, 34, 68, 62, { tone, fill: tone, soft: true, dash: leaving });
      pen.text(x, leaving ? 55 : 65, name, { size: 20, bold: true });
      if (leaving) pen.text(x, 81, '予約済み', { tone: 'warn', size: 13, bold: true });
    });
    pen.line(40, 150, 280, 150, { tone: 'line', weight: 4 });
    ['直後', '残り', '描く前', '次'].forEach((name, i) => {
      const x = 40 + i * 80;
      const on = i === now;
      pen.dot(x, 150, on ? 9 : 5, { tone: on ? 'accent' : 'muted', fill: on ? 'accent' : 'paper' })
        .text(x, 180, name, { size: 13, bold: on, tone: on ? 'accent' : 'ink' });
    });
    return {
      pen,
      head: gone ? '壁にある札 2 枚' : '壁にある札 3 枚（1 枚は予約済み）',
      note: gone ? 'Update が一通り終わり、画面を描く前に片付きました。次のコマで昼の札へ話しかけても、相手はいません。'
        : 'この Update で予約した直後には、まだ昼の札が見えます。すぐに数えると 3 枚です。',
    };
  },
});

const check = scene({
  title: '変数が持っているのは、札そのものではない',
  alt: '変数から C# 側の控え、Unity の案内板へつながる線を見る図',
  controls: [
    { type: 'pick', name: 'state', label: '案内板の状態', options: [['alive', 'ある'], ['gone', '片付けた'], ['null', 'null を入れた']], value: 'gone' },
    { type: 'pick', name: 'ask', label: '確かめ方', options: [['eq', '== null'], ['is', 'is null'], ['dot', '?.']], value: 'is' },
  ],
  draw({ state, ask }) {
    const pen = new Pen(246).window(6, 186, 308, '再生中の Inspector', [
      ['Board', { alive: '案内板 (Game Object)', gone: 'Missing (Game Object)', null: 'None (Game Object)' }[state], state === 'gone'],
    ]);
    const card = (x: number, w: number, top: string, bottom: string, tone: 'blue' | 'violet' | 'good' | 'muted', dash = false) =>
      pen.box(x, 30, w, 76, { tone, fill: tone, soft: true, dash })
        .text(x + w / 2, 54, top, { size: 13, bold: true }).text(x + w / 2, 82, bottom, { size: 13, tone });
    card(6, 74, '変数', 'board', 'blue');
    if (state === 'null') pen.text(120, 68, '行き先なし', { at: 'start', tone: 'muted', bold: true });
    else {
      card(118, 80, 'C# の控え', '残っている', 'violet');
      pen.arrow(82, 68, 115, 68, { tone: 'blue', weight: 3 });
      const alive = state === 'alive';
      card(236, 78, '案内板', alive ? 'ある' : 'もうない', alive ? 'good' : 'muted', !alive);
      if (alive) pen.arrow(200, 68, 233, 68, { tone: 'violet', weight: 3 });
      else {
        pen.line(200, 68, 234, 68, { tone: 'warn', dash: true, weight: 3 })
          .line(209, 59, 225, 77, { tone: 'warn', weight: 3 }).line(225, 59, 209, 77, { tone: 'warn', weight: 3 });
      }
    }
    const eye = state === 'null' ? 43 : ask === 'eq' ? 275 : 158;
    pen.arrow(eye, 148, eye, 112, { tone: 'accent', weight: 4 })
      .text(Math.min(272, Math.max(48, eye)), 164, 'ここを見る', { tone: 'accent', bold: true });
    const yes = (value: boolean) => value ? 'True' : 'False';
    const result = ask === 'eq' ? `board == null → ${yes(equalsNull(state))}`
      : ask === 'is' ? `board is null → ${yes(isNull(state))}`
        : `board?.name → ${{ null: '先へ進まない', alive: '名前を読める', gone: '先へ進んで失敗' }[state]}`;
    return {
      pen,
      head: result,
      note: state === 'null' ? '変数が空なので、どの確かめ方でも相手がいないと分かります。違いが出るのは「片付けた」ときです。'
        : state === 'alive' ? '控えも案内板も残っています。どの確かめ方でも、使ってよいと分かります。'
          : ask === 'eq' ? 'Unity の == は、案内板が残っているかまで調べます。片付けたかもしれない物にはこれを使います。'
            : 'C# の控えが残っているため、ここだけ見ると「何かある」と答えます。案内板が消えたことには気付けません。',
    };
  },
});

const values = scene({
  title: '同じ欄の値が、三か所にある',
  alt: 'スクリプトの最初の値、シーンに保存した値、実行中の値を並べた図',
  controls: [
    { type: 'range', name: 'code', label: 'スクリプトに書いた最初の値', min: 1, max: 9, value: 5 },
    { type: 'pick', name: 'when', label: 'この看板を付けたのは', options: [['before', '値が 3 のころ'], ['after', '値を直した後']], value: 'before' },
    { type: 'pick', name: 'phase', label: '今の状態', options: [['edit', '編集中'], ['play', '実行中に 1 へ'], ['stop', '止めた後']], value: 'edit' },
  ],
  draw({ code, when, phase }) {
    const saved = savedValue(when, code);
    const running = phase === 'play' ? 1 : undefined;
    const pen = new Pen(222).window(6, 162, 308, 'この看板の Inspector', [['Open Hour', running ?? saved, true]]);
    const slot = (x: number, title: string, value: number | undefined, tone: 'muted' | 'blue' | 'accent', active: boolean) => {
      pen.box(x, 20, 88, 96, { tone, fill: tone, soft: true, weight: active ? 4 : 1.5, dash: value === undefined })
        .text(x + 44, 42, title, { size: 13, bold: true }).text(x + 44, 82, value ?? '-', { size: 32, bold: true, tone });
      if (active) pen.text(x + 44, 140, '▲ 使う値', { tone: 'accent', bold: true });
    };
    slot(6, 'スクリプト', code, 'muted', false);
    slot(116, '保存', saved, 'blue', running === undefined);
    slot(226, '実行中', running, 'accent', running !== undefined);
    if (when === 'after') pen.arrow(96, 68, 114, 68, { tone: 'muted', weight: 3 });
    if (running !== undefined) pen.arrow(206, 68, 224, 68, { tone: 'blue', weight: 3 });
    return {
      pen,
      head: `看板が使う値は ${running ?? saved}`,
      note: phase === 'play' ? '始めるときに保存した値を写し、そこから 1 へ変えました。保存した値には触れていません。'
        : phase === 'stop' ? `実行中の 1 は捨てられ、保存してある ${saved} に戻りました。`
          : when === 'before' ? 'スクリプトの数字を動かしても、前から付いている看板には保存した 3 が使われます。'
            : '新しく付けたときは、スクリプトの最初の値が写って保存されます。',
    };
  },
});

const rename = scene({
  title: '欄の名前を変えたら、9 時はどこへ行くか',
  alt: '古い名前と新しい名前の引き出しから開館時刻を探す図',
  controls: [
    { type: 'pick', name: 'file', label: 'シーンの保存', options: [['old', '改名の前だけ'], ['new', '改名の後に 10 で保存']], value: 'old' },
    { type: 'pick', name: 'former', label: '古い名前の案内', options: [['no', 'なし'], ['yes', 'あり']], value: 'no' },
  ],
  draw({ file, former }) {
    const saved = file === 'old' ? { old: 9 } : { now: 10 };
    const hour = loadHour(saved, former === 'yes');
    const from = hour === 10 ? 'now' : hour === 9 ? 'old' : 'code';
    const pen = new Pen(260).window(6, 200, 308, '改名した後の Inspector', [['Start Hour', hour, from === 'code']]);
    const drawer = (y: number, label: string, value: number | undefined, active: boolean) => {
      pen.box(8, y, 166, 44, { tone: active ? 'accent' : 'muted', fill: 'panel', weight: active ? 4 : 1.5, dash: value === undefined })
        .text(20, y + 22, label, { at: 'start' }).text(162, y + 22, value ?? '空', { at: 'end', bold: true, size: 18 });
      if (active) pen.arrow(178, y + 22, 226, 104, { tone: 'accent', weight: 4 });
    };
    drawer(14, 'startHour', saved.now, from === 'now');
    drawer(72, 'openHour', saved.old, from === 'old');
    drawer(142, '最初の値', 8, from === 'code');
    pen.box(232, 66, 80, 72, { tone: 'blue', fill: 'blue', soft: true })
      .text(272, 86, '開館', { size: 13, bold: true }).text(272, 114, `${hour} 時`, { size: 20, bold: true });
    return {
      pen,
      head: `開館は ${hour} 時`,
      note: from === 'code' ? '新しい名前の引き出しは空です。9 は古い名前の所に残っていますが、探してもらえません。'
        : from === 'old' ? '新しい名前が空だったので、案内に書かれた古い名前の引き出しを開けました。'
          : '新しい名前で保存してあるので、古い名前は探しません。案内がなくても 10 時です。',
    };
  },
});

const statics = scene({
  title: '再生のたびに、来場者数は 0 から始まるか',
  alt: '再生した回ごとの、始めと終わりの来場者数を並べた棒グラフ',
  controls: [
    { type: 'range', name: 'plays', label: '再生した回数', min: 1, max: 4, value: 3 },
    { type: 'pick', name: 'reload', label: '再生のたびに C# の状態を作り直すか', options: [['yes', '作り直す'], ['no', '作り直さない']], value: 'no' },
  ],
  draw({ plays, reload }) {
    const floor = 152;
    const pen = new Pen(270).window(6, 186, 308, 'Project Settings の Editor', [
      ['When entering Play Mode', ''], ['', reload === 'yes' ? 'Reload Domain and Scene' : 'Reload Scene only', reload === 'no'],
    ]).line(14, floor, 306, floor, { tone: 'line' });
    for (let play = 1; play <= plays; play++) {
      const x = 24 + (play - 1) * 72;
      const start = staticStart(play, reload === 'yes');
      if (start > 0) {
        pen.box(x, floor - start * 10, 56, start * 10, { tone: 'muted', fill: 'muted', soft: true, dash: true }, 1)
          .text(x + 28, floor - start * 5, `残り ${start}`, { size: 13 });
      }
      pen.box(x, floor - (start + 3) * 10, 56, 30, { tone: 'accent', fill: 'accent', soft: true }, 1)
        .text(x + 28, floor - start * 10 - 15, '+3', { tone: 'accent', bold: true })
        .text(x + 28, floor + 18, `${play} 回目`, { size: 13 });
    }
    const start = staticStart(plays, reload === 'yes');
    return {
      pen,
      head: `${plays} 回目は ${start} 人から始まり、${start + 3} 人で終わる`,
      note: reload === 'yes' ? 'static の変数も、毎回最初の値に戻ります。'
        : '前の再生で数えた分が static の変数に残っています。1 回目だけ正しい、という症状になります。',
    };
  },
});

/** 最後の 1 枚を片付けたあと、数えた枚数。 */
export const countLeft = (way: 'scene' | 'list', nextFrame: boolean) => way === 'scene' && !nextFrame ? 1 : 0;

const closing = scene({
  title: '最後の 1 枚を片付けて、「閉館」を出す',
  alt: '最後の案内板と、入り口の札。数えた枚数が 0 なら閉館と出る',
  controls: [
    { type: 'pick', name: 'way', label: '数える相手', options: [['scene', '画面の案内板'], ['list', '先に外した名簿']], value: 'scene' },
    { type: 'pick', name: 'time', label: '数える時刻', options: [['now', 'Destroy の次の行'], ['next', '次のコマ']], value: 'now' },
  ],
  draw({ way, time }) {
    const left = countLeft(way, time === 'next');
    const pen = new Pen(180).floor(150);
    if (time === 'now') pen.box(26, 50, 76, 52, { tone: 'warn', fill: 'warn', soft: true, dash: true }).line(64, 102, 64, 150, { tone: 'earth', weight: 4 }).text(64, 68, '夜の部', { bold: true }).text(64, 88, '予約済み', { tone: 'warn', size: 13, bold: true });
    else pen.text(64, 110, 'もうない', { tone: 'muted' });
    pen.arrow(116, 92, 172, 92, { tone: 'accent', weight: 3 }).text(144, 72, `${left} 枚`, { tone: 'accent', bold: true });
    pen.box(190, 34, 104, 116, { tone: 'ink', fill: 'panel', weight: 3 }, 2).dot(278, 96, 4, { fill: 'ink' });
    const closed = left === 0;
    pen.box(204, 50, 62, 32, { tone: closed ? 'good' : 'muted', fill: 'paper' }, 3).text(235, 66, closed ? '閉館' : '開館中', { tone: closed ? 'good' : 'ink', bold: true });
    return {
      pen,
      head: closed ? '0 枚と分かり、閉館と出せる' : 'まだ 1 枚と数え、開館中のまま',
      note: way === 'list' ? '名簿は自分で先に外したので、画面の片付けを待たずに 0 と分かります。'
        : time === 'now' ? '画面の案内板には、予約が付いただけです。この 1 回しか調べないなら、閉館はずっと出ません。' : '片付いたあとに数えれば 0 です。ただし、閉館が出るのは 1 コマ遅れます。',
    };
  },
});

const slots = scene({
  title: '同じ「使えない」でも、Inspector の欄が違う',
  alt: '案内板を入れる欄の略図と、使おうとしたときに出る例外の名前',
  controls: [{ type: 'pick', name: 'state', label: '起きたこと', options: [['none', '欄に入れ忘れた'], ['gone', '入れた物を片付けた'], ['code', 'コードで探して失敗']], value: 'none' }],
  draw({ state }) {
    const value = { none: 'None', gone: 'Missing', code: '欄がない' }[state];
    const name = { none: 'UnassignedReference', gone: 'MissingReference', code: 'NullReference' }[state];
    const pen = new Pen(196).window(30, 8, 260, 'Guide（案内係のスクリプト）', [['光らせる色', '黄'], state === 'code' ? ['board', value, true] : ['Board', value, true]]);
    pen.arrow(160, 94, 160, 122, { tone: 'warn', weight: 3 }).text(176, 108, 'board.name を読む', { at: 'start', size: 13 });
    pen.box(30, 128, 260, 56, { tone: 'warn', fill: 'warn', soft: true }, 4).text(160, 146, name, { tone: 'warn', bold: true, size: 16 }).text(160, 168, 'Exception', { tone: 'warn' });
    return {
      pen,
      head: { none: '最初に見るのは、Inspector の空の欄', gone: '最初に見るのは、片付けた場所と順番', code: '最初に見るのは、探して入れる処理' }[state],
      note: { none: '再生する前から None でした。欄に案内板を入れれば直ります。', gone: '前は入っていたので、入れ直すだけでは足りません。誰がいつ片付けたかを探します。', code: 'private の変数なので、ふだんの Inspector には出ません。見つからなかったときの行き先がないかを読みます。' }[state],
    };
  },
});

const playing = scene({
  title: '再生中の変更が、戻る物と残る物',
  alt: 'シーンの看板と、プロジェクトの素材の値を、再生の前、途中、後で比べる図',
  controls: [{ type: 'pick', name: 'phase', label: '見る時点', options: [['0', '再生する前'], ['1', '再生中に 1 へ変更'], ['2', '止めた後']], value: '2' }],
  draw({ phase }) {
    const now = +phase;
    const pen = new Pen(206);
    for (const [row, name, values, tone] of [[0, 'シーンの看板', [3, 1, 3], 'blue'], [1, 'プロジェクトの素材', [3, 1, 1], 'earth']] as const) {
      const y = 44 + row * 92;
      pen.text(8, y - 30, name, { at: 'start', tone, bold: true });
      values.forEach((value, i) => {
        const x = 12 + i * 106;
        const on = i === now;
        pen.box(x, y - 16, 78, 48, { tone: i <= now ? tone : 'line', fill: i <= now ? tone : 'paper', soft: true, weight: on ? 4 : 1.5, dash: i > now }, 5)
          .text(x + 39, y + 8, i <= now ? value : '?', { size: 24, bold: true });
        if (i) pen.arrow(x - 26, y + 8, x - 4, y + 8, { tone: 'muted' });
      });
    }
    ['再生前', '再生中', '止めた後'].forEach((name, i) => pen.text(51 + i * 106, 190, name, { size: 13, bold: i === now, tone: i === now ? 'accent' : 'ink' }));
    return {
      pen,
      head: ['どちらも 3', 'どちらも 1', '看板は 3 に戻り、素材は 1 のまま'][now]!,
      note: ['ここから再生して、どちらの値も 1 に変えます。', '動いている間は、違いが見えません。', '看板は再生用の写しを変えていました。素材は、元の物をそのまま変えていました。'][now]!,
    };
  },
});

type Move = 'inside' | 'only' | 'both';
export const keepsLink = (move: Move) => move !== 'only';

const meta = scene({
  title: '番号の札を、置いていかない',
  alt: 'シーンが番号 42 で花瓶の素材を探し、移した先の札とつながる様子',
  controls: [{ type: 'pick', name: 'move', label: '別のフォルダーへの移し方', options: [['inside', 'Unity の中で移す'], ['only', '外で素材だけ移す'], ['both', '外で .meta も移す']], value: 'only' }],
  draw({ move }) {
    const linked = keepsLink(move);
    const pen = new Pen(274).window(6, 214, 308, 'シーンの花瓶の Mesh Filter', [['Mesh', linked ? '花瓶' : 'Missing (Mesh)', !linked]]);
    pen.box(8, 108, 138, 98, { tone: 'muted', dash: true }, 6).text(77, 194, '前のフォルダー', { size: 13 });
    pen.box(174, 108, 138, 98, { tone: 'muted', fill: 'panel' }, 6).text(243, 194, '新しいフォルダー', { size: 13 });
    pen.vase(204, 176, 54);
    const tag = (x: number, label: string, look: 'good' | 'warn') => pen.box(x, 128, 62, 46, { tone: look, fill: look, soft: true }, 4).text(x + 31, 142, '.meta', { size: 13 }).text(x + 31, 160, label, { bold: true });
    if (!linked) tag(46, '42', 'warn');
    tag(240, linked ? '42' : '87', linked ? 'good' : 'warn');
    pen.box(90, 10, 140, 44, { tone: 'blue', fill: 'blue', soft: true }, 5).text(160, 32, 'シーン: 42 を探す', { bold: true, size: 13 });
    if (linked) pen.arrow(200, 56, 264, 122, { tone: 'good', weight: 4 });
    else pen.arrow(176, 56, 216, 98, { tone: 'warn', weight: 3, dash: true }).text(250, 84, '42 がない', { tone: 'warn', bold: true });
    return {
      pen,
      head: linked ? 'シーンの花瓶は、つながったまま' : 'シーンの花瓶は Missing になる',
      note: { inside: 'Unity が素材と札を一緒に動かします。ふだんは、この方法がいちばん安全です。', only: '移した先で、新しい札 87 が作られました。名前が同じでも、シーンからは別の素材に見えます。', both: '番号の札が一緒に動いたので、フォルダーが変わっても見つかります。' }[move],
    };
  },
});

/** 名簿の 4 枚を順に見たときの扱い。 */
export const visit = (check: 'eq' | 'is') => check === 'eq'
  ? ['光る', '飛ばす', '飛ばす', '光る'] as const : ['光る', '止まる', '届かない', '届かない'] as const;

const roll = scene({
  title: '名簿の四枚を、前から順に見る',
  alt: '入口、片付けた展示室、空の欄、出口の四枚と、それぞれの扱い',
  controls: [{ type: 'pick', name: 'check', label: '飛ばす条件', options: [['is', 'board is null'], ['eq', 'board == null']], value: 'is' }],
  draw({ check }) {
    const pen = new Pen(254).window(6, 168, 308, 'Console', check === 'eq' ? [['入口 を光らせる', ''], ['出口 を光らせる', '']]
      : [['入口 を光らせる', ''], ['MissingReferenceException', '', true]]);
    visit(check).forEach((result, i) => {
      const x = 10 + i * 77;
      const tone = { 光る: 'good', 飛ばす: 'muted', 止まる: 'warn', 届かない: 'line' }[result] as 'good' | 'muted' | 'warn' | 'line';
      pen.box(x, 22, 68, 70, { tone, fill: tone, soft: true, weight: result === '光る' ? 4 : 2, dash: i === 1 || i === 2 }, 5);
      pen.text(x + 34, 48, ['入口', '展示室', '空', '出口'][i]!, { bold: true });
      if (i === 1) pen.text(x + 34, 72, '片付けた', { size: 13 });
      if (i === 2) pen.text(x + 34, 72, 'null', { size: 13 });
      pen.text(x + 34, 122, { 光る: '●', 飛ばす: '→', 止まる: '×', 届かない: '-' }[result], { tone: tone === 'line' ? 'ink' : tone, bold: true, size: 20 }).text(x + 34, 150, result, { size: 13, bold: true });
    });
    return {
      pen,
      head: check === 'eq' ? '二枚が光り、最後まで進む' : '展示室で止まり、出口は光らない',
      note: check === 'eq' ? '片付けた展示室も、空の欄も、同じ条件で飛ばせました。' : 'is null は、片付けた展示室を「ある」と答えます。名前を読もうとした所で止まり、後ろの案内板にも届きません。',
    };
  },
});

const declarations = {
  public: { code: 'public int openHour;', shown: true, own: true, type: true, note: 'public の欄です。ほかのスクリプトからも書き換えられるので、見せるだけなら SerializeField を使います。' },
  serialize: { code: '[SerializeField] int openHour;', shown: true, own: true, type: true, note: '外から書き換えられない欄のまま、Inspector にだけ出せます。見せたいだけなら、まずこの形を選びます。' },
  plain: { code: 'int openHour;', shown: false, own: true, type: true, note: '何も付けないと、このクラスの中だけの欄です。見せる印がないので、値は保存されません。' },
  static: { code: 'public static int openHour;', shown: true, own: false, type: true, note: 'public でも、static の欄は物ごとに分かれていません。どの看板の値として保存するかを決められません。' },
  map: { code: 'public Dictionary<…> hours;', shown: true, own: true, type: false, note: 'Unity 6.0 は、この型をそのままでは保存しません。名前と時刻を組にした List などへ直します。' },
} as const;
export const isSaved = (key: keyof typeof declarations) => {
  const { shown, own, type } = declarations[key];
  return shown && own && type;
};

const fields = scene({
  title: 'この書き方は、Inspector に出るか',
  alt: '欄の書き方と、三つの確かめ、Inspector の略図',
  controls: [{ type: 'pick', name: 'kind', label: '欄の書き方', options: [['public', 'public'], ['serialize', 'SerializeField'], ['plain', '何も付けない'], ['static', 'static'], ['map', 'Dictionary']], value: 'plain' }],
  draw({ kind }) {
    const { code, shown, own, type, note } = declarations[kind];
    const saved = isSaved(kind);
    const pen = new Pen(254).box(6, 6, 308, 38, { tone: 'muted', fill: 'panel', weight: 1.5 }).text(18, 25, code, { at: 'start', bold: true });
    for (const [i, [name, ok]] of ([['見せる印', shown], ['物ごとの欄', own], ['扱える型', type]] as const).entries()) {
      const x = 6 + i * 106;
      const tone = ok ? 'good' : 'warn';
      pen.box(x, 62, 96, 66, { tone, fill: tone, soft: true, weight: ok ? 2 : 4, dash: !ok }, 6).text(x + 48, 82, ok ? '○' : '×', { tone, bold: true, size: 20 }).text(x + 48, 110, name, { size: 13, bold: true });
    }
    pen.arrow(160, 134, 160, 158, { tone: saved ? 'good' : 'line', weight: 4 });
    pen.window(6, 166, 308, '看板の Inspector', saved ? [['Script', '看板'], ['Open Hour', 9, true]] : [['Script', '看板'], ['（この欄は出ない）', '']]);
    return { pen, head: saved ? '欄が出て、シーンに保存される' : '欄は出ず、保存もされない', note };
  },
});

/** 案内板を出し入れした回数から、時計の名簿に残る数を出す。最後は出ている状態。 */
export const registered = (shows: number, tidy: boolean) => tidy ? 1 : shows;

const twice = scene({
  title: '出し入れするたび、呼ばれる回数が増える',
  alt: '時計の名簿に並んだ案内板の控えと、呼ばれる回数',
  controls: [
    { type: 'range', name: 'shows', label: '案内板を表示した回数', min: 1, max: 4, value: 3, unit: ' 回' },
    { type: 'pick', name: 'tidy', label: 'OnDisable で', options: [['no', '何もしない'], ['yes', '登録を外す']], value: 'no' },
  ],
  draw({ shows, tidy }) {
    const count = registered(shows, tidy === 'yes');
    const pen = new Pen(196).dot(48, 88, 34, { tone: 'ink', fill: 'panel', weight: 3 }).line(48, 88, 48, 66, { weight: 4 }).line(48, 88, 64, 96, { weight: 4 }).text(48, 142, '時計', { bold: true });
    pen.text(156, 14, '知らせる相手', { size: 13, tone: 'muted' });
    for (let i = 0; i < 4; i++) {
      const y = 28 + i * 38;
      const on = i < count;
      const tone = !on ? 'line' : i ? 'warn' : 'good';
      pen.box(108, y, 96, 30, { tone, fill: on ? tone : 'paper', soft: true, dash: !on }, 4);
      if (!on) continue;
      pen.text(156, y + 15, '案内板', { size: 13, bold: true }).arrow(206, y + 15, 250, 70 + i * 12, { tone, weight: 3 });
    }
    pen.box(254, 54, 60, 66, { tone: 'blue', fill: 'blue', soft: true, weight: 3 }, 4).text(284, 78, '案内板', { size: 13, bold: true }).text(284, 101, `${count} 回`, { bold: true, tone: count > 1 ? 'warn' : 'good' });
    return {
      pen,
      head: `1 回の知らせで、案内板が ${count} 回呼ばれる`,
      note: count > 1 ? 'OnEnable は表示するたびに動きます。外さずに足すだけなので、同じ相手が名簿に何度も並びました。'
        : tidy === 'yes' ? '隠すときに外し、出すときに足しました。何度出し入れしても、名簿には一つだけです。' : '1 回目だけなら、外し忘れには気付けません。表示した回数を増やしてみてください。',
    };
  },
});

const preferences = scene({
  title: '案内の音量を変えたら、次に開くといくつ？',
  alt: '前回の音量、今のつまみ、次に開いたときの音量を、0 から 10 までの同じ目盛りで比べる',
  controls: [
    { type: 'range', name: 'volume', label: '今のつまみ', min: 0, max: 10, value: 0 },
    { type: 'pick', name: 'action', label: '閉じる前の操作', options: [['save', '決定'], ['cancel', '取り消す'], ['reset', '音量を初期化']], value: 'save' },
  ],
  draw({ volume, action }) {
    const saved = action === 'reset' ? null : action === 'cancel' ? 3 : volume;
    const next = saved ?? 5;
    const pen = new Pen(254);
    for (const [i, [name, level]] of ([['前回の設定', 3], ['今のつまみ', volume], ['次に開くと', next]] as const).entries()) {
      const y = 24 + i * 53;
      const tone = i === 2 ? 'good' : 'blue';
      pen.text(8, y, name, { at: 'start', bold: i === 2 })
        .text(296, y, level, { tone, bold: true, size: 18 });
      for (let step = 0; step < 10; step++) {
        pen.box(94 + 18 * step, y - 12, 14, 24, step < level
          ? { tone, fill: tone } : { tone: 'muted', fill: 'paper', weight: 1 }, 2);
      }
    }
    pen.window(6, 169, 308, '設定の名前　Hall.Volume', [
      ['残した値', saved ?? '記録なし', saved !== null],
      ['記録がないとき', '5', saved === null],
    ]);
    return {
      pen,
      head: `次に開くと音量は ${next}`,
      note: saved === null ? '音量の記録を消したので、読み出すときに指定した 5 を使います。'
        : action === 'cancel' ? 'つまみは動かしても、決定しなければ前回の 3 が残る作りです。'
          : volume === 0 ? '音量 0 を記録しました。記録があるので、初めて開く人向けの 5 は使いません。'
            : '決定したときの値を記録しました。次に開いたときは、同じ名前でその値を読みます。',
    };
  },
});

export const scenes = { preferences, destroy, check, values, rename, statics, closing, slots, playing, meta, roll, fields, twice };
