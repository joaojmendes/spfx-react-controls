// ─── Color Types ────────────────────────────────────────────────────────

export interface HsvaColor {
  h: number;
  s: number;
  v: number;
  a: number;
}

export interface HslaColor {
  h: number;
  s: number;
  l: number;
  a: number;
}

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HsvColor {
  h: number;
  s: number;
  v: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface XYColor {
  x: number;
  y: number;
}

export interface ColorResult {
  hsva: HsvaColor;
  hsla: HslaColor;
  rgba: RgbaColor;
  hex: string;
  hexa: string;
}

// ─── Clamping Helpers ───────────────────────────────────────────────────

const round = (number: number, digits = 0, base = Math.pow(10, digits)): number =>
  Math.round(base * number) / base;

const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(Math.max(value, min), max);

// ─── HSVA ↔ RGBA ────────────────────────────────────────────────────────

export const hsvaToRgba = ({ h, s, v, a }: HsvaColor): RgbaColor => {
  const hue = (h / 360) * 6;
  const sat = s / 100;
  const val = v / 100;

  const hh = Math.floor(hue);
  const b = val * (1 - sat);
  const c = val * (1 - (hue - hh) * sat);
  const d = val * (1 - (1 - hue + hh) * sat);

  const module = hh % 6;
  const r = [val, c, b, b, d, val][module]!;
  const g = [d, val, val, c, b, b][module]!;
  const bl = [b, b, d, val, val, c][module]!;

  return {
    r: round(r * 255),
    g: round(g * 255),
    b: round(bl * 255),
    a: round(a, 2),
  };
};

export const rgbaToHsva = ({ r, g, b, a }: RgbaColor): HsvaColor => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  const hh = delta
    ? max === r
      ? (g - b) / delta
      : max === g
      ? 2 + (b - r) / delta
      : 4 + (r - g) / delta
    : 0;

  return {
    h: round(60 * (hh < 0 ? hh + 6 : hh)),
    s: round(max ? (delta / max) * 100 : 0),
    v: round((max / 255) * 100),
    a,
  };
};

// ─── HSVA ↔ HSLA ────────────────────────────────────────────────────────

export const hsvaToHsla = ({ h, s, v, a }: HsvaColor): HslaColor => {
  const hh = ((200 - s) * v) / 100;
  return {
    h: round(h),
    s: round(hh > 0 && hh < 200 ? ((s * v) / 100 / (hh <= 100 ? hh : 200 - hh)) * 100 : 0),
    l: round(hh / 2),
    a: round(a, 2),
  };
};

export const hslaToHsva = ({ h, s, l, a }: HslaColor): HsvaColor => {
  s *= (l < 50 ? l : 100 - l) / 100;
  return {
    h,
    s: s > 0 ? ((2 * s) / (l + s)) * 100 : 0,
    v: l + s,
    a,
  };
};

// ─── HEX ↔ HSVA ─────────────────────────────────────────────────────────

export const hexToHsva = (hex: string): HsvaColor => rgbaToHsva(hexToRgba(hex));

export const hsvaToHex = (hsva: HsvaColor): string => rgbaToHex(hsvaToRgba(hsva));

