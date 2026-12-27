/**
 * Minimal CIE Lab/LCH <-> sRGB color science used by the Fluent palette
 * generator.
 *
 * Ported from the MIT-licensed microsoft/fluentui Theme Designer
 * (packages/react-components/theme-designer/src/colors/csswg.ts, which in
 * turn derives from the CSS Color 4 conversions and Lea Verou's lch.js),
 * trimmed to the subset the brand ramp generator needs.
 * https://github.com/microsoft/fluentui — MIT License.
 */

/** A 3-element numeric vector, e.g. [r, g, b] or [L, a, b]. */
export type PaletteVector3 = [number, number, number];

type Matrix = number[][];

/** Multiplies a 3x3 matrix by a 3-element vector. */
const applyMatrix = (M: Matrix, vector: PaletteVector3): PaletteVector3 => [
  M[0][0] * vector[0] + M[0][1] * vector[1] + M[0][2] * vector[2],
  M[1][0] * vector[0] + M[1][1] * vector[1] + M[1][2] * vector[2],
  M[2][0] * vector[0] + M[2][1] * vector[1] + M[2][2] * vector[2],
];

/** sRGB (gamma encoded) -> linear light, extended transfer function. */
const linSRGB = (RGB: PaletteVector3): PaletteVector3 =>
  RGB.map((val) => {
    const sign = val < 0 ? -1 : 1;
    const abs = Math.abs(val);
    if (abs < 0.04045) {
      return val / 12.92;
    }
    return sign * Math.pow((abs + 0.055) / 1.055, 2.4);
  }) as PaletteVector3;

/** Linear light sRGB -> gamma encoded sRGB, extended transfer function. */
const gamSRGB = (RGB: PaletteVector3): PaletteVector3 =>
  RGB.map((val) => {
    const sign = val < 0 ? -1 : 1;
    const abs = Math.abs(val);
    if (abs > 0.0031308) {
      return sign * (1.055 * Math.pow(abs, 1 / 2.4) - 0.055);
    }
    return 12.92 * val;
  }) as PaletteVector3;

/** Linear-light sRGB -> CIE XYZ (D65 white, no adaptation). */
const linSRGBToXYZ = (rgb: PaletteVector3): PaletteVector3 =>
  applyMatrix(
    [
      [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
      [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
      [0.01933081871559182, 0.11919477979462598, 0.9505321522496607],
    ],
    rgb,
  );

/** CIE XYZ -> linear-light sRGB. */
const XYZToLinSRGB = (XYZ: PaletteVector3): PaletteVector3 =>
  applyMatrix(
    [
      [3.2409699419045226, -1.537383177570094, -0.4986107602930034],
      [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559],
      [0.05563007969699366, -0.20397695888897652, 1.0569715142428786],
    ],
    XYZ,
  );

/** Bradford chromatic adaptation from D65 to D50. */
const D65ToD50 = (XYZ: PaletteVector3): PaletteVector3 =>
  applyMatrix(
    [
      [1.0479298208405488, 0.022946793341019088, -0.05019222954313557],
      [0.029627815688159344, 0.990434484573249, -0.01707382502938514],
      [-0.009243058152591178, 0.015055144896577895, 0.7518742899580008],
    ],
    XYZ,
  );

/** Bradford chromatic adaptation from D50 to D65. */
const D50ToD65 = (XYZ: PaletteVector3): PaletteVector3 =>
  applyMatrix(
    [
      [0.9554734527042182, -0.023098536874261423, 0.0632593086610217],
      [-0.028369706963208136, 1.0099954580058226, 0.021041398966943008],
      [0.012314001688319899, -0.020507696433477912, 1.3303659366080753],
    ],
    XYZ,
  );

/** CIE XYZ (D50 relative) -> CIE Lab. */
const XYZToLab = (XYZ: PaletteVector3): PaletteVector3 => {
  const epsilon = 216 / 24389; // 6^3/29^3
  const kappa = 24389 / 27; // 29^3/3^3
  const white: PaletteVector3 = [0.96422, 1.0, 0.82521]; // D50 reference white
  const xyz = XYZ.map((value, i) => value / white[i]) as PaletteVector3;
  const f = xyz.map((value) => (value > epsilon ? Math.cbrt(value) : (kappa * value + 16) / 116));
  return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])];
};

