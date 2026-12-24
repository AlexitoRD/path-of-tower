import type { MapDefinition, Point } from '../../types';
import { distanceToRoad, getRoadPath } from './road';

export const TOWER_FOOTPRINT_RADIUS = 16;

/** True when a tower's whole footprint is on the map and clear of the road. */
export function isBuildable(map: MapDefinition, p: Point): boolean {
  const r = TOWER_FOOTPRINT_RADIUS;
  if (p.x < r || p.y < r || p.x > map.width - r || p.y > map.height - r) return false;
  return distanceToRoad(getRoadPath(map), p) >= map.roadWidth / 2 + r;
}
