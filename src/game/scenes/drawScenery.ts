import Phaser from 'phaser';
import type { MapDefinition } from '../../types';
import { getRoadPath, positionAt } from '../systems/road';
import { getScenery, type Decoration } from '../systems/scenery';
import { OBSTACLE_LAYERS, themeOf } from '../systems/themes';

type G = Phaser.GameObjects.Graphics;

/** Each drawer stays inside a square of `s` px centered on (x, y). */
type Drawer = (g: G, x: number, y: number, s: number, color: number, angle: number) => void;

const tuft: Drawer = (g, x, y, s, color) => {
  g.lineStyle(1.5, color);
  g.lineBetween(x, y + s / 2, x - s * 0.35, y - s * 0.4);
  g.lineBetween(x, y + s / 2, x, y - s / 2);
  g.lineBetween(x, y + s / 2, x + s * 0.35, y - s * 0.4);
};

const pebble: Drawer = (g, x, y, s, color) => {
  g.fillStyle(color);
  g.fillEllipse(x, y, s, s * 0.7);
  g.fillStyle(0xffffff, 0.35);
  g.fillEllipse(x - s * 0.12, y - s * 0.12, s * 0.35, s * 0.2);
};

const flower: Drawer = (g, x, y, s, color) => {
  g.fillStyle(color);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillCircle(x + dx * s * 0.28, y + dy * s * 0.28, s * 0.2);
  g.fillStyle(0xf2b705);
  g.fillCircle(x, y, s * 0.15);
};

const clover: Drawer = (g, x, y, s, color) => {
  g.fillStyle(color);
  for (const [dx, dy] of [[0, -1], [-0.87, 0.5], [0.87, 0.5]]) g.fillCircle(x + dx * s * 0.25, y + dy * s * 0.25, s * 0.22);
};

const leaf: Drawer = (g, x, y, s, color, angle) => {
  const c = Math.cos(angle);
  const n = Math.sin(angle);
  const pt = (u: number, v: number) => new Phaser.Math.Vector2(x + u * c - v * n, y + u * n + v * c);
  g.fillStyle(color);
  g.fillPoints([pt(-s / 2, 0), pt(0, -s * 0.22), pt(s / 2, 0), pt(0, s * 0.22)], true);
};

const mushroom: Drawer = (g, x, y, s, color) => {
  g.fillStyle(0xe6d3a3);
  g.fillRect(x - s * 0.12, y, s * 0.24, s * 0.4);
  g.fillStyle(color);
  g.fillEllipse(x, y - s * 0.1, s, s * 0.55);
};

const twig: Drawer = (g, x, y, s, color, angle) => {
  const c = Math.cos(angle) * s * 0.5;
  const n = Math.sin(angle) * s * 0.5;
  g.lineStyle(1.5, color);
  g.lineBetween(x - c, y - n, x + c, y + n);
  g.lineBetween(x, y, x + c * 0.5 - n * 0.4, y + n * 0.5 + c * 0.4);
};

const crack: Drawer = (g, x, y, s, color) => {
  g.lineStyle(1, color);
  g.lineBetween(x - s / 2, y - s * 0.2, x - s * 0.1, y + s * 0.1);
  g.lineBetween(x - s * 0.1, y + s * 0.1, x + s * 0.15, y - s * 0.15);
  g.lineBetween(x + s * 0.15, y - s * 0.15, x + s / 2, y + s * 0.2);
};

const bone: Drawer = (g, x, y, s, color, angle) => {
  const c = Math.cos(angle) * s * 0.3;
  const n = Math.sin(angle) * s * 0.3;
  g.lineStyle(2, color);
  g.lineBetween(x - c, y - n, x + c, y + n);
  g.fillStyle(color);
  g.fillCircle(x - c, y - n, s * 0.15);
  g.fillCircle(x + c, y + n, s * 0.15);
};

const icePatch: Drawer = (g, x, y, s, color) => {
  g.fillStyle(color, 0.8);
  g.fillEllipse(x, y, s, s * 0.6);
};

const DRAWERS: Record<string, Drawer> = {
  tuft,
  snowTuft: tuft,
  dryGrass: tuft,
  pebble,
  stone: pebble,
  flower,
  clover,
  leaf,
  mushroom,
  twig,
  crack,
  bone,
  icePatch,
};

function drawDecoration(g: G, d: Decoration, colors: number[]) {
  DRAWERS[d.kind](g, d.x, d.y, d.size, colors[d.variant % colors.length], (d.variant % 12) * (Math.PI / 12));
}

const EDGE_WIDTH = 3;
const STEP = 3;

/** Draws land, road, decoration and obstacles. Everything here is static. */
export function drawScenery(g: G, map: MapDefinition) {
  const { width, height, roadWidth } = map;
  const theme = themeOf(map);
  const scenery = getScenery(map);
  const path = getRoadPath(map);

  // Land: a base color with irregular patches of the other shades.
  g.fillStyle(theme.land[0]);
  g.fillRect(0, 0, width, height);
  for (const patch of scenery.patches) {
    g.fillStyle(theme.land[patch.shade]);
    g.fillPoints(patch.points.map((p) => new Phaser.Math.Vector2(p.x, p.y)), true);
  }

  // Road: a round brush along the same sampled centerline the rules use. Draw all
  // the edge stamps first so the edge only shows around the outside.
  const stamps: Array<{ x: number; y: number }> = [];
  for (let d = 0; d <= path.length; d += STEP) stamps.push(positionAt(path, d));
  stamps.push(positionAt(path, path.length));
  g.fillStyle(theme.road.edge);
  for (const p of stamps) g.fillCircle(p.x, p.y, roadWidth / 2);
  g.fillStyle(theme.road.main);
  for (const p of stamps) g.fillCircle(p.x, p.y, roadWidth / 2 - EDGE_WIDTH);
  g.fillStyle(theme.road.light);
  for (const p of stamps) g.fillCircle(p.x, p.y, roadWidth / 2 - 11);

  // Wheel tracks: two dashed lines either side of the centerline.
  g.fillStyle(theme.road.track);
  for (let d = 0; d < path.length; d += STEP) {
    if (Math.floor(d / STEP) % 4 === 3) continue;
    const a = positionAt(path, d);
    const b = positionAt(path, Math.min(path.length, d + 1));
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / len;
    const ny = (b.x - a.x) / len;
    for (const side of [-1, 1]) g.fillCircle(a.x + nx * side * 7, a.y + ny * side * 7, 1);
  }
  g.fillStyle(theme.road.pebble);
  for (const p of scenery.roadPebbles) g.fillCircle(p.x, p.y, p.size);

  for (const d of scenery.decorations) drawDecoration(g, d, theme.decorations[d.kind]);

  for (const o of scenery.obstacles) {
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(o.x + 3, o.y + o.radius * 0.45, o.radius * 2, o.radius * 1.6);
    g.fillStyle(0x000000, 0.12);
    g.fillEllipse(o.x + 4, o.y + o.radius * 0.5, o.radius * 2.2, o.radius * 1.8);
    for (const layer of OBSTACLE_LAYERS[o.kind]) {
      g.fillStyle(theme.obstacles[o.kind][layer.shade]);
      g.fillCircle(o.x + layer.dx * o.radius, o.y + layer.dy * o.radius, layer.r * o.radius);
    }
  }
}
