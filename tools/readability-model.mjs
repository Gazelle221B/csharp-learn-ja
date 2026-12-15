/**
 * 読みやすさと操作しやすさを数値にする部品です。
 *
 * - inspectPage  … ブラウザの中で動き、実際に表示された文字と操作部品の寸法・色を集めます。
 * - それ以外     … 集めた値を基準と比べる、ブラウザに依存しない計算です。
 *
 * ここで測るのは画面の寸法・色・文字数・操作数だけです。
 * 「分かりやすさ」や「頭の負担」そのものではなく、その手掛かり（代理指標）として扱います。
 */

/**
 * 合否に使う基準。docs/UIUX.md に数値があるものはそれに合わせ、ないものは行末に理由を書きます。
 */
export const criteria = Object.freeze({
  bodyFontPx: 16, // 現行の本文 1rem。文字を拡大した試料では拡大率を掛けます。
  bodyLineHeight: 1.7, // 「行間 1.8 前後」
  bodyLineChars: 42, // 「約 40 字」。CSS の 41ic に、約物と欧文の端数 1 字を足した値です。
  inputFontPx: 16, // スマホの入力欄。これより小さいと iOS が入力時に画面を拡大します。
  contrastText: 4.5,
  contrastLarge: 3,
  targetPx: 48,
  denseTargetPx: 24, // マウスで使う常設の目次だけに使う下限（WCAG 2.2 の 2.5.8）。
  overflowPx: 1, // 小数の丸めの許容
  narrowLineChars: 4, // このツールで決めた値。3 行以上あって、いちばん長い行にも 4 字入らない幅は、列のつぶれとみなします。
  firstLessonClicks: 1, // このツールで決めた値。「次にできる操作を分かりやすく示す」の確かめ方です。
});

export const rules = Object.freeze({
  'body-font-size': '本文の文字サイズ',
  'body-line-height': '本文の行間',
  'body-line-length': '本文 1 行の長さ',
  'narrow-text': '1 行に数文字しか入らない文字',
  'input-font-size': 'スマホの入力欄の文字サイズ',
  contrast: '文字と背景の明るさの差',
  'target-size': '押せる範囲',
  'target-covered': '押せる範囲の重なり',
  overflow: 'ページ全体の横はみ出し',
  'clipped-text': '文字の切れ',
  'first-lesson': '最初の単元への入口',
});

/** 測らなかったものは、理由ごとに件数を残します。 */
export const exemptions = Object.freeze({
  'inline-link': '文の途中にあるリンク（行の高さで大きさが決まる）',
  'heading-anchor': '見出しの横に付く、その見出し自身へのリンク',
  'hover-only': 'マウスを重ねるまで透明な部品（タッチ画面の試料では測る）',
  'native-control': '入力欄・つまみ・ラジオボタンなど、ブラウザが形を決める部品（囲むラベルは測る）',
  'background-image': '背景が画像かグラデーションで、1 色に決まらない文字',
  effect: 'filter・合成モードなどで、CSS の色と画面の色が変わる文字',
  svg: 'SVG の図の中の文字',
  disabled: '今は押せない部品の文字',
});

/** マウスで使う画面に常に出ている目次。項目が多く、指ではなくマウスで押します。 */
const DENSE_AREAS = new Set(['sidebar', 'toc']);
const RECT_TOLERANCE = 0.05;
const PROBE_TOLERANCE = 1;

// ---------------------------------------------------------------- 色

/** 半透明の色 top を bottom に重ねます。色は [r, g, b, a] で、a は 0〜1 です。 */
export function over(top, bottom) {
  const alpha = top[3] + bottom[3] * (1 - top[3]);
  if (alpha === 0) return [0, 0, 0, 0];
  const mix = (index) =>
    (top[index] * top[3] + bottom[index] * bottom[3] * (1 - top[3])) / alpha;
  return [mix(0), mix(1), mix(2), alpha];
}

/**
 * 文字から外側へ順に並べた layers（{ color, opacity }）を合成し、画面に出る色を返します。
 * opacity はその要素の中身全体に掛かるので、文字と背景の両方を同じ順に薄めます。
 */
export function resolveColors(color, layers, canvas = [255, 255, 255, 1]) {
  let text = color;
  let background = [0, 0, 0, 0];
  for (const layer of layers) {
    text = over(text, layer.color);
    background = over(background, layer.color);
    if (layer.opacity < 1) {
      text = [...text.slice(0, 3), text[3] * layer.opacity];
      background = [...background.slice(0, 3), background[3] * layer.opacity];
    }
  }
  return { text: over(text, canvas), background: over(background, canvas) };
}

