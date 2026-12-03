/** @param {string} output */
export function normalizeOutput(output) {
  return output.replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/\n+$/, '');
}

/**
 * @typedef {{ kind: 'equal' | 'removed' | 'added', text: string }} DiffLine
 * @param {string[]} expected
 * @param {string[]} actual
 * @returns {DiffLine[]}
 */
function diffLines(expected, actual) {
  const width = actual.length + 1;
  const cells = width * (expected.length + 1);

  // Avoid a quadratic allocation for unusually large console output.
  if (cells > 1_000_000) {
    return [
      ...expected.map((text) => ({ kind: /** @type {const} */ ('removed'), text })),
      ...actual.map((text) => ({ kind: /** @type {const} */ ('added'), text })),
    ];
  }

  const lengths = new Uint32Array(cells);
  for (let i = expected.length - 1; i >= 0; i--) {
    for (let j = actual.length - 1; j >= 0; j--) {
      const cell = i * width + j;
      lengths[cell] = expected[i] === actual[j]
        ? lengths[cell + width + 1] + 1
        : Math.max(lengths[cell + width], lengths[cell + 1]);
    }
  }

  /** @type {DiffLine[]} */
  const diff = [];
  let i = 0;
  let j = 0;
  while (i < expected.length || j < actual.length) {
    if (i < expected.length && j < actual.length && expected[i] === actual[j]) {
      diff.push({ kind: 'equal', text: expected[i++] });
      j++;
    } else if (i < expected.length &&
      (j === actual.length || lengths[(i + 1) * width + j] >= lengths[i * width + j + 1])) {
      diff.push({ kind: 'removed', text: expected[i++] });
    } else {
      diff.push({ kind: 'added', text: actual[j++] });
    }
  }
  return diff;
}

/** @param {string} expected @param {string} actual */
export function gradeOutput(expected, actual) {
  const normalizedExpected = normalizeOutput(expected);
  const normalizedActual = normalizeOutput(actual);
  if (normalizedExpected === normalizedActual) return { correct: true, diff: [] };

  const lines = (/** @type {string} */ value) => value ? value.split('\n') : [];
  return { correct: false, diff: diffLines(lines(normalizedExpected), lines(normalizedActual)) };
}
