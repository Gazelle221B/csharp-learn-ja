// Compare words only. Never evaluate input, expand variables or run a shell.
/** @param {string} command */
function tokens(command) {
  const words = [];
  let quote = '';
  let word = '';
  let started = false;
  let quoted = false;
  const flush = () => {
    if (started) words.push('word:' + word);
    word = '';
    started = false;
    quoted = false;
  };
  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (c === quote) { quote = ''; continue; }
    if (!quote && (c === '"' || c === "'")) {
      quote = c;
      quoted = true;
      started = true;
    } else if (!quote && /[ \t]/.test(c)) {
      flush();
    } else if (!quote && /[|&;<>]/.test(c)) {
      // In 2> the digit selects the stream. In 2 > it is an argument.
      const fd = /[<>]/.test(c) && /^\d+$/.test(word) ? word : '';
      if (fd) started = false;
      flush();
      const op = command.slice(i).match(/^(?:>>|>&|&&|\|\||.)/)?.[0] ?? c;
      words.push('op:' + fd + op);
      i += op.length - 1;
    } else if (c === '\\' && quote !== "'" && (!quote || /["$\\\x60]/.test(command[i + 1]))) {
      if (++i === command.length) return null;
      quoted = true;
      word += command[i];
      started = true;
    } else if (quote !== "'" && c === '$' && command[i + 1] === '?') {
      word += '\0$?';
      i++;
      started = true;
    } else {
      // Quoting a wildcard or single-quoting $ changes what bash receives.
      const expansion = /[*?[\]]/.test(c) || (c === '~' && !started)
        || (c === '{' && /^\{[^{}\s]*(?:,|\.\.)[^{}\s]*\}/.test(command.slice(i)));
      const assignment = c === '=' && !quoted && /^[a-zA-Z_]\w*$/.test(word);
      if ((!quote && (expansion || assignment)) || (quote !== "'" && /[$\x60]/.test(c))) word += '\0';
      word += c;
      started = true;
    }
  }
  if (quote) return null;
  flush();
  return words;
}

/** @param {string} actual @param {string} recorded */
export function sameCommand(actual, recorded) {
  const input = tokens(actual);
  const answer = tokens(recorded);
  return !!input && !!answer && input.length === answer.length && input.every((word, i) => word === answer[i]);
}

/** @param {string} command */
export function commandHint(command) {
  const name = command.split(/\s+/).find(word => !/^\w+=/.test(word));
  if (!name || /^\w+\s+=/.test(command)) return '変数名と「=」の位置を確かめます。';
  return '使うコマンドは「' + name + '」です。';
}
