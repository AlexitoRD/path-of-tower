import type { ThemeId } from '../../types';

export type ObstacleKind = 'tree' | 'rock';

export interface Theme {
  id: ThemeId;
  name: string;
  /** Land colors; the first is the base, the rest are drawn as patches. */
  land: number[];
  road: { main: number; light: number; edge: number; track: number; pebble: number };
  /** Exactly 4 small decoration kinds, each with a few colors. */
  decorations: Record<string, number[]>;
  /** Three shades per obstacle kind: dark, mid, light. */
  obstacles: Record<ObstacleKind, [number, number, number]>;
}

export const ENEMY_COLOR = 0x7c1d6f;

export const THEMES: Record<ThemeId, Theme> = {
  grassland: {
    id: 'grassland',
    name: 'Grassland',
    land: [0x4f8a47, 0x5b9a4e, 0x449040, 0x68a655],
    road: { main: 0xc9a66b, light: 0xd8b97f, edge: 0x8a6a3a, track: 0xa88650, pebble: 0x9a8a70 },
    decorations: {
      tuft: [0x2f6b32, 0x3c8a3a],
      flower: [0xf5e663, 0xf08fb0, 0xffffff],
      pebble: [0x9a9ea3, 0x7d8085],
      clover: [0x2a7a3a, 0x3a9a4a],
    },
    obstacles: { tree: [0x2f6b32, 0x3f8a3f, 0x62b058], rock: [0x6e7176, 0x8c9096, 0xaeb2b8] },
  },
  autumn: {
    id: 'autumn',
    name: 'Autumn forest',
    land: [0x7b7a3a, 0x8a6a35, 0x6e6a30, 0x94703a],
    road: { main: 0xd2c4a0, light: 0xded2b2, edge: 0x7a6845, track: 0xb4a57f, pebble: 0x8d8269 },
    decorations: {
      leaf: [0xd9531e, 0xe8a030, 0xb23a1a],
      mushroom: [0xc0392b, 0xe6d3a3],
      twig: [0x5a3e24, 0x6b4a2c],
      dryGrass: [0xc9b165, 0xb89a4e],
    },
    obstacles: { tree: [0xa83a1a, 0xd06a1f, 0xe89a3c], rock: [0x5a5f4a, 0x75805a, 0x93a06b] },
  },
  desert: {
    id: 'desert',
    name: 'Desert',
    land: [0xe0a95a, 0xd89a48, 0xe8b86c, 0xcf8f3f],
    road: { main: 0xc4b5a5, light: 0xd3c6b8, edge: 0x7d6a58, track: 0xa89886, pebble: 0x8f8070 },
    decorations: {
      dryGrass: [0xb08a3a, 0x9a7a30],
      stone: [0xa88a68, 0x8f7556],
      crack: [0x8a5a2a, 0x7a4e22],
      bone: [0xf3ecd9, 0xe3dac0],
    },
    obstacles: { tree: [0x2f6b3a, 0x4b8f4f, 0x78b36c], rock: [0xa8683a, 0xc98a52, 0xe2ad77] },
  },
  snow: {
    id: 'snow',
    name: 'Snow',
    land: [0xf2f6fa, 0xdce8f3, 0xc9dcee, 0xe6eff7],
    road: { main: 0xa39c8e, light: 0xb3ad9f, edge: 0x6b655a, track: 0x8a8477, pebble: 0x7a7468 },
    decorations: {
      snowTuft: [0xdfe9f2, 0xc5d5e4],
      icePatch: [0xa9d3f0, 0x8cc2ea],
      pebble: [0x8a8f96, 0x70757c],
      twig: [0x6b4a2c, 0x59402a],
    },
    obstacles: { tree: [0x24493c, 0x3a6b58, 0xe4eef5], rock: [0x6b7480, 0x9aa5b2, 0xf0f5fa] },
  },
};

export function themeOf(map: { theme: ThemeId }): Theme {
  return THEMES[map.theme];
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance of a 0xRRGGBB color. */
export function luminance(color: number): number {
  return 0.2126 * channel((color >> 16) & 255) + 0.7152 * channel((color >> 8) & 255) + 0.0722 * channel(color & 255);
}

/** WCAG contrast ratio, from 1 to 21. */
export function contrastRatio(a: number, b: number): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export interface ObstacleLayer {
  /** Offset and radius as fractions of the obstacle radius. */
  dx: number;
  dy: number;
  r: number;
  /** 0 dark, 1 mid, 2 light. */
  shade: 0 | 1 | 2;
}

/** Circles that make up an obstacle's drawing; each lies inside the unit circle. */
export const OBSTACLE_LAYERS: Record<ObstacleKind, ObstacleLayer[]> = {
  tree: [
    { dx: 0, dy: 0, r: 1, shade: 0 },
    { dx: -0.1, dy: -0.1, r: 0.8, shade: 1 },
    { dx: -0.25, dy: -0.25, r: 0.45, shade: 2 },
  ],
  rock: [
    { dx: 0, dy: 0, r: 0.98, shade: 0 },
    { dx: -0.1, dy: -0.15, r: 0.75, shade: 1 },
    { dx: -0.25, dy: -0.3, r: 0.4, shade: 2 },
  ],
};
