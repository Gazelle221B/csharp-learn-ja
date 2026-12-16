export const marker = '// ここに書く';
export const levels = ['1 か所だけ', '半分', '全部'];

/** @param {string} source */
export function statements(source) {
  // 文の区切りがはっきりした所だけを選ぶ。ブロックや制御文の頭は見せておく。
  const lines = source.split(/\r?\n/);
  const candidates = [];
  let start = 0;
  let inComment = false;
  let raw = false;
  for (const [index, line] of lines.entries()) {
    const text = line.trim();
    if (inComment || text.startsWith('/*')) {
      inComment = !text.includes('*/');
      start = index + 1;
      continue;
    }
    if (text.match(/"""/g)?.length === 1) {
      raw = !raw;
      start = index + 1;
      continue;
    }
    if (raw || !text || text.startsWith('//')) {
      if (start === index) start++;
      continue;
    }
    if (/^(?:[{}]|(?:await\s+)?using\b|(?:if|else|for|foreach|while|switch|do|try|catch|finally|lock|case|default|namespace|class|struct|enum|interface|record)\b)/.test(text)
        || text.endsWith('{')) {
      start = index + 1;
      continue;
    }
    if (!/;\s*(?:\/\/.*)?$/.test(text)) continue;
    const first = lines[start].trim();
    if (/^(?:[\w@]|[(])/.test(first) && !/^(?:break|continue|throw|goto|yield|return|public|private|protected|internal|static)\b/.test(first)
        && !/^(?:\w+\.)*\w+\s*(?:\+\+|--)/.test(first)
        // 待機の終了を知らせる文を消すと、初期コードが停止しなくなる。
        && !/\.(?:CancelAfter|Cancel)\s*\(/.test(first)
        && !lines.slice(start, index + 1).some((s) => !s.trim() || /^\s*\/\//.test(s))) {
      const output = /^Console\.Write(?:Line)?\s*\(/.test(first) && !/^Console\.WriteLine\(\);/.test(first);
      const declaration = /^(?:const\s+)?[\w.<>,?[\]]+\s+\w+\s*=/.test(first);
      const top = lines[start] === first;
      candidates.push({ start, end: index, priority: (output ? 2 : declaration ? 1 : 0) + (top ? 3 : 0) });
    }
    start = index + 1;
  }
  // 条件によっては通らない枝より、外側で結果を作る文を優先する。
  return candidates.sort((a, b) => b.priority - a.priority || b.start - a.start);
}

/** @param {string} source @param {number} level */
export function starter(source, level) {
  if (level === 3) return '';
  const lines = source.split(/\r?\n/);
  const choices = statements(source);
  const count = level === 1 ? 1 : Math.max(2, Math.ceil(choices.length / 2));
  for (const { start, end } of choices.slice(0, count).sort((a, b) => b.start - a.start)) {
    lines.splice(start, end - start + 1, lines[start].match(/^\s*/)?.[0] + marker);
  }
  return lines.join('\n');
}

/** @param {string} source @param {string | undefined} expected @param {boolean} intro */
export function exclusion(source, expected, intro) {
  if (intro) return '最初の授業';
  const code = source.replace(/\/\/.*$/gm, '');
  if (/\b(?:Random\.Shared|new\s+Random\s*\(\s*\)|DateTime(?:Offset)?\.(?:UtcNow|Now|Today)|Guid\.NewGuid|Environment\.TickCount|RandomNumberGenerator\b)/.test(code)) return '毎回変わる出力';
  if (expected === undefined ? !/\bConsole\.Write(?:Line)?\s*\(/.test(code) : !expected.trim()) return '出力なし';
  return '';
}
