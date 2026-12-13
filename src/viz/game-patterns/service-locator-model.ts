// 第19回(サービスロケーター)の図と、ページの C# の例(code/game-patterns/19-service-locator)で同じ計算をします。
// tools/game-patterns-model-18to19.test.mjs が、ここから作った文字を .out と比べます。

export interface RiverEvent { place: string; className: string; strength: number }

/** 川を下る間の 3 つの出来事と、震わせる強さ。 */
export const riverEvents: RiverEvent[] = [
  { place: '岩にぶつかった', className: 'Rock', strength: 3 },
  { place: '急流に入った', className: 'Rapids', strength: 1 },
  { place: 'ゴールした', className: 'Goal', strength: 5 },
];

export type ProviderId = 'pad' | 'screen' | 'none' | 'recording';

export const providers: Record<ProviderId, { name: string; className: string; answer: (strength: number) => string }> = {
  pad: { name: 'コントローラー', className: 'PadRumble', answer: (strength) => `ブルブル(強さ ${strength})` },
  screen: { name: '画面を揺らす', className: 'ScreenShake', answer: (strength) => `画面がゆれた(強さ ${strength})` },
  none: { name: '何もしない代役', className: 'NoRumble', answer: () => '(何もしない)' },
  recording: { name: '書き留める係', className: 'RecordingRumble', answer: () => '(書き留めた)' },
};

/** 案内所に provider が登録されているとき、川を 1 回下った行。null なら最初の頼みで止まる。 */
export function riverLines(provider: ProviderId | null, stopMessage = '振動係が登録されていません') {
  const lines: string[] = [];
  for (const event of riverEvents) {
    if (provider === null) {
      lines.push(`  ${event.place} → ゲームが止まった: ${stopMessage}`);
      break;
    }
    lines.push(`  ${event.place} → ${providers[provider].answer(event.strength)}`);
  }
  return lines;
}

/** 頼まれた回数(何もしない代役の Calls や、書き留めた強さ)。 */
export const strengths = () => riverEvents.map((event) => event.strength);

/** logged.cs: 記録係が残す 1 行ずつ。 */
export const logEntries = () => riverEvents.map((event) => `Shake(${event.strength})`);

/** 演習: 写真係に頼む場面。 */
export const tripScenes = ['滝の前', 'ゴール'];
export const loggedScenes = ['滝の前', 'つり橋の下', 'ゴール'];
