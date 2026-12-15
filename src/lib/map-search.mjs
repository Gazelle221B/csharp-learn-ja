/** Match full-width letters, half-width kana and hiragana without changing displayed titles.
 * @param {string} value
 */
export function searchKey(value) {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/gu, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
    .trim().replace(/\s+/gu, ' ');
}
