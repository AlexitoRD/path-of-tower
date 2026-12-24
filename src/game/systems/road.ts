import type { MapDefinition, Point } from '../../types';

/** Straight pieces each spline segment is cut into. */
const SAMPLES_PER_SEGMENT = 64;

export interface RoadPath {
  points: Point[];
  /** Distance along the road at each point. */
  cumulative: number[];
  length: number;
}

function catmullRom(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const t2 = t * t;
  const t3 = t2 * t;
  const f = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return { x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) };
}

/** Uniform Catmull-Rom through the centerline, first and last points repeated. */
export function buildRoadPath(centerline: Point[]): RoadPath {
  const ctrl = [centerline[0], ...centerline, centerline[centerline.length - 1]];
  const points: Point[] = [{ ...centerline[0] }];
  for (let i = 1; i < ctrl.length - 2; i++) {
    for (let s = 1; s <= SAMPLES_PER_SEGMENT; s++) {
      points.push(
        s === SAMPLES_PER_SEGMENT
          ? { ...ctrl[i + 1] }
          : catmullRom(ctrl[i - 1], ctrl[i], ctrl[i + 1], ctrl[i + 2], s / SAMPLES_PER_SEGMENT),
      );
    }
  }
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) {
    cumulative.push(cumulative[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  }
  return { points, cumulative, length: cumulative[cumulative.length - 1] };
}

const cache = new WeakMap<MapDefinition, RoadPath>();

/** The road of a map. Drawing and placement rules both use this. */
export function getRoadPath(map: MapDefinition): RoadPath {
  let path = cache.get(map);
  if (!path) {
    path = buildRoadPath(map.centerline);
    cache.set(map, path);
  }
  return path;
}

/** Point on the centerline after walking `distance` px; clamped to the road's ends. */
export function positionAt(path: RoadPath, distance: number): Point {
  if (distance <= 0) return { ...path.points[0] };
  if (distance >= path.length) return { ...path.points[path.points.length - 1] };
  let lo = 0;
  let hi = path.cumulative.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (path.cumulative[mid] <= distance) lo = mid;
    else hi = mid;
  }
  const span = path.cumulative[hi] - path.cumulative[lo];
  const t = span === 0 ? 0 : (distance - path.cumulative[lo]) / span;
  const a = path.points[lo];
  const b = path.points[hi];
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Shortest distance from a point to the centerline. */
export function distanceToRoad(path: RoadPath, p: Point): number {
  let best = Infinity;
  for (let i = 1; i < path.points.length; i++) {
    const a = path.points[i - 1];
    const b = path.points[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
    best = Math.min(best, Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t)));
  }
  return best;
}