export const hsvaToHexa = (hsva: HsvaColor): string => {
  const a = Math.round(hsva.a * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hsvaToHex(hsva)}${a}`;
};

// ─── HEX ↔ RGBA ─────────────────────────────────────────────────────────

export const hexToRgba = (hex: string): RgbaColor => {
  const hx = hex.startsWith('#') ? hex.slice(1) : hex;
  if (hx.length <= 4) {
    return {
      r: parseInt(hx[0]! + hx[0]!, 16),
      g: parseInt(hx[1]! + hx[1]!, 16),
      b: parseInt(hx[2]! + hx[2]!, 16),
      a: hx.length === 4 ? round(parseInt(hx[3]! + hx[3]!, 16) / 255, 2) : 1,
    };
  }
  return {
    r: parseInt(hx.slice(0, 2), 16),
    g: parseInt(hx.slice(2, 4), 16),
    b: parseInt(hx.slice(4, 6), 16),
    a: hx.length >= 8 ? round(parseInt(hx.slice(6, 8), 16) / 255, 2) : 1,
  };
};

export const rgbaToHex = ({ r, g, b }: RgbaColor): string =>
  `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;

export const rgbaToHexa = ({ r, g, b, a }: RgbaColor): string => {
  const alpha = Math.round(a * 255)
    .toString(16)
    .padStart(2, '0');
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}${alpha}`;
};

// ─── HSLA ↔ string ──────────────────────────────────────────────────────

export const hsvaToHslString = (hsva: HsvaColor): string => {
  const { h, s, l } = hsvaToHsla(hsva);
  return `hsl(${h}, ${s}%, ${l}%)`;
};

export const hsvaToHslaString = (hsva: HsvaColor): string => {
  const { h, s, l, a } = hsvaToHsla(hsva);
  return `hsla(${h}, ${s}%, ${l}%, ${a})`;
};

// ─── RGBA ↔ string ──────────────────────────────────────────────────────

export const hsvaToRgbString = (hsva: HsvaColor): string => {
  const { r, g, b } = hsvaToRgba(hsva);
  return `rgb(${r}, ${g}, ${b})`;
};

export const hsvaToRgbaString = (hsva: HsvaColor): string => {
  const { r, g, b, a } = hsvaToRgba(hsva);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

// ─── CSS string parsing ─────────────────────────────────────────────────

export const parseHue = (value: string, unit = 'deg'): number => {
  return Number(
    value.replace(
      new RegExp(`${unit}$`),
      '',
    ),
  );
};

export const hslaStringToHsva = (str: string): HsvaColor => {
  const match = str.match(
    /hsla?\(?\s*(-?\d*\.?\d+)(deg|rad|grad|turn)?\s*[,/ ]?\s*(-?\d*\.?\d+)%?\s*[,/ ]?\s*(-?\d*\.?\d+)%?\s*[,/ ]?\s*(-?\d*\.?\d+)?\s*\)?/i,
  );
  if (!match) return { h: 0, s: 0, v: 0, a: 1 };
  return hslaToHsva({
    h: parseHue(match[1]!, match[2]),
    s: Number(match[3]),
    l: Number(match[4]),
    a: match[5] !== undefined ? Number(match[5]) : 1,
  });
};

export const rgbaStringToHsva = (str: string): HsvaColor => {
  const match = str.match(
    /rgba?\(?\s*(-?\d*\.?\d+)(%?)?\s*[,/ ]?\s*(-?\d*\.?\d+)(%?)?\s*[,/ ]?\s*(-?\d*\.?\d+)(%?)?\s*[,/ ]?\s*(-?\d*\.?\d+)?\s*\)?/i,
  );
  if (!match) return { h: 0, s: 0, v: 0, a: 1 };
  return rgbaToHsva({
    r: Number(match[1]!) / (match[2] ? 100 / 255 : 1),
    g: Number(match[3]!) / (match[4] ? 100 / 255 : 1),
    b: Number(match[5]!) / (match[6] ? 100 / 255 : 1),
    a: match[7] !== undefined ? Number(match[7]) : 1,
  });
};

// ─── Universal color parser ─────────────────────────────────────────────

const NAMED_COLORS: Record<string, string> = {
  aliceblue: '#f0f8ff',
  antiquewhite: '#faebd7',
  aqua: '#00ffff',
  aquamarine: '#7fffd4',
  azure: '#f0ffff',
  beige: '#f5f5dc',
  bisque: '#ffe4c4',
  black: '#000000',
  blanchedalmond: '#ffebcd',
  blue: '#0000ff',
  blueviolet: '#8a2be2',
  brown: '#a52a2a',
  burlywood: '#deb887',
  cadetblue: '#5f9ea0',
  chartreuse: '#7fff00',
  chocolate: '#d2691e',
  coral: '#ff7f50',
  cornflowerblue: '#6495ed',
  cornsilk: '#fff8dc',
  crimson: '#dc143c',
  cyan: '#00ffff',
  darkblue: '#00008b',
  darkcyan: '#008b8b',
  darkgoldenrod: '#b8860b',
  darkgray: '#a9a9a9',
  darkgreen: '#006400',
  darkgrey: '#a9a9a9',
  darkkhaki: '#bdb76b',
  darkmagenta: '#8b008b',
  darkolivegreen: '#556b2f',
  darkorange: '#ff8c00',
  darkorchid: '#9932cc',
  darkred: '#8b0000',
  darksalmon: '#e9967a',
  darkseagreen: '#8fbc8f',
  darkslateblue: '#483d8b',
  darkslategray: '#2f4f4f',
  darkslategrey: '#2f4f4f',
  darkturquoise: '#00ced1',
  darkviolet: '#9400d3',
  deeppink: '#ff1493',
  deepskyblue: '#00bfff',
  dimgray: '#696969',
  dimgrey: '#696969',
  dodgerblue: '#1e90ff',
  firebrick: '#b22222',
  floralwhite: '#fffaf0',
  forestgreen: '#228b22',
  fuchsia: '#ff00ff',
  gainsboro: '#dcdcdc',
  ghostwhite: '#f8f8ff',
  gold: '#ffd700',
  goldenrod: '#daa520',
  gray: '#808080',
  green: '#008000',
  greenyellow: '#adff2f',
  grey: '#808080',
  honeydew: '#f0fff0',
  hotpink: '#ff69b4',
  indianred: '#cd5c5c',
  indigo: '#4b0082',
  ivory: '#fffff0',
  khaki: '#f0e68c',
  lavender: '#e6e6fa',
  lavenderblush: '#fff0f5',
  lawngreen: '#7cfc00',
  lemonchiffon: '#fffacd',
  lightblue: '#add8e6',
  lightcoral: '#f08080',
  lightcyan: '#e0ffff',
  lightgoldenrodyellow: '#fafad2',
  lightgray: '#d3d3d3',
  lightgreen: '#90ee90',
  lightgrey: '#d3d3d3',
  lightpink: '#ffb6c1',
  lightsalmon: '#ffa07a',
  lightseagreen: '#20b2aa',
  lightskyblue: '#87cefa',
  lightslategray: '#778899',
  lightslategrey: '#778899',
  lightsteelblue: '#b0c4de',
  lightyellow: '#ffffe0',
  lime: '#00ff00',
  limegreen: '#32cd32',
  linen: '#faf0e6',
  magenta: '#ff00ff',
  maroon: '#800000',
  mediumaquamarine: '#66cdaa',
  mediumblue: '#0000cd',
  mediumorchid: '#ba55d3',
  mediumpurple: '#9370db',
  mediumseagreen: '#3cb371',
  mediumslateblue: '#7b68ee',
  mediumspringgreen: '#00fa9a',
  mediumturquoise: '#48d1cc',
  mediumvioletred: '#c71585',
  midnightblue: '#191970',
  mintcream: '#f5fffa',
  mistyrose: '#ffe4e1',
  moccasin: '#ffe4b5',
  navajowhite: '#ffdead',
  navy: '#000080',
  oldlace: '#fdf5e6',
  olive: '#808000',
  olivedrab: '#6b8e23',
  orange: '#ffa500',
  orangered: '#ff4500',
  orchid: '#da70d6',
  palegoldenrod: '#eee8aa',
  palegreen: '#98fb98',
  paleturquoise: '#afeeee',
  palevioletred: '#db7093',
  papayawhip: '#ffefd5',
  peachpuff: '#ffdab9',
  peru: '#cd853f',
  pink: '#ffc0cb',
  plum: '#dda0dd',
  powderblue: '#b0e0e6',
  purple: '#800080',
  rebeccapurple: '#663399',
  red: '#ff0000',
  rosybrown: '#bc8f8f',
  royalblue: '#4169e1',
  saddlebrown: '#8b4513',
  salmon: '#fa8072',
  sandybrown: '#f4a460',
  seagreen: '#2e8b57',
  seashell: '#fff5ee',
  sienna: '#a0522d',
  silver: '#c0c0c0',
  skyblue: '#87ceeb',
  slateblue: '#6a5acd',
  slategray: '#708090',
  slategrey: '#708090',
  snow: '#fffafa',
  springgreen: '#00ff7f',
  steelblue: '#4682b4',
  tan: '#d2b48c',
  teal: '#008080',
  thistle: '#d8bfd8',
  tomato: '#ff6347',
  turquoise: '#40e0d0',
  violet: '#ee82ee',
  wheat: '#f5deb3',
  white: '#ffffff',
  whitesmoke: '#f5f5f5',
  yellow: '#ffff00',
  yellowgreen: '#9acd32',
};

/**
 * Parse any CSS color string into HsvaColor.
 * Supports: hex (#RGB, #RRGGBB, #RRGGBBAA), rgb(), rgba(), hsl(), hsla(), named colors
 */
export const color = (input: string | HsvaColor): ColorResult => {
  let hsva: HsvaColor;
  if (typeof input !== 'string') {
    hsva = input;
  } else {
    const str = input.trim().toLowerCase();
    if (str in NAMED_COLORS) {
      hsva = hexToHsva(NAMED_COLORS[str]!);
    } else if (str.startsWith('#')) {
      hsva = hexToHsva(str);
    } else if (str.startsWith('rgb')) {
      hsva = rgbaStringToHsva(str);
    } else if (str.startsWith('hsl')) {
      hsva = hslaStringToHsva(str);
    } else {
      hsva = hexToHsva(str);
    }
  }
  const rgba = hsvaToRgba(hsva);
  const hsla = hsvaToHsla(hsva);
  return {
    hsva,
    hsla,
    rgba,
    hex: rgbaToHex(rgba),
    hexa: rgbaToHexa(rgba),
  };
};

// ─── Validation helpers ─────────────────────────────────────────────────

export const validHex = (hex: string): boolean =>
  /^#?([0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(hex);

// ─── Contrast / utility ─────────────────────────────────────────────────

export const getContrastingColor = (input: HsvaColor | string): string => {
  const hsva: HsvaColor = typeof input === 'string' ? color(input).hsva : input;
  const { r, g, b } = hsvaToRgba(hsva);
  // Relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#000000' : '#ffffff';
};

export const equalColorObjects = (a: HsvaColor, b: HsvaColor): boolean =>
  a.h === b.h && a.s === b.s && a.v === b.v && a.a === b.a;

export const equalHex = (a: string, b: string): boolean => {
  if (a === b) return true;
  const normalize = (hex: string) => hex.replace('#', '').toLowerCase();
  return normalize(a) === normalize(b);
};

// ─── Clamp helpers for interactive components ───────────────────────────

export const clampHsva = (hsva: HsvaColor): HsvaColor => ({
  h: clamp(hsva.h, 0, 360),
  s: clamp(hsva.s, 0, 100),
  v: clamp(hsva.v, 0, 100),
  a: clamp(hsva.a, 0, 1),
});
