import { Pen } from './draw.ts';

/** 横に動かすつまみ。 */
export interface Range {
  type: 'range'; name: string; label: string;
  min: number; max: number; step?: number; value: number; unit?: string;
}
/** 1 つだけ選ぶ札。 */
export interface Pick {
  type: 'pick'; name: string; label: string;
  options: readonly (readonly [value: string, label: string])[]; value: string;
}
export type Control = Range | Pick;
export type Values = Record<string, number | string>;

type Typed<C extends readonly Control[]> = {
  [K in C[number] as K['name']]: K extends Range ? number
    : K extends { options: readonly (readonly [infer V, string])[] } ? V : never;
};

/** head は結果を 1 行で、note は「なぜそうなるか」を書く。 */
export interface Picture { pen: Pen; head: string; note: string }
export interface Scene {
  title: string;
  alt: string;
  controls: readonly Control[];
  draw: (values: Values) => Picture;
}

/** つまみの名前と値の型を、draw の引数へ引き継ぐ。 */
export function scene<const C extends readonly Control[]>(definition: {
  title: string; alt: string; controls: C; draw: (values: Typed<C>) => Picture;
}): Scene {
  return definition as unknown as Scene;
}

export const initialValues = ({ controls }: Scene): Values =>
  Object.fromEntries(controls.map(({ name, value }) => [name, value]));