export function luminance([r, g, b]) {
  const [red, green, blue] = [r, g, b].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(first, second) {
  const [low, high] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

/** 24px 以上、または太字で約 18.66px 以上を「大きな文字」とします。 */
export function requiredContrast(fontPx, fontWeight, limits = criteria) {
  const large = fontPx >= 24 || (fontPx >= 18.66 && fontWeight >= 700);
  return large ? limits.contrastLarge : limits.contrastText;
}

// ---------------------------------------------------------------- 判定

const round = (value, digits = 2) => Math.round(value * 10 ** digits) / 10 ** digits;

/** 各操作部品に求める一辺の長さ。常設の目次をマウスで使うときだけ、別の下限を使います。 */
export function requiredTarget({ area }, { touch }, limits = criteria) {
  return !touch && DENSE_AREAS.has(area) ? limits.denseTargetPx : limits.targetPx;
}

/** 見た目の外側まで反応する部品は、反応する広さを使います。1px 刻みで調べるので、1px の差は見た目の寸法を優先します。 */
export function targetSize({ width, height, hitWidth = 0, hitHeight = 0 }) {
  return { width: hitWidth > width + PROBE_TOLERANCE ? hitWidth : width, height: hitHeight > height + PROBE_TOLERANCE ? hitHeight : height };
}

export function targetIsSmall(target, limit) {
  const size = targetSize(target);
  return ['width', 'height'].some((side) =>
    size[side] < limit - (size[side] === target[side] ? RECT_TOLERANCE : PROBE_TOLERANCE));
}

export function evaluateContrast(texts, limits = criteria) {
  return texts.map((item) => {
    const { text, background } = resolveColors(item.color, item.layers);
    const limit = requiredContrast(item.fontPx, item.fontWeight, limits);
    const ratio = contrastRatio(text, background);
    return { ...item, ratio, limit, passed: ratio >= limit };
  });
}

const isCrushed = ({ lines, lineChars }, limits) => lines >= 3 && lineChars < limits.narrowLineChars;

/** 1 画面分の測定値を基準と比べ、外れた箇所をセレクタと測定値つきで返します。 */
export function evaluateSample(sample, limits = criteria) {
  const { width, scale = 1, touch = false } = sample;
  const failures = [];
  const fail = (rule, selector, value, limit, detail, weight) =>
    failures.push({ rule, selector, value, limit, detail, severity: weight });

  for (const block of sample.body) {
    const note = `「${block.text}」`;
    const fontLimit = limits.bodyFontPx * scale;
    if (block.fontPx < fontLimit - 0.01) {
      fail('body-font-size', block.selector, `${round(block.fontPx)}px`, `${fontLimit}px 以上`, note, fontLimit / block.fontPx);
    }
    if (block.lineHeight < limits.bodyLineHeight - 0.01) {
      fail('body-line-height', block.selector, `${round(block.lineHeight)} 倍`, `${limits.bodyLineHeight} 倍以上`, note, limits.bodyLineHeight / block.lineHeight);
    }
    if (block.lineChars > limits.bodyLineChars) {
      fail('body-line-length', block.selector, `${round(block.lineChars, 1)} 字`, `${limits.bodyLineChars} 字以下`, note, block.lineChars / limits.bodyLineChars);
    }
  }

  for (const block of sample.narrow.filter((item) => isCrushed(item, limits))) {
    fail('narrow-text', block.selector, `${block.characters} 字が ${block.lines} 行（最長 ${round(block.lineChars, 1)} 字）`,
      `1 行に ${limits.narrowLineChars} 字以上入る幅`, `「${block.text}」`, block.lines / block.characters);
  }

  if (width < 600) {
    for (const field of sample.fields) {
      if (field.fontPx < limits.inputFontPx - 0.01) {
        fail('input-font-size', field.selector, `${round(field.fontPx)}px`, `${limits.inputFontPx}px 以上`, '', limits.inputFontPx / field.fontPx);
      }
    }
  }

  for (const item of evaluateContrast(sample.texts ?? [], limits)) {
    if (item.passed) continue;
    fail('contrast', item.selector, `${round(Math.floor(item.ratio * 100) / 100)}:1`, `${item.limit}:1 以上`,
      `「${item.text}」${item.fontPx}px`, item.limit / item.ratio);
  }

  for (const target of sample.targets) {
    const limit = requiredTarget(target, { touch }, limits);
    if (targetIsSmall(target, limit)) {
      const size = targetSize(target);
      fail('target-size', target.selector, `${round(size.width, 1)}×${round(size.height, 1)}px`, `${limit}×${limit}px 以上`,
        `「${target.text}」`, limit / Math.max(1, Math.min(size.width, size.height)));
    }
    if (target.coveredBy) {
      fail('target-covered', target.selector, `中央に ${target.coveredBy}`, '中央を押せる', `「${target.text}」`, 1);
    }
  }

  const excess = sample.overflow.scrollWidth - sample.overflow.clientWidth;
  if (excess > limits.overflowPx || (sample.overflow.hidden && sample.overflow.offenders.length)) {
    const offenders = sample.overflow.offenders.length ? sample.overflow.offenders : [{ selector: 'html', excess }];
    for (const offender of offenders) {
      fail('overflow', offender.selector, `${round(offender.excess, 1)}px はみ出し`, `${limits.overflowPx}px 以下`,
        sample.overflow.hidden ? 'はみ出した部分が隠れています' : '', offender.excess);
    }
  }

  for (const clipped of sample.clipped) {
    fail('clipped-text', clipped.selector, `${round(clipped.excess, 1)}px 欠け`, '欠けなし', `「${clipped.text}」${clipped.by} の中`, clipped.excess);
  }
  return failures;
}

/** トップから最初の単元までの操作数の判定です。たどれなかったときは推測せず、失敗にします。 */
export function evaluateJourney(journey, limits = criteria) {
  const { shortest } = journey;
  if (shortest.clicks === null) {
    return [{ rule: 'first-lesson', selector: 'main a[href]', value: 'たどれません',
      limit: `${limits.firstLessonClicks} 操作`, detail: `${shortest.explored} ページを確認`, severity: 99 }];
  }
  const selector = shortest.trail[0].selector;
  const failures = [];
  if (shortest.clicks > limits.firstLessonClicks) {
    failures.push({ rule: 'first-lesson', selector, value: `${shortest.clicks} 操作`,
      limit: `${limits.firstLessonClicks} 操作`, detail: shortest.trail.map(({ text }) => text).join(' → '), severity: shortest.clicks });
  }
  if (!shortest.visibleAtStart) {
    failures.push({ rule: 'first-lesson', selector, value: `下端が上から ${shortest.bottom}px`,
      limit: `最初の画面（高さ ${journey.height}px）に全体が入る`, detail: `「${shortest.trail[0].text}」`, severity: shortest.bottom / journey.height });
  } else if (shortest.coveredBy) {
    failures.push({ rule: 'first-lesson', selector, value: `${shortest.coveredBy} が重なる`,
      limit: '最初の画面で全体を押せる', detail: `「${shortest.trail[0].text}」`, severity: 1 });
  }
  return failures;
}

/** 必要な要素を 1 つも測れていない試料を見つけます。空の画面を「問題なし」にしないためです。 */
export function checkCoverage(sample, requirement) {
  const errors = [];
  if (!sample.targets.length) errors.push('操作部品を 1 つも測れませんでした。');
  if (sample.texts && !sample.texts.length) errors.push('明るさの差を測れる文字がありませんでした。');
  if (requirement.body && !sample.body.length) errors.push('本文を 1 つも測れませんでした。');
  for (const selector of requirement.targets ?? []) {
    if (!sample.required[selector]) errors.push(`測るはずの操作部品がありません: ${selector}`);
  }
  return errors;
}

/** 同じ規則・同じセレクタの失敗をまとめ、いちばん悪い値と、起きた条件を残します。 */
export function groupFailures(entries) {
  const groups = new Map();
  for (const { failure, route, width, theme, scale, state } of entries) {
    const key = `${failure.rule}\n${failure.selector}`;
    const at = { route, width, theme, scale, state };
    let group = groups.get(key);
    if (!group) {
      group = { rule: failure.rule, selector: failure.selector, value: failure.value, limit: failure.limit,
        detail: failure.detail, severity: failure.severity, worstAt: at, count: 0, routes: new Set(), widths: new Set(), themes: new Set(), scales: new Set() };
      groups.set(key, group);
    }
    group.count++;
    group.routes.add(route);
    group.widths.add(width);
    group.themes.add(theme);
    group.scales.add(scale);
    if (failure.severity > group.severity) {
      Object.assign(group, { value: failure.value, limit: failure.limit, detail: failure.detail, severity: failure.severity, worstAt: at });
    }
  }
  const order = Object.keys(rules);
  return [...groups.values()]
    .sort((a, b) => order.indexOf(a.rule) - order.indexOf(b.rule)
      || b.routes.size - a.routes.size || b.count - a.count || a.selector.localeCompare(b.selector, 'en'))
    .map(({ severity, routes, widths, themes, scales, ...group }) => ({ ...group,
      routes: [...routes], widths: [...widths].sort((a, b) => a - b), themes: [...themes], scales: [...scales] }));
}

const countBy = (items) => items.reduce((counts, item) => {
  counts[item] = (counts[item] ?? 0) + 1;
  return counts;
}, {});
const smallest = (values) => values.length ? round(Math.min(...values)) : null;
const largest = (values) => values.length ? round(Math.max(...values)) : null;

/** 1 画面分の測定値を、前後の比較に使える短い形にします。測れなかった値は null です。 */
export function summarizeSample(sample, limits = criteria) {
  const contrast = sample.texts && evaluateContrast(sample.texts, limits);
  const sizes = sample.targets.map((target) => ({ target, limit: requiredTarget(target, sample, limits) }));
  const failed = sizes.filter(({ target, limit }) => targetIsSmall(target, limit));
  const tall = sample.body.filter(({ lines }) => lines > 1);
  return {
    body: {
      measured: sample.body.length,
      fontPxMin: smallest(sample.body.map(({ fontPx }) => fontPx)),
      lineHeightMin: smallest(sample.body.map(({ lineHeight }) => lineHeight)),
      lineCharsMax: largest(sample.body.map(({ lineChars }) => lineChars)),
      // 2 行以上の段落で、折り返すまでに並んだ字数の中央値
      lineCharsTypical: median(tall.map(({ lineChars }) => lineChars)),
    },
    contrast: contrast && {
      measured: contrast.reduce((sum, { count }) => sum + count, 0),
      min: smallest(contrast.map(({ ratio }) => ratio)),
      below: contrast.filter(({ passed }) => !passed).reduce((sum, { count }) => sum + count, 0),
      excluded: sample.textExempt,
    },
    targets: {
      measured: sample.targets.length,
      failed: failed.length,
      failedByArea: countBy(failed.map(({ target }) => target.area)),
      below48: sample.targets.filter((target) => targetIsSmall(target, limits.targetPx)).length,
      excluded: sample.targetExempt,
    },
    overflowPx: Math.max(0, sample.overflow.scrollWidth - sample.overflow.clientWidth),
    clippedTexts: sample.clipped.length,
    narrowTexts: sample.narrow.filter((item) => isCrushed(item, limits)).length,
    smallestText: sample.smallestText,
    firstView: sample.firstView,
    longest: sample.longest,
    pageScreens: round(sample.pageHeight / sample.height, 1),
  };
}

export function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return round(sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2);
}

// ---------------------------------------------------------------- ブラウザの中での測定

/**
 * page.evaluate に渡すので、この関数は外の変数を使いません。
 * 画面の上端にいる状態で呼びます。押せる範囲を調べるために途中で動かし、最後に上端へ戻します。
 */
export function inspectPage({ withContrast = true, required = [], within = null } = {}) {
  const doc = document.documentElement;
  const number = (value) => Number.parseFloat(value) || 0;
  const readable = /[\p{L}\p{N}]/u;
  const clean = (text) => text.replace(/\s+/g, ' ').trim();
  const charCount = (text) => [...text.replace(/\s+/g, '')].length;
  const excerpt = (text, size = 28) => {
    const characters = [...clean(text)];
    return characters.length > size ? `${characters.slice(0, size).join('')}…` : characters.join('');
  };
  const styles = new WeakMap();
  const styleOf = (element) => {
    if (!styles.has(element)) styles.set(element, getComputedStyle(element));
    return styles.get(element);
  };

  // ---- 実装者がそのまま検索できるセレクタ。Astro が付けるハッシュのクラスは外します。
  const ownName = (element) => {
    const classes = [...element.classList].filter((name) => !/^astro-|^(?:sl-flex|sl-container|content-panel|not-content|main-pane|main-frame|page)$|[:[\]]/.test(name))
      .slice(0, 2).map((name) => `.${CSS.escape(name)}`).join('');
    const data = [...element.attributes].find(({ name }) =>
      name.startsWith('data-') && !/^data-(?:astro|active|ai-exclude|current|language|loaded|pagefind|state)/.test(name));
    const attribute = data ? data.name === 'data-action' ? `[data-action="${data.value}"]` : `[${data.name}]` : '';
    const id = !classes && !attribute && element.id && /^[\w-]+$/.test(element.id) ? `#${element.id}` : '';
    return { text: element.localName + id + classes + attribute, named: Boolean(classes || attribute || id) || element.localName.includes('-') };
  };
  const names = new WeakMap();
  const describe = (element) => {
    if (names.has(element)) return names.get(element);
    const parts = [ownName(element).text];
    let named = 0;
    for (let node = element.parentElement; node && node !== document.body && named < 2; node = node.parentElement) {
      const name = ownName(node);
      if (name.named) named++;
      if (name.named || (parts.length === 1 && /^(?:li|td|th|header|footer|nav)$/.test(node.localName))) parts.unshift(name.text);
    }
    names.set(element, parts.join(' '));
    return names.get(element);
  };

  // ---- 見えるかどうか。読み上げ用に 1px へ縮めた文字や、画面の外に置いた部品は数えません。
  const hiddenBox = new WeakMap();
  const visuallyHidden = (element) => {
    if (!element || element === document.body || element === doc) return false;
    if (hiddenBox.has(element)) return hiddenBox.get(element);
    const style = styleOf(element);
    const box = element.getBoundingClientRect();
    const tiny = box.width <= 1 || box.height <= 1;
    const cut = /absolute|fixed/.test(style.position) && /^rect\([01]px,? [01]px,? [01]px,? [01]px\)$/.test(style.clip);
    const path = /^inset\((?:50|100)%/.test(style.clipPath);
    const hides = cut || path || (tiny && style.overflowX !== 'visible') || Number(style.opacity) === 0;
    const result = hides || visuallyHidden(element.parentElement);
    hiddenBox.set(element, result);
    return result;
  };
  const visible = (element) => {
    if (!element.checkVisibility({ visibilityProperty: true })) return false;
    const box = element.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return false;
    if (box.right <= 0 || box.bottom + scrollY <= 0) return false;
    return !visuallyHidden(element);
  };
  const transparent = (element) => {
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      if (Number(styleOf(node).opacity) === 0) return true;
    }
    return false;
  };
  const scope = within ? document.querySelector(within) : document.body;
  if (!scope) throw new Error(`計測範囲がありません: ${within}`);

  // ---- 行の矩形
  const lineBoxes = (nodes, owner) => {
    const boxes = [];
    for (const node of nodes) {
      const range = document.createRange();
      range.selectNodeContents(node);
      // 文中のコードなど書体が違う文字は中心がずれるので、行の位置は本文の書体を優先して決めます。
      const plain = !owner || ['fontFamily', 'fontSize'].every((key) => styleOf(node.parentElement)[key] === styleOf(owner)[key]);
      for (const { left, right, top, bottom, width, height } of range.getClientRects()) {
        if (width > 0.5 && height > 0.5) boxes.push({ left, right, height, center: (top + bottom) / 2, plain });
      }
    }
    const lines = [];
    for (const box of boxes.sort((a, b) => a.center - b.center)) {
      const line = lines.at(-1);
      if (line && Math.abs(box.center - line.center) < Math.min(box.height, line.height) * 0.5) {
        line.left = Math.min(line.left, box.left);
        line.right = Math.max(line.right, box.right);
        line.height = Math.max(line.height, box.height);
        if (box.plain && !line.plain) Object.assign(line, { center: box.center, plain: true });
      } else lines.push({ ...box });
    }
    return lines;
  };
  // ---- 文字のまとまり。文字を直接並べている箱（段落・項目・表のマスなど）ごとに集めます。
  const main = scope.matches('main') ? scope : scope.querySelector('main');
  const blocks = new Map();
  if (main) {
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.data.trim() || node.parentElement.closest('svg, pre, script, style, template, noscript, textarea, select, .cm-editor')) continue;
      if (!visible(node.parentElement)) continue;
      let owner = node.parentElement;
      while (/^(?:inline|contents)$/.test(styleOf(owner).display)) owner = owner.parentElement;
      if (blocks.has(owner)) blocks.get(owner).push(node);
      else blocks.set(owner, [node]);
    }
  }
  const textBlocks = [...blocks].map(([element, nodes]) => {
    const text = nodes.map(({ data }) => data).join('');
    return { element, nodes, text, characters: charCount(text) };
  });
  const descriptionBlocks = textBlocks.filter(({ element }) => element.matches('p, li, dd, div, blockquote')
    && !element.closest('button, label, summary, table, nav, dialog, footer'));

  // ---- 本文。図・カード・操作欄・フッター・進み具合の短い表示は、読み進める文章ではないので分けます。
  const notProse = 'figure, .not-content, a, form, learn-code, .path-card, [data-page-progress], [data-progress-overview],'
    + ' [data-lesson-map], [data-knowledge-map], [data-path-map]';
  const body = descriptionBlocks.filter(({ element, characters }) => characters >= 20 && !element.closest(notProse))
    .map(({ element, nodes, text, characters }) => {
      const style = styleOf(element);
      const fontPx = number(style.fontSize);
      const lines = lineBoxes(nodes, element);
      const gaps = lines.slice(1).map((line, index) => line.center - lines[index].center).sort((a, b) => a - b);
      const computed = style.lineHeight === 'normal' ? 1.2 : number(style.lineHeight) / fontPx;
      return {
        selector: describe(element), text: excerpt(text), characters, fontPx,
        // 2 行以上あれば、実際に並んだ行の間隔（中央値）を使います。
        lineHeight: gaps.length ? gaps[gaps.length >> 1] / fontPx : computed,
        lines: lines.length,
        lineChars: Math.max(...lines.map(({ left, right }) => right - left)) / fontPx,
      };
    });

  // ---- 列がつぶれて、1 行に数文字しか入らない文字の候補。見出しは字が大きいだけのことがあるので除きます。
  const narrow = textBlocks.filter(({ element, characters }) => characters >= 4 && !element.closest('h1, h2, h3, h4, h5, h6') && !/^(?:vertical|sideways)/.test(styleOf(element).writingMode))
    .map(({ element, nodes, text, characters }) => {
      const lines = lineBoxes(nodes, element);
      // Short entries may be intentionally stacked (for example, three values in a record).
      // Count them as squeezed when a source line actually wraps within the column.
      const rows = nodes.length === 1 && /^(?:pre-wrap|pre-line|break-spaces|pre)$/.test(styleOf(element).whiteSpace)
        ? text.split(/\r?\n/).filter((row) => row.trim()).length : 1;
      return { selector: describe(element), text: excerpt(text), characters, lines: lines.length, rows,
        lineChars: Math.max(...lines.map(({ left, right }) => right - left)) / number(styleOf(element).fontSize) };
    })
    .filter(({ lines, lineChars, rows }) => lines >= 3 && lines > rows && lineChars < 8);

  // ---- 最初の画面
  const inFirstView = (element) => {
    const box = element.getBoundingClientRect();
    const height = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
    const width = Math.min(box.right, innerWidth) - Math.max(box.left, 0);
    return width > 0 && height > 0 && height >= box.height / 2;
  };
  const longestOf = (items) => items.reduce((best, item) => !best || item.characters > best.characters ? item : best, null);
  const headings = [...(main?.querySelectorAll('h1, h2, h3') ?? [])].filter(visible)
    .map((element) => ({ element, selector: describe(element), text: excerpt(element.innerText, 60), characters: charCount(element.innerText) }));
  const strip = (item) => item && { selector: item.selector, text: item.text, characters: item.characters };
  const descriptions = descriptionBlocks.map(({ element, text, characters }) =>
    ({ element, selector: describe(element), text: excerpt(text, 60), characters }));
  const firstHeadings = headings.filter(({ element }) => inFirstView(element));
  const longest = { heading: strip(longestOf(headings)), description: strip(longestOf(descriptions)) };

  // ---- 操作部品
  const interactive = 'a[href], button, summary, select, input:not([type="hidden"]), textarea, label,'
    + ' [role="button"], [role="tab"], [contenteditable="true"]';
  const isChoiceLabel = (element) => element.localName === 'label'
    && /^(?:radio|checkbox)$/.test(element.control?.type ?? '');
  const inSentence = (element) => {
    if (!styleOf(element).display.startsWith('inline')) return false;
    let block = element.parentElement;
    while (block && styleOf(block).display.startsWith('inline')) block = block.parentElement;
    if (!block || /flex|grid/.test(styleOf(block).display)) return false;
    let rest = '';
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const owner = walker.currentNode.parentElement;
      if (!owner.closest('a[href], button') && !visuallyHidden(owner)) rest += walker.currentNode.data;
    }
    return readable.test(rest);
  };
  const areaOf = (element) => {
    if (element.closest('#starlight__sidebar, nav.sidebar .sidebar-pane')) return 'sidebar';
    if (element.closest('starlight-toc, .right-sidebar')) return 'toc';
    if (element.closest('header.header, mobile-starlight-toc, starlight-menu-button, nav.sidebar')) return 'header';
    if (element.closest('main')) return 'main';
    return 'floating';
  };
  const targets = [];
  const targetElements = [];
  const targetExempt = {};
  const choices = { main: 0, around: 0 };
  const exempt = (counts, reason, amount = 1) => { counts[reason] = (counts[reason] ?? 0) + amount; };
  for (const element of scope.querySelectorAll(interactive)) {
    if (element.localName === 'label' && !isChoiceLabel(element)) continue;
    if (!visible(element)) {
      if (element.checkVisibility() && transparent(element)) exempt(targetExempt, 'hover-only');
      continue;
    }
    const native = element.matches('input:not([type="button"]):not([type="submit"]):not([type="reset"]), textarea, [contenteditable="true"]');
    const anchor = element.matches('.sl-anchor-link');
    const area = areaOf(element);
    const labelled = native && element.closest('label') && isChoiceLabel(element.closest('label'));
    if (!anchor && !labelled && inFirstView(element)) choices[area === 'main' ? 'main' : 'around']++;
    if (native) { exempt(targetExempt, 'native-control'); continue; }
    if (anchor) { exempt(targetExempt, 'heading-anchor'); continue; }
    if (element.localName === 'a' && inSentence(element)) { exempt(targetExempt, 'inline-link'); continue; }
    const box = element.getBoundingClientRect();
    const text = element.localName === 'select' ? element.selectedOptions[0]?.text ?? '' : element.innerText || element.getAttribute('aria-label') || '';
    targetElements.push(element);
    targets.push({ selector: describe(element), area, text: excerpt(text || element.title || element.getAttribute('aria-label') || '（名前なし）', 20),
      width: box.width, height: box.height });
  }
  const firstView = {
    mainChoices: choices.main, aroundChoices: choices.around, headings: firstHeadings.length,
    longestHeading: strip(longestOf(firstHeadings)),
    longestDescription: strip(longestOf(descriptions.filter(({ element }) => inFirstView(element)))),
  };

  // ---- 文字の色と、重なった背景
  const parsed = new Map();
  const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = (value) => {
    if (parsed.has(value)) return parsed.get(value);
    let color;
    const match = /^rgba?\(([^)]+)\)$/.exec(value);
    if (match) {
      const parts = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      color = [parts[0], parts[1], parts[2], parts[3] ?? 1];
    } else {
      // oklch() や color-mix() の結果は、ブラウザ自身に sRGB へ直させます。
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
      color = [r, g, b, a / 255];
    }
    parsed.set(value, color);
    return color;
  };
  const backdrops = new WeakMap();
  const backdrop = (element) => {
    if (backdrops.has(element)) return backdrops.get(element);
    const layers = [];
    let problem = null;
    let opaque = false;
    for (let node = element; node; node = node.parentElement) {
      const style = styleOf(node);
      if (style.filter !== 'none' || style.mixBlendMode !== 'normal' || (!opaque && style.backdropFilter !== 'none')
        || style.backgroundClip === 'text') problem ??= 'effect';
      if (!opaque && style.backgroundImage !== 'none') problem ??= 'background-image';
      const color = rgba(style.backgroundColor);
      const opacity = Number(style.opacity);
      if (color[3] > 0 || opacity < 1) layers.push({ color, opacity });
      if (color[3] === 1) opaque = true;
    }
    const result = { layers, problem };
    backdrops.set(element, result);
    return result;
  };
  const texts = new Map();
  const textExempt = {};
  let smallestText = null;
  const visibleTexts = [];
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  const owners = new Set();
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    if (!readable.test(walker.currentNode.data) || owners.has(element)) continue;
    if (element.closest('script, style, template, noscript, option')) continue;
    owners.add(element);
  }
  for (const select of scope.querySelectorAll('select')) owners.add(select);
  for (const element of owners) {
    if (!visible(element)) continue;
    if (element.closest('svg')) { exempt(textExempt, 'svg'); continue; }
    const style = styleOf(element);
    const own = element.localName === 'select' ? element.selectedOptions[0]?.text ?? ''
      : [...element.childNodes].filter(({ nodeType }) => nodeType === Node.TEXT_NODE).map(({ data }) => data).join('');
    const fontPx = number(style.fontSize);
    visibleTexts.push({ element, own });
    if (element.closest('main') && (!smallestText || fontPx < smallestText.fontPx)) {
      smallestText = { fontPx, selector: describe(element), text: excerpt(own) };
    }
    if (!withContrast) continue;
    if (element.closest(':disabled, [aria-disabled="true"]')) { exempt(textExempt, 'disabled'); continue; }
    const { layers, problem } = backdrop(element);
    if (problem) { exempt(textExempt, problem); continue; }
    const item = { selector: describe(element), color: rgba(style.webkitTextFillColor || style.color), layers,
      fontPx, fontWeight: number(style.fontWeight), text: excerpt(own), count: 1 };
    const key = JSON.stringify([item.selector, item.color, layers, fontPx, item.fontWeight]);
    if (texts.has(key)) texts.get(key).count++;
    else texts.set(key, item);
  }

  // ---- 切れた文字。スクロールで読める場所と、開けば読める場所は含めません。
  const clipped = [];
  for (const { element, own } of visibleTexts) {
    if (/^(?:select|textarea)$/.test(element.localName)) continue;
    for (let node = element; node && node !== document.body && node !== doc; node = node.parentElement) {
      const style = styleOf(node);
      if (/auto|scroll/.test(style.overflowX + style.overflowY)) break;
      const cutsX = /hidden|clip/.test(style.overflowX);
      const cutsY = /hidden|clip/.test(style.overflowY);
      if (!cutsX && !cutsY) continue;
      const box = node.getBoundingClientRect();
      const lines = lineBoxes([...element.childNodes].filter(({ nodeType }) => nodeType === Node.TEXT_NODE));
      const excess = Math.max(0, ...lines.flatMap((line) => [
        cutsX ? line.right - box.right : 0, cutsX ? box.left - line.left : 0,
        cutsY ? line.center - box.bottom : 0, cutsY ? box.top - line.center : 0]));
      if (excess > 2) { clipped.push({ selector: describe(element), by: describe(node), text: excerpt(own), excess }); break; }
    }
  }

  // ---- 横はみ出し。コードや表など、自分の中でスクロールする部分は含めません。
  const offenders = [];
  for (const element of scope.querySelectorAll('*')) {
    if (offenders.length >= 5) break;
    const box = element.getBoundingClientRect();
    if (box.width === 0 || box.right <= doc.clientWidth + 1 || !element.checkVisibility() || visuallyHidden(element)) continue;
    let contained = false;
    for (let node = element.parentElement; node && node !== document.body && !contained; node = node.parentElement) {
      contained = styleOf(node).overflowX !== 'visible';
    }
    if (contained || styleOf(element).position === 'fixed') continue;
    if (offenders.some(({ element: outer }) => outer.contains(element))) continue;
    offenders.push({ element, selector: describe(element), excess: box.right - doc.clientWidth });
  }
  const overflow = {
    scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth,
    hidden: [doc, document.body].some((element) => /hidden|clip/.test(styleOf(element).overflowX)),
    offenders: offenders.map(({ selector, excess }) => ({ selector, excess })),
  };

  // ---- 入力欄
  const fieldElements = [...scope.querySelectorAll('textarea, select, input:not([type="radio"]):not([type="checkbox"]):not([type="range"]):not([type="hidden"]), [contenteditable="true"]')]
    .filter(visible);
  const fields = fieldElements.map((element) => ({ selector: describe(element), fontPx: number(styleOf(element).fontSize) }));
  const controls = [...new Set([...fieldElements, ...targetElements])];

  // ---- 押せる範囲。見た目が小さい部品は、実際に押したときに反応する広さを中央から調べます。
  const pageHeight = doc.scrollHeight;
  const reach = (element, x, y, dx, dy, limit = 60) => {
    let distance = 0;
    while (distance < limit) {
      const hit = document.elementFromPoint(x + dx * (distance + 0.5), y + dy * (distance + 0.5));
      if (!hit || !(hit === element || element.contains(hit) || hit.closest('label')?.control === element)) break;
      distance++;
    }
    return distance;
  };
  targetElements.forEach((element, index) => {
    element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const boxes = [...element.getClientRects()];
    const outer = element.getBoundingClientRect();
    const candidates = [outer, ...boxes].map((box) => [(box.left + box.right) / 2, (box.top + box.bottom) / 2]);
    // Existence only: stop on the first pixel. Walk the axes below only for small targets.
    const point = candidates.find(([x, y]) => reach(element, x, y, 1, 0, 1) || reach(element, x, y, -1, 0, 1));
    if (!point) {
      const [x, y] = candidates[0];
      const blocker = x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight ? document.elementFromPoint(x, y) : null;
      targets[index].coveredBy = blocker ? describe(blocker) : '画面の外';
      return;
    }
    if (outer.width >= 48 && outer.height >= 48) return;
    const [x, y] = point;
    targets[index].hitWidth = reach(element, x, y, 1, 0) + reach(element, x, y, -1, 0);
    targets[index].hitHeight = reach(element, x, y, 0, 1) + reach(element, x, y, 0, -1);
  });
  scrollTo({ top: 0, behavior: 'instant' });

  return {
    body, narrow, fields, targets, targetExempt, overflow, clipped, firstView, longest, smallestText, pageHeight,
    texts: withContrast ? [...texts.values()] : null, textExempt,
    required: Object.fromEntries(required.map((selector) =>
      [selector, controls.filter((element) => element.matches(selector)).length])),
  };
}
