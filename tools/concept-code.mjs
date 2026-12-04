/**
 * Mask C# comments and literal text without changing UTF-16 offsets or line endings.
 * `syntax` additionally keeps literal opening tokens for literal-feature checks.
 * Interpolation expressions are scanned recursively as C# code.
 * This is a lexical helper, not a C# parser or semantic analyser.
 */
export function maskCsharp(source) {
  const code = source.split('');
  const syntax = source.split('');

  function mask(start, end, keepSyntax = false) {
    for (let position = start; position < end; position++) {
      if (source[position] === '\n' || source[position] === '\r') continue;
      code[position] = ' ';
      if (!keepSyntax) syntax[position] = ' ';
    }
  }

  function runLength(start, character) {
    let end = start;
    while (source[end] === character) end++;
    return end - start;
  }

  function literalAt(start) {
    let quote = start;
    let dollars = 0;
    let verbatim = false;
    if (source[quote] === '@') {
      verbatim = true;
      quote++;
      if (source[quote] === '$') {
        dollars = 1;
        quote++;
      }
    } else {
      while (source[quote] === '$') {
        dollars++;
        quote++;
      }
      if (source[quote] === '@') {
        verbatim = true;
        quote++;
      }
    }
    if (source[quote] !== '"') return null;
    const quotes = runLength(quote, '"');
    const raw = !verbatim && quotes >= 3;
    return { quote, dollars, verbatim, quotes: raw ? quotes : 1, raw };
  }

  function scanLiteral(start, literal) {
    const { quote, dollars, verbatim, quotes, raw } = literal;
    let position = quote + quotes;
    mask(start, position, true);
    while (position < source.length) {
      if (raw && source[position] === '"' && runLength(position, '"') >= quotes) {
        mask(position, position + quotes);
        return position + quotes;
      }
      if (!raw && source[position] === '"') {
        if (verbatim && source[position + 1] === '"') {
          mask(position, position + 2);
          position += 2;
          continue;
        }
        mask(position, position + 1);
        return position + 1;
      }
      if (!raw && !verbatim && source[position] === '\\') {
        mask(position, Math.min(position + 2, source.length));
        position += 2;
        continue;
      }
      if (dollars && source[position] === '{') {
        const braces = runLength(position, '{');
        if (raw && braces >= dollars) {
          mask(position, position + braces);
          position = scanCode(position + braces, dollars);
          continue;
        }
        if (!raw) {
          mask(position, position + Math.min(braces, 2));
          position += Math.min(braces, 2);
          if (braces === 1) position = scanCode(position, 1);
          continue;
        }
      }
      mask(position, position + 1);
      position++;
    }
    return position;
  }

  function scanCharacter(start) {
    let position = start + 1;
    while (position < source.length) {
      if (source[position] === '\r' || source[position] === '\n') break;
      if (source[position] === '\\') position += 2;
      else if (source[position++] === "'") break;
    }
    const closed = position - start > 2 && source[position - 1] === "'";
    if (closed) mask(start, start + 1, true);
    mask(closed ? start + 1 : start, Math.min(position, source.length));
    return position;
  }

  function scanCode(start, closingBraces = 0) {
    let position = start;
    let braceDepth = 0;
    let parenthesisDepth = 0;
    let bracketDepth = 0;
    let conditionalDepth = 0;
    while (position < source.length) {
      if (source.startsWith('//', position)) {
        const newline = source.indexOf('\n', position);
        const end = newline < 0 ? source.length : newline;
        mask(position, end);
        position = end;
        continue;
      }
      if (source.startsWith('/*', position)) {
        const close = source.indexOf('*/', position + 2);
        const end = close < 0 ? source.length : close + 2;
        mask(position, end);
        position = end;
        continue;
      }
      const literal = literalAt(position);
      if (literal) {
        position = scanLiteral(position, literal);
        continue;
      }
      if (source[position] === "'") {
        position = scanCharacter(position);
        continue;
      }
      const character = source[position];
      if (closingBraces && character === '}' && braceDepth === 0 &&
          runLength(position, '}') >= closingBraces) {
        mask(position, position + closingBraces);
        return position + closingBraces;
      }
      if (character === '{') braceDepth++;
      if (character === '}') braceDepth--;
      if (character === '(') parenthesisDepth++;
      if (character === ')') parenthesisDepth--;
      if (character === '[') bracketDepth++;
      if (character === ']') bracketDepth--;
      if (character === '?' && !['?', '.', '['].includes(source[position + 1]) &&
          source[position - 1] !== '?') conditionalDepth++;
      if (character === ':' && conditionalDepth > 0) conditionalDepth--;
      else if (closingBraces && character === ':' && braceDepth === 0 &&
          parenthesisDepth === 0 && bracketDepth === 0) {
        // The interpolation's format specifier is literal text, e.g. :N2.
        const formatStart = position;
        while (position < source.length &&
            !(source[position] === '}' && runLength(position, '}') >= closingBraces)) {
          position++;
        }
        mask(formatStart, position);
        continue;
      }
      position++;
    }
    return position;
  }

  scanCode(0);
  return { code: code.join(''), syntax: syntax.join('') };
}
