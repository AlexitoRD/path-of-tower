import type { MapDefinition, Point } from '../../types';
import { distanceToRoad, getRoadPath, positionAt } from './road';
import { THEMES, type ObstacleKind } from './themes';

export const MIN_OBSTACLE_RADIUS = 14;
export const MAX_OBSTACLE_RADIUS = 24;
/** Gap kept between an obstacle's circle and the road's edge. */
export const OBSTACLE_ROAD_GAP = 8;
export const DECORATION_COUNT = 150;
export const MAX_DECORATION_SIZE = 12;

export interface Obstacle {
  x: number;
  y: number;
  radius: number;
  kind: ObstacleKind;
}

export interface Decoration {
  x: number;
  y: number;
  kind: string;
  /** Width in px, at most MAX_DECORATION_SIZE. */
  size: number;
  /** Picks a color and an angle. */
  variant: number;
}

export interface LandPatch {
  /** Index into the theme's land colors. */
  shade: number;
  points: Point[];
}

export interface RoadPebble extends Point {
  size: number;
}

export interface Scenery {
  patches: LandPatch[];
  roadPebbles: RoadPebble[];
  obstacles: Obstacle[];
  decorations: Decoration[];
}

/** Small seeded generator, so the same seed always gives the same numbers. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateObstacles(map: MapDefinition, rng: () => number): Obstacle[] {
  const road = getRoadPath(map);
  const half = map.roadWidth / 2;
  const count = 6 + Math.floor(rng() * 5);
  const obstacles: Obstacle[] = [];
  const NEAR = 4;
  for (let attempt = 0; obstacles.length < count && attempt < 20000; attempt++) {
    const i = obstacles.length;
    const near = i < NEAR;
    const radius = MIN_OBSTACLE_RADIUS + rng() * (MAX_OBSTACLE_RADIUS - MIN_OBSTACLE_RADIUS);
    let x: number;
    let y: number;
    if (near) {
      const c = positionAt(road, rng() * road.length);
      const angle = rng() * Math.PI * 2;
      const dist = half + OBSTACLE_ROAD_GAP + radius + rng() * 40;
      x = c.x + Math.cos(angle) * dist;
      y = c.y + Math.sin(angle) * dist;
    } else {
      x = radius + rng() * (map.width - 2 * radius);
      y = radius + rng() * (map.height - 2 * radius);
    }
    if (x - radius < 0 || y - radius < 0 || x + radius > map.width || y + radius > map.height) continue;
    const d = distanceToRoad(road, { x, y });
    if (d < half + OBSTACLE_ROAD_GAP + radius + 1) continue;
    if (near && d > 85) continue;
    if (obstacles.some((o) => Math.hypot(o.x - x, o.y - y) < o.radius + radius + 4)) continue;
    obstacles.push({ x, y, radius, kind: i % 2 === 0 ? 'tree' : 'rock' });
  }
  if (obstacles.length < count) throw new Error(`Could not place obstacles on map ${map.number}`);
  return obstacles;
}

function generateDecorations(map: MapDefinition, rng: () => number, obstacles: Obstacle[]): Decoration[] {
  const road = getRoadPath(map);
  const kinds = Object.keys(THEMES[map.theme].decorations);
  const out: Decoration[] = [];
  for (let attempt = 0; out.length < DECORATION_COUNT && attempt < 20000; attempt++) {
    const size = 5 + Math.floor(rng() * (MAX_DECORATION_SIZE - 4));
    const x = size / 2 + rng() * (map.width - size);
    const y = size / 2 + rng() * (map.height - size);
    if (distanceToRoad(road, { x, y }) < map.roadWidth / 2 + size / 2 + 2) continue;
    if (obstacles.some((o) => Math.hypot(o.x - x, o.y - y) < o.radius + size / 2)) continue;
    out.push({ x, y, kind: kinds[out.length % kinds.length], size, variant: Math.floor(rng() * 1000) });
  }
  return out;
}

function generatePatches(map: MapDefinition, rng: () => number): LandPatch[] {
  const shades = THEMES[map.theme].land.length;
  const patches: LandPatch[] = [];
  for (let i = 0; i < 70; i++) {
    const cx = rng() * map.width;
    const cy = rng() * map.height;
    const base = 30 + rng() * 70;
    const sides = 14;
    const phase = rng() * Math.PI * 2;
    const points: Point[] = [];
    for (let k = 0; k < sides; k++) {
      const a = phase + (k / sides) * Math.PI * 2;
      const r = base * (0.55 + rng() * 0.45) * (k % 2 === 0 ? 1 : 0.85);
      points.push({ x: cx + Math.cos(a) * r * 1.3, y: cy + Math.sin(a) * r });
    }
    patches.push({ shade: 1 + (i % (shades - 1)), points });
  }
  return patches;
}

function generateRoadPebbles(map: MapDefinition, rng: () => number): RoadPebble[] {
  const road = getRoadPath(map);
  const out: RoadPebble[] = [];
  const count = Math.round(road.length / 14);
  for (let i = 0; i < count; i++) {
    const d = rng() * road.length;
    const a = positionAt(road, Math.max(0, d - 1));
    const b = positionAt(road, Math.min(road.length, d + 1));
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const offset = (rng() * 2 - 1) * (map.roadWidth / 2 - 5);
    const c = positionAt(road, d);
    out.push({
      x: c.x + (-(b.y - a.y) / len) * offset,
      y: c.y + ((b.x - a.x) / len) * offset,
      size: 1.5 + rng() * 1.5,
    });
  }
  return out;
}

/** Builds a map's scenery from its fixed seed; no randomness leaks in from elsewhere. */
export function generateScenery(map: MapDefinition): Scenery {
  const rng = mulberry32(map.number * 7919 + 101);
  const obstacles = generateObstacles(map, rng);
  const decorations = generateDecorations(map, rng, obstacles);
  return { patches: generatePatches(map, rng), roadPebbles: generateRoadPebbles(map, rng), obstacles, decorations };
}

const cache = new WeakMap<MapDefinition, Scenery>();

/** The scenery of a map. Drawing and placement rules both use this. */
export function getScenery(map: MapDefinition): Scenery {
  let s = cache.get(map);
  if (!s) {
    s = generateScenery(map);
    cache.set(map, s);
  }
  return s;
}
