import { describe, expect, it } from 'vitest';
import { MAPS } from '../config/maps';
import { isBuildable } from './buildable';
import { mapFromSearch } from './mapSelect';
import { getRoadPath, positionAt } from './road';

describe.each(MAPS)('map $number $name', (map) => {
  const path = getRoadPath(map);

  it('runs from the left edge to the right edge', () => {
    expect(path.points[0].x).toBe(0);
    expect(path.points[path.points.length - 1].x).toBe(640);
  });

  it('has the listed length within 1%', () => {
    expect(Math.abs(path.length - map.length) / map.length).toBeLessThan(0.01);
  });

  it('keeps the full road width between the top and bottom edges', () => {
    for (const p of path.points) {
      expect(p.y - map.roadWidth / 2).toBeGreaterThanOrEqual(0);
      expect(p.y + map.roadWidth / 2).toBeLessThanOrEqual(map.height);
    }
  });

  it('keeps points far apart along the road at least 80 px apart in a line', () => {
    // Stops separate parts of the road from folding back onto each other.
    for (let i = 0; i < path.points.length; i += 4) {
      for (let j = i + 1; j < path.points.length; j += 4) {
        if (path.cumulative[j] - path.cumulative[i] <= 150) continue;
        const a = path.points[i];
        const b = path.points[j];
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(80);
      }
    }
  });
});

describe('maps list', () => {
  it('has 10 maps numbered in order, longest road first', () => {
    expect(MAPS.map((m) => m.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const lengths = MAPS.map((m) => m.length);
    expect(lengths).toEqual([...lengths].sort((a, b) => b - a));
  });
});

describe('isBuildable on the straight road', () => {
  const map = MAPS[9]; // road along y = 240
  it('allows exactly 36 px from the centerline', () => {
    expect(isBuildable(map, { x: 300, y: 276 })).toBe(true);
    expect(isBuildable(map, { x: 300, y: 204 })).toBe(true);
  });
  it('rejects just under 36 px and on the road', () => {
    expect(isBuildable(map, { x: 300, y: 275.9 })).toBe(false);
    expect(isBuildable(map, { x: 300, y: 240 })).toBe(false);
  });
  it('allows exactly 16 px from each edge', () => {
    expect(isBuildable(map, { x: 16, y: 16 })).toBe(true);
    expect(isBuildable(map, { x: 624, y: 464 })).toBe(true);
  });
  it('rejects less than 16 px from an edge or off the map', () => {
    expect(isBuildable(map, { x: 15.9, y: 100 })).toBe(false);
    expect(isBuildable(map, { x: 624.1, y: 400 })).toBe(false);
    expect(isBuildable(map, { x: 300, y: 15.9 })).toBe(false);
    expect(isBuildable(map, { x: 300, y: 464.1 })).toBe(false);
    expect(isBuildable(map, { x: -5, y: 100 })).toBe(false);
    expect(isBuildable(map, { x: 700, y: 100 })).toBe(false);
  });
  it('treats a point near a curved road by distance to the curve', () => {
    const m = MAPS[0];
    const p = positionAt(getRoadPath(m), 500);
    expect(isBuildable(m, p)).toBe(false);
  });
});

describe('mapFromSearch', () => {
  it('opens the requested map', () => {
    expect(mapFromSearch('?map=1').number).toBe(1);
    expect(mapFromSearch('?map=7').number).toBe(7);
    expect(mapFromSearch('?map=10').number).toBe(10);
  });
  it('falls back to map 1 for missing or bad values', () => {
    for (const s of ['', '?map=', '?map=abc', '?map=2.5', '?map=0', '?map=11', '?map=-3', '?other=4']) {
      expect(mapFromSearch(s).number).toBe(1);
    }
  });
});

describe('positionAt', () => {
  it('walks the straight road by distance', () => {
    const path = getRoadPath(MAPS[9]);
    expect(positionAt(path, 0)).toEqual({ x: 0, y: 240 });
    const mid = positionAt(path, 100);
    expect(mid.x).toBeCloseTo(100, 6);
    expect(mid.y).toBeCloseTo(240, 6);
    expect(positionAt(path, 9999).x).toBe(640);
  });
});
