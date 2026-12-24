import { describe, expect, it } from 'vitest';
import { MAPS } from '../config/maps';
import { isBuildable, isClearOfRoad, overlapsObstacle, TOWER_FOOTPRINT_RADIUS } from './buildable';
import { distanceToRoad, getRoadPath } from './road';
import { generateScenery, getScenery, MAX_DECORATION_SIZE } from './scenery';
import { contrastRatio, ENEMY_COLOR, OBSTACLE_LAYERS, THEMES } from './themes';

const EXPECTED_THEME = ['grassland', 'grassland', 'grassland', 'autumn', 'autumn', 'autumn', 'desert', 'desert', 'snow', 'snow'];

describe.each(MAPS)('scenery of map $number', (map) => {
  const road = getRoadPath(map);
  const scenery = getScenery(map);
  const theme = THEMES[map.theme];

  it('uses the theme from the table', () => {
    expect(map.theme).toBe(EXPECTED_THEME[map.number - 1]);
    expect(theme.land.length).toBeGreaterThanOrEqual(3);
    expect(new Set(scenery.patches.map((p) => p.shade)).size).toBeGreaterThanOrEqual(2);
  });

  it('has 6 to 10 obstacles of both kinds', () => {
    expect(scenery.obstacles.length).toBeGreaterThanOrEqual(6);
    expect(scenery.obstacles.length).toBeLessThanOrEqual(10);
    expect(new Set(scenery.obstacles.map((o) => o.kind))).toEqual(new Set(['tree', 'rock']));
  });

  it('keeps obstacles sized, on the map, off the road and apart', () => {
    for (const [i, o] of scenery.obstacles.entries()) {
      expect(o.radius).toBeGreaterThanOrEqual(14);
      expect(o.radius).toBeLessThanOrEqual(24);
      expect(o.x - o.radius).toBeGreaterThanOrEqual(0);
      expect(o.y - o.radius).toBeGreaterThanOrEqual(0);
      expect(o.x + o.radius).toBeLessThanOrEqual(map.width);
      expect(o.y + o.radius).toBeLessThanOrEqual(map.height);
      expect(distanceToRoad(road, o) - map.roadWidth / 2 - o.radius).toBeGreaterThanOrEqual(8);
      for (const other of scenery.obstacles.slice(i + 1)) {
        expect(Math.hypot(o.x - other.x, o.y - other.y)).toBeGreaterThanOrEqual(o.radius + other.radius);
      }
    }
  });

  it('puts at least 3 obstacles within 90 px of the centerline', () => {
    expect(scenery.obstacles.filter((o) => distanceToRoad(road, o) <= 90).length).toBeGreaterThanOrEqual(3);
  });

  it('draws each obstacle in 3 shades inside its circle, filling most of it', () => {
    for (const kind of ['tree', 'rock'] as const) {
      const layers = OBSTACLE_LAYERS[kind];
      expect(new Set(layers.map((l) => l.shade)).size).toBe(3);
      expect(new Set(theme.obstacles[kind]).size).toBe(3);
      for (const l of layers) expect(Math.hypot(l.dx, l.dy) + l.r).toBeLessThanOrEqual(1);
      expect(Math.max(...layers.map((l) => l.r))).toBeGreaterThanOrEqual(0.9);
    }
  });

  it('keeps at least 60% of the previously buildable land buildable', () => {
    let before = 0;
    let after = 0;
    for (let x = 0; x <= map.width; x += 4) {
      for (let y = 0; y <= map.height; y += 4) {
        if (!isClearOfRoad(map, { x, y })) continue;
        before++;
        if (isBuildable(map, { x, y })) after++;
      }
    }
    expect(before).toBeGreaterThan(0);
    expect(after / before).toBeGreaterThanOrEqual(0.6);
  });

  it('has 120+ small decorations of all 4 kinds, small and clear of the road', () => {
    const kinds = Object.keys(theme.decorations);
    expect(kinds).toHaveLength(4);
    expect(scenery.decorations.length).toBeGreaterThanOrEqual(120);
    expect(new Set(scenery.decorations.map((d) => d.kind))).toEqual(new Set(kinds));
    for (const d of scenery.decorations) {
      expect(d.size).toBeLessThanOrEqual(MAX_DECORATION_SIZE);
      expect(d.size).toBeGreaterThan(0);
      expect(distanceToRoad(road, d)).toBeGreaterThan(map.roadWidth / 2 + d.size / 2);
      expect(d.x - d.size / 2).toBeGreaterThanOrEqual(0);
      expect(d.x + d.size / 2).toBeLessThanOrEqual(map.width);
      expect(d.y - d.size / 2).toBeGreaterThanOrEqual(0);
      expect(d.y + d.size / 2).toBeLessThanOrEqual(map.height);
    }
  });

  it('is identical every time it is generated', () => {
    expect(generateScenery(map)).toEqual(scenery);
  });

  it('never changes buildability because of small decoration', () => {
    for (const d of scenery.decorations) {
      const clear = isClearOfRoad(map, d);
      const nearObstacle = scenery.obstacles.some(
        (o) => Math.hypot(o.x - d.x, o.y - d.y) < o.radius + TOWER_FOOTPRINT_RADIUS,
      );
      expect(isBuildable(map, d)).toBe(clear && !nearObstacle);
    }
  });
});

describe('themes', () => {
  it('gives every theme road and enemy colors with at least 3:1 contrast', () => {
    for (const theme of Object.values(THEMES)) {
      expect(contrastRatio(ENEMY_COLOR, theme.road.main)).toBeGreaterThanOrEqual(3);
    }
  });
  it('measures contrast of black and white as 21', () => {
    expect(contrastRatio(0x000000, 0xffffff)).toBeCloseTo(21, 5);
  });
});

describe('isBuildable with real obstacles', () => {
  it('rejects the center of every obstacle and a point just inside its reach', () => {
    for (const map of MAPS) {
      for (const o of getScenery(map).obstacles) {
        expect(isBuildable(map, o)).toBe(false);
        const inside = { x: o.x, y: o.y - (o.radius + TOWER_FOOTPRINT_RADIUS - 0.01) };
        if (isClearOfRoad(map, inside)) expect(isBuildable(map, inside)).toBe(false);
      }
    }
  });
});

describe('overlapsObstacle', () => {
  const obstacles = [{ x: 300, y: 100, radius: 20, kind: 'rock' as const }];
  it('allows a footprint exactly touching the circle', () => {
    expect(overlapsObstacle(obstacles, { x: 336, y: 100 })).toBe(false);
    expect(overlapsObstacle(obstacles, { x: 300, y: 64 })).toBe(false);
  });
  it('rejects a footprint just inside it and on its center', () => {
    expect(overlapsObstacle(obstacles, { x: 335.9, y: 100 })).toBe(true);
    expect(overlapsObstacle(obstacles, { x: 300, y: 64.1 })).toBe(true);
    expect(overlapsObstacle(obstacles, { x: 300, y: 100 })).toBe(true);
  });
  it('ignores far obstacles', () => {
    expect(overlapsObstacle(obstacles, { x: 500, y: 400 })).toBe(false);
    expect(overlapsObstacle([], { x: 300, y: 100 })).toBe(false);
  });
});
