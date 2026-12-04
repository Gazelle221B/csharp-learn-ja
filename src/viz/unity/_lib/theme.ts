export type ThemeMode = 'light' | 'dark';

export interface VizPalette {
  theme: ThemeMode;
  bg: string;
  surface: string;
  surfaceAlt: string;
  canvasBg: string;
  canvasBgHex: number;
  text: string;
  muted: string;
  border: string;
  accent: string;
  accentHex: number;
  accentSoft: string;
  axisX: string;
  axisXHex: number;
  axisY: string;
  axisYHex: number;
  axisZ: string;
  axisZHex: number;
  amber: string;
  amberHex: number;
  purple: string;
  purpleHex: number;
  teal: string;
  tealHex: number;
  coral: string;
  coralHex: number;
  gridMajor: number;
  gridMinor: number;
}

function readCssVar(el: HTMLElement, name: string): string {
  const val = getComputedStyle(el).getPropertyValue(name).trim();
  return val;
}

function parseColorToHex(color: string, fallback: number): number {
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return parseInt(trimmed.slice(1), 16);
  }
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1]!;
    const g = trimmed[2]!;
    const b = trimmed[3]!;
    return parseInt(`${r}${r}${g}${g}${b}${b}`, 16);
  }
  const rgbMatch = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    const r = Math.min(255, Number(rgbMatch[1]));
    const g = Math.min(255, Number(rgbMatch[2]));
    const b = Math.min(255, Number(rgbMatch[3]));
    return (r << 16) | (g << 8) | b;
  }
  return fallback;
}

export function getVizPalette(el: HTMLElement, theme: ThemeMode): VizPalette {
  const isDark = theme === 'dark';

  const slBg = readCssVar(el, '--sl-color-bg');
  const slText = readCssVar(el, '--sl-color-text');
  const slAccent = readCssVar(el, '--sl-color-accent');
  const slGray5 = readCssVar(el, '--sl-color-gray-5');
  const slGray6 = readCssVar(el, '--sl-color-gray-6');
  const slHairline = readCssVar(el, '--sl-color-hairline') || readCssVar(el, '--sl-color-hairline-light');

  const bg = slBg || (isDark ? '#14171f' : '#ffffff');
  const surface = slGray6 || (isDark ? '#1d222e' : '#f6f8fb');
  const surfaceAlt = isDark ? '#252b3b' : '#edf1f7';
  const canvasBg = isDark ? '#111622' : '#f1f5fb';
  const text = slText || (isDark ? '#eef2f8' : '#18202c');
  const muted = isDark ? '#a8b3c7' : '#4a5568';
  const border = slHairline || slGray5 || (isDark ? '#333c4f' : '#d2dae6');
  const accent = slAccent || (isDark ? '#60a5fa' : '#2563eb');
  const accentSoft = isDark ? 'rgba(96, 165, 250, 0.18)' : 'rgba(37, 99, 235, 0.12)';

  const axisX = isDark ? '#f87171' : '#dc2626';
  const axisY = isDark ? '#4ade80' : '#16a34a';
  const axisZ = isDark ? '#60a5fa' : '#2563eb';
  const amber = isDark ? '#fbbf24' : '#d97706';
  const purple = isDark ? '#c084fc' : '#7c3aed';
  const teal = isDark ? '#2dd4bf' : '#0d9488';
  const coral = isDark ? '#fb923c' : '#ea580c';

  return {
    theme,
    bg,
    surface,
    surfaceAlt,
    canvasBg,
    canvasBgHex: parseColorToHex(canvasBg, isDark ? 0x111622 : 0xf1f5fb),
    text,
    muted,
    border,
    accent,
    accentHex: parseColorToHex(accent, isDark ? 0x60a5fa : 0x2563eb),
    accentSoft,
    axisX,
    axisXHex: parseColorToHex(axisX, isDark ? 0xf87171 : 0xdc2626),
    axisY,
    axisYHex: parseColorToHex(axisY, isDark ? 0x4ade80 : 0x16a34a),
    axisZ,
    axisZHex: parseColorToHex(axisZ, isDark ? 0x60a5fa : 0x2563eb),
    amber,
    amberHex: parseColorToHex(amber, isDark ? 0xfbbf24 : 0xd97706),
    purple,
    purpleHex: parseColorToHex(purple, isDark ? 0xc084fc : 0x7c3aed),
    teal,
    tealHex: parseColorToHex(teal, isDark ? 0x2dd4bf : 0x0d9488),
    coral,
    coralHex: parseColorToHex(coral, isDark ? 0xfb923c : 0xea580c),
    gridMajor: isDark ? 0x3b4760 : 0xb8c5d9,
    gridMinor: isDark ? 0x232b3d : 0xdce4f0,
  };
}
