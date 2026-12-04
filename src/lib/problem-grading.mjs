import { gradeOutput } from './grading.mjs';

/**
 * @typedef {{
 *   name: string,
 *   expected: string,
 *   stdin?: string,
 *   files?: Record<string, string>,
 *   expectedFiles?: Record<string, string>,
 * }} ProblemTest
 */

/** @param {unknown} value */
function isFileMap(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.values(value).every((content) => typeof content === 'string');
}

/** @param {string} text @returns {ProblemTest[]} */
export function parseProblemTests(text) {
  const tests = JSON.parse(text);
  if (!Array.isArray(tests) || tests.length === 0) {
    throw new Error('tests.json にテストケースを 1 件以上指定してください。');
  }
  for (const [index, test] of tests.entries()) {
    if (!test || typeof test.name !== 'string' || !test.name.trim() || typeof test.expected !== 'string'
      || (test.stdin !== undefined && typeof test.stdin !== 'string')
      || (test.files !== undefined && !isFileMap(test.files))
      || (test.expectedFiles !== undefined && !isFileMap(test.expectedFiles))) {
      throw new Error(`tests.json のテストケース ${index + 1} の形式が無効です。`);
    }
  }
  return tests;
}

/** @param {ProblemTest} test */
export function getProblemRunOptions(test) {
  return {
    ...(test.files === undefined ? {} : { files: test.files }),
    collectFiles: Object.keys(test.expectedFiles ?? {}),
  };
}

/**
 * @param {ProblemTest} test
 * @param {{ ok: boolean, stdout: string, files?: Record<string, string> }} result
 */
export function gradeProblemCase(test, result) {
  /** @type {{name: string, expected: string, actual: string | null, diff: import('./grading.mjs').DiffLine[]}[]} */
  const mismatches = [];
  /** @param {string} name @param {string} expected @param {string | null} actual */
  const compare = (name, expected, actual) => {
    const { correct, diff } = gradeOutput(expected, actual ?? '');
    if (!correct || actual === null) mismatches.push({ name, expected, actual, diff });
  };

  compare('標準出力', test.expected, result.stdout);
  for (const [name, expected] of Object.entries(test.expectedFiles ?? {})) {
    const actual = result.files && Object.hasOwn(result.files, name) ? result.files[name] : null;
    compare(name, expected, actual);
  }
  return { passed: result.ok && mismatches.length === 0, mismatches };
}