/** CIE Lab -> D50-adapted CIE XYZ. */
const LabToXYZ = (Lab: PaletteVector3): PaletteVector3 => {
  const kappa = 24389 / 27;
  const epsilon = 216 / 24389;
  const white: PaletteVector3 = [0.96422, 1.0, 0.82521];
  const f: number[] = [];
  f[1] = (Lab[0] + 16) / 116;
  f[0] = Lab[1] / 500 + f[1];
  f[2] = f[1] - Lab[2] / 200;
  const xyz = [
    Math.pow(f[0], 3) > epsilon ? Math.pow(f[0], 3) : (116 * f[0] - 16) / kappa,
    Lab[0] > kappa * epsilon ? Math.pow((Lab[0] + 16) / 116, 3) : Lab[0] / kappa,
    Math.pow(f[2], 3) > epsilon ? Math.pow(f[2], 3) : (116 * f[2] - 16) / kappa,
  ];
  return [xyz[0] * white[0], xyz[1] * white[1], xyz[2] * white[2]];
};

/** CIE Lab -> CIE LCH (polar form; hue in degrees [0, 360)). */
const LabToLCH = (Lab: PaletteVector3): PaletteVector3 => {
  const hue = (Math.atan2(Lab[2], Lab[1]) * 180) / Math.PI;
  return [Lab[0], Math.sqrt(Math.pow(Lab[1], 2) + Math.pow(Lab[2], 2)), hue >= 0 ? hue : hue + 360];
};

/** CIE LCH -> CIE Lab. */
const LCHToLab = (LCH: PaletteVector3): PaletteVector3 => [
  LCH[0],
  LCH[1] * Math.cos((LCH[2] * Math.PI) / 180),
  LCH[1] * Math.sin((LCH[2] * Math.PI) / 180),
];

/** Gamma-encoded sRGB (0-1 channels) -> CIE LCH. */
const sRGBToLCH = (RGB: PaletteVector3): PaletteVector3 =>
  LabToLCH(XYZToLab(D65ToD50(linSRGBToXYZ(linSRGB(RGB)))));

/** CIE Lab -> gamma-encoded sRGB (may exceed [0,1] when out of gamut). */
const LabToSRGB = (LAB: PaletteVector3): PaletteVector3 =>
  gamSRGB(XYZToLinSRGB(D50ToD65(LabToXYZ(LAB))));

/** CIE LCH -> gamma-encoded sRGB (may exceed [0,1] when out of gamut). */
const LCHToSRGB = (LCH: PaletteVector3): PaletteVector3 =>
  LabToSRGB(LCHToLab(LCH));

const isLCHInsideSRGB = (l: number, c: number, h: number): boolean => {
  const epsilon = 0.000005;
  const rgb = LCHToSRGB([l, c, h]);
  return rgb.every((channel) => channel >= -epsilon && channel <= 1 + epsilon);
};

/**
 * Moves a Lab color into the sRGB gamut by holding L and hue steady and
 * binary-searching the chroma until the color is on the sRGB boundary.
 */
export const snapIntoGamut = (Lab: PaletteVector3): PaletteVector3 => {
  const epsilon = 0.0001;
  const LCH = LabToLCH(Lab);
  const l = LCH[0];
  let c = LCH[1];
  const h = LCH[2];

  if (isLCHInsideSRGB(l, c, h)) {
    return Lab;
  }

  let hiC = c;
  let loC = 0;
  c /= 2;

  while (hiC - loC > epsilon) {
    if (isLCHInsideSRGB(l, c, h)) {
      loC = c;
    } else {
      hiC = c;
    }
    c = (hiC + loC) / 2;
  }

  return LCHToLab([l, c, h]);
};

/** Parses #RGB or #RRGGBB into normalized 0-1 sRGB channels. */
export const hexToSRGB = (hex: string): PaletteVector3 => {
  const match = hex.match(/#?(..)(..)(..)/);
  return match
    ? [
        parseInt(match[1], 16) / 255,
        parseInt(match[2], 16) / 255,
        parseInt(match[3], 16) / 255,
      ]
    : [0, 0, 0];
};

/** Parses #RRGGBB into CIE LCH. */
export const hexToLCH = (hex: string): PaletteVector3 => sRGBToLCH(hexToSRGB(hex));

/** Converts normalized sRGB channels to lowercase #rrggbb. */
export const sRGBToHex = (rgb: PaletteVector3): string =>
  `#${rgb
    .map((x) => {
      const channel = x < 0 ? 0 : Math.floor(x >= 1.0 ? 255 : x * 256);
      return channel.toString(16).padStart(2, "0");
    })
    .join("")}`;

/** Converts a CIE Lab color to lowercase #rrggbb. */
export const LabToHex = (Lab: PaletteVector3): string => sRGBToHex(LabToSRGB(Lab));

export { LCHToLab, LabToLCH };