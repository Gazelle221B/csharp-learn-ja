import { esc } from './html.ts';

export const samples = [
  { key: 'sushi', label: 'ねこ🍣', text: 'ねこ🍣' },
  { key: 'thumb', label: 'A👍🏽', text: 'A👍🏽' },
  { key: 'dakuten', label: 'か＋点々', text: 'か\u3099き' },
  { key: 'cafe', label: 'Café', text: 'Café' },
] as const;

export interface TextState { sample: number; limit: number }
export const initialText: TextState = { sample: 0, limit: 8 };

interface Rune { char: string; code: number; units: number; bytes: number[]; start: number }
interface Grapheme { text: string; runes: Rune[] }

const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });
const encoder = new TextEncoder();

/** 見た目のまとまり → 文字コード → UTF-8 のバイト、の順に分ける。 */
export function layout(text: string): Grapheme[] {
  let start = 0;
  return [...segmenter.segment(text)].map(({ segment }) => ({
    text: segment,
    runes: [...segment].map((char) => {
      const bytes = [...encoder.encode(char)];
      const rune = { char, code: char.codePointAt(0)!, units: char.length, bytes, start };
      start += bytes.length;
      return rune;
    }),
  }));
}

export const byteLength = (text: string) => encoder.encode(text).length;
const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

/** 先頭から limit バイトだけ残した結果と、続きのバイトを避けて戻した結果。 */
export function cut(text: string, limit: number) {
  const bytes = encoder.encode(text);
  let safe = limit;
  while (safe > 0 && safe < bytes.length && (bytes[safe]! & 0b1100_0000) === 0b1000_0000) safe--;
  return { naive: decode(bytes.slice(0, limit)), safe, kept: decode(bytes.slice(0, safe)) };
}

const codeName = (code: number) => 'U+' + code.toString(16).toUpperCase().padStart(4, '0');
const hex = (byte: number) => byte.toString(16).toUpperCase().padStart(2, '0');

export function renderText(state: TextState): string {
  const { text } = samples[state.sample]!;
  const { naive, safe, kept } = cut(text, state.limit);
  const groups = layout(text).map((grapheme) => {
    const total = grapheme.runes.reduce((sum, rune) => sum + rune.bytes.length, 0);
    const runes = grapheme.runes.map((rune) => {
      const cells = rune.bytes.map((byte, index) => {
        const place = rune.start + index;
        const tone = place >= state.limit ? 'is-cut' : index === 0 ? 'is-value' : 'is-reference';
        return `<div class="sys-cell ${tone}"><span class="sys-mono">${hex(byte)}</span><small>${index === 0 ? '先頭' : '続き'}</small></div>`;
      }).join('');
      return `<div class="text-rune" style="--bytes:${rune.bytes.length}">`
        + `<div class="text-code"><b class="sys-mono">${codeName(rune.code)}</b><small>char ${rune.units} 個</small></div>`
        + `<div class="text-bytes">${cells}</div></div>`;
    }).join('');
    return `<div class="text-grapheme" style="--bytes:${total}">`
      + `<div class="text-glyph"><b>${esc(grapheme.text)}</b><small>見た目 1 文字</small></div>`
      + `<div class="text-runes">${runes}</div></div>`;
  }).join('');
  return `<div class="text-board">${groups}</div><div class="text-results">`
    + `<div class="sys-cell ${naive === kept ? 'is-success' : 'is-warning'}"><small>${state.limit} バイトのまま戻す</small><b>${esc(naive) || '(空)'}</b></div>`
    + `<div class="sys-cell is-success"><small>切れ目の ${safe} バイトまで戻す</small><b>${esc(kept) || '(空)'}</b></div></div>`;
}

export function describeText(state: TextState): string {
  const { text } = samples[state.sample]!;
  const graphemes = layout(text);
  const total = byteLength(text);
  if (state.limit === total) {
    return `見た目 ${graphemes.length} 文字、char ${text.length} 個、UTF-8 で ${total} バイトです。`;
  }
  const { naive, safe, kept } = cut(text, state.limit);
  if (naive !== kept) {
    return `${state.limit} バイト目は 1 文字の途中です。そのまま文字に戻すと � が出ますが、${safe} バイトまで戻れば「${kept}」と読めます。`;
  }
  const inside = graphemes.some((grapheme) => grapheme.runes.some((rune, index) => index > 0 && rune.start === safe));
  return inside
    ? `${safe} バイト目は文字コードの切れ目ですが、見た目では 1 文字の途中です。「${kept}」は、元と違う形の文字になります。`
    : `${safe} バイト目は文字の切れ目です。「${kept}」と読めます。`;
}
